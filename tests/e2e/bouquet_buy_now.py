#!/usr/bin/env python3
"""End-to-end check: every gift bouquet's "Buy Now" button must create a Shopify
cart containing that bouquet's own variant id.

Run (dev server must be up on http://localhost:8080):

    python3 tests/e2e/bouquet_buy_now.py

The expected handle -> variant id map is pulled live from the Shopify
"bouquet" collection, so adding or removing a bouquet in Shopify needs no edit
here. Exits non-zero on the first failed assertion group and prints a summary.
"""

import asyncio
import json
import os
import sys
import urllib.request

BASE_URL = os.environ.get("FM_BASE_URL", "http://localhost:8080")
SHOP_DOMAIN = "fleurmore-catalog-builder-kw5ji-s9dc6dhh.myshopify.com"
API_VERSION = "2025-07"
# Publishable Storefront token (safe client-side, same one the app ships with).
STOREFRONT_TOKEN = "1dc052d896d79e80a27a2dd4e8d9098e"
COLLECTION_HANDLE = "bouquet"
CART_STORAGE_KEY = "shopify-cart"

COLLECTION_QUERY = """
query BouquetFixtures($handle: String!) {
  collection(handle: $handle) {
    products(first: 50) {
      edges {
        node {
          handle
          title
          tags
          variants(first: 10) { edges { node { id availableForSale } } }
        }
      }
    }
  }
}
"""


def fetch_bouquet_fixtures():
    """Returns [{handle, title, variantId}] for every gift bouquet in the collection."""
    payload = json.dumps(
        {"query": COLLECTION_QUERY, "variables": {"handle": COLLECTION_HANDLE}}
    ).encode()
    req = urllib.request.Request(
        f"https://{SHOP_DOMAIN}/api/{API_VERSION}/graphql.json",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": STOREFRONT_TOKEN,
        },
    )
    with urllib.request.urlopen(req, timeout=30) as res:
        body = json.load(res)

    edges = (
        body.get("data", {}).get("collection", {}).get("products", {}).get("edges", [])
        if body.get("data", {}).get("collection")
        else []
    )
    fixtures = []
    for edge in edges:
        node = edge["node"]
        if "gift-bouquet" not in node.get("tags", []):
            continue
        variants = [v["node"] for v in node["variants"]["edges"]]
        if len(variants) != 1:
            fixtures.append(
                {
                    "handle": node["handle"],
                    "title": node["title"],
                    "variantId": None,
                    "error": f"expected 1 variant, found {len(variants)}",
                }
            )
            continue
        fixtures.append(
            {
                "handle": node["handle"],
                "title": node["title"],
                "variantId": variants[0]["id"],
            }
        )
    return fixtures


async def dismiss_overlays(page):
    """The welcome-offer popup and cart drawer can cover the CTA."""
    for name in ("Close", "No thanks", "Dismiss"):
        try:
            button = page.get_by_role("button", name=name).first
            if await button.is_visible():
                await button.click()
                await page.wait_for_timeout(300)
        except Exception:
            pass
    try:
        await page.keyboard.press("Escape")
    except Exception:
        pass


async def read_cart(page):
    raw = await page.evaluate(
        "key => window.localStorage.getItem(key)", CART_STORAGE_KEY
    )
    if not raw:
        return None
    try:
        return json.loads(raw).get("state") or json.loads(raw)
    except json.JSONDecodeError:
        return None


async def check_bouquet(browser, fixture):
    """Fresh browser context per bouquet so each cart starts empty."""
    result = {"handle": fixture["handle"], "ok": False, "problems": []}
    context = await browser.new_context(viewport={"width": 1280, "height": 1800})
    page = await context.new_page()
    try:
        await page.goto(
            f"{BASE_URL}/flowers/{fixture['handle']}", wait_until="domcontentloaded"
        )
        await page.wait_for_timeout(3500)
        await dismiss_overlays(page)

        # A gift bouquet must expose "Buy Now" (stocked), never "Reserve to Buy",
        # and must not require an event date.
        if await page.get_by_role("button", name="Reserve to Buy").count():
            result["problems"].append("shows pre-order CTA 'Reserve to Buy'")
        if await page.get_by_role("button", name="Rent Now").count():
            result["problems"].append("shows a rental CTA")

        buy_now = page.get_by_role("button", name="Buy Now").first
        await buy_now.wait_for(state="visible", timeout=15000)
        if await buy_now.is_disabled():
            result["problems"].append("'Buy Now' is disabled without an event date")

        await buy_now.click()
        # Cart creation is a Storefront API round-trip.
        for _ in range(40):
            cart = await read_cart(page)
            if cart and cart.get("items"):
                break
            await page.wait_for_timeout(500)
        cart = await read_cart(page)

        if not cart or not cart.get("items"):
            result["problems"].append("no cart line was created")
        else:
            items = cart["items"]
            if len(items) != 1:
                result["problems"].append(f"expected 1 cart line, found {len(items)}")
            got = items[0].get("variantId")
            if got != fixture["variantId"]:
                result["problems"].append(
                    f"variant mismatch: cart={got} expected={fixture['variantId']}"
                )
            if items[0].get("quantity") != 1:
                result["problems"].append(f"quantity={items[0].get('quantity')} (want 1)")
            if items[0].get("mode") not in (None, "buy"):
                result["problems"].append(f"mode={items[0].get('mode')} (want buy)")
            if not cart.get("cartId"):
                result["problems"].append("cart has no Shopify cartId")
            if not cart.get("checkoutUrl"):
                result["problems"].append("cart has no checkoutUrl")
        result["cart"] = cart
    except Exception as exc:  # noqa: BLE001 - report, don't abort the whole suite
        result["problems"].append(f"exception: {type(exc).__name__}: {exc}")
    finally:
        await context.close()

    result["ok"] = not result["problems"]
    return result


async def main():
    from playwright.async_api import async_playwright

    fixtures = fetch_bouquet_fixtures()
    if not fixtures:
        print("FAIL: no gift bouquets found in the Shopify 'bouquet' collection")
        return 1

    print(f"Testing {len(fixtures)} gift bouquets against {BASE_URL}\n")
    results = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        for fixture in fixtures:
            if fixture.get("error"):
                results.append(
                    {
                        "handle": fixture["handle"],
                        "ok": False,
                        "problems": [fixture["error"]],
                    }
                )
                print(f"  FAIL {fixture['handle']}: {fixture['error']}")
                continue
            res = await check_bouquet(browser, fixture)
            results.append(res)
            status = "PASS" if res["ok"] else "FAIL"
            detail = "" if res["ok"] else " -> " + "; ".join(res["problems"])
            print(
                f"  {status} {fixture['handle']} "
                f"(variant {fixture['variantId'].rsplit('/', 1)[-1]}){detail}"
            )
        await browser.close()

    passed = sum(1 for r in results if r["ok"])
    print(f"\n{passed}/{len(results)} bouquets passed")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
