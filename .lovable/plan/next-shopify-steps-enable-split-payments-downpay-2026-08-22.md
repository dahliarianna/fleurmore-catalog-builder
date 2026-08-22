# Next Shopify Steps — Enable Split Payments (Downpay)

## Current status

- You found the correct app: a **headless** custom app under **Develop apps** (there was no existing Lovable app).
- The Storefront API token is saved as the secret `Storefront_APi`.
- The storefront code already handles split-payment logic, but it currently falls back to full payment because the token does not have the `unauthenticated_read_selling_plans` scope.

## What you need to do in Shopify Admin

Shopify does not let third-party tools grant Storefront API scopes, so this one step must be done manually.

### Step 1: Add the required scope to the headless app
1. In Shopify Admin, go to **Settings** → **Apps and sales channels**
2. Click **Develop apps** (top-right)
3. Open the **headless** app
4. Go to **Configuration**
5. Scroll to **Storefront API integration** and click **Configure**
6. Check the box for:
   - `unauthenticated_read_selling_plans`
7. Click **Save**

### Step 2: Re-issue / confirm the Storefront Access Token
1. Go to the **API credentials** tab
2. Under **Storefront API access tokens**, the token may have changed after saving the scope
3. If the token is different from the one currently in the code, copy it and paste it back here so I can update `src/lib/shopify.ts`

### Step 3: Verify Downpay is active on the product side
1. In Shopify Admin, go to **Products**
2. Open a product that should offer split payment
3. Confirm the Downpay selling plan / split-payment option is attached to the variant
4. Confirm the plan is published and active

## What will happen on the site after the scope is granted

- The product page will detect selling plans from Shopify
- A "Pay in full / Split payment" toggle will appear for eligible products
- The cart and checkout will show "Total due today" vs. "Remaining balance"
- Full-payment checkout continues to work exactly as it does now

## What I will do once you confirm the scope is granted

1. Re-enable the `sellingPlanAllocations` query in `src/lib/shopify.ts`
2. Run a browser test to confirm split-payment options appear
3. Verify the checkout total reflects the deposit amount correctly
