# Next Shopify Steps — Enable Split Payments (Downpay)

## Who does what

- **You (store owner) need to do Steps 1-3 manually in Shopify Admin.** Shopify does not let third-party tools grant Storefront API scopes; it must be done inside your Shopify app configuration.
- **I can do Step 4 and the post-scope verification** once the scope is granted.

The storefront code is ready for Downpay split payments, but your Storefront API token does not yet have the required scope. Until this scope is granted, the site will safely fall back to full-payment checkout.

### Step 1: Open the Lovable app's API settings
1. Log in to Shopify Admin: https://admin.shopify.com
2. Click **Settings** (bottom-left gear icon)
3. Click **Apps and sales channels** (in some admin views this appears as just **Apps** in the left sidebar, then **Apps and sales channels** as the page title)
4. Click **Develop apps** (top-right of that page)
5. Look for the app named **Lovable** or **Fleurmore** and open it

   - The **Lovable** item you see under Sales channels is the integration, but the Storefront API token/scopes are managed in the **Develop apps** section, not in that sales-channel list.

### Step 2: Add the required Storefront API scope
1. Inside the Lovable app, go to **Configuration**
2. Scroll to **Storefront API integration**
3. Click **Configure**
4. Find and check the box for:
   - `unauthenticated_read_selling_plans`
5. Click **Save**

### Step 3: Re-issue / confirm the Storefront Access Token
1. Go to the **API credentials** tab
2. Under **Storefront API access tokens**, confirm the active token is the one in the codebase
3. If Shopify prompts you to re-issue or update the token after adding the scope, do so
4. Copy the token and share it with me if it changed

### Step 4: Verify Downpay is active on the product side
1. In Shopify Admin, go to **Products**
2. Open a product that should offer split payment
3. Confirm the Downpay selling plan / split-payment option is attached to the variant
4. Confirm the plan is published and active

## What will happen on the site after the scope is granted

- The product page will detect selling plans from Shopify
- A "Pay in full / Split payment" toggle will appear for eligible products
- The cart and checkout will show "Total due today" vs. "Remaining balance"
- Full-payment checkout continues to work exactly as it does now

## Optional: if you want us to verify after you grant the scope

Once the scope is added, reply here and we can:
1. Re-enable selling-plan queries in the code
2. Run a browser test to confirm split-payment options appear
3. Verify the checkout total reflects the deposit amount correctly
