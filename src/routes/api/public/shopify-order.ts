import { createFileRoute } from "@tanstack/react-router";

/** Shopify webhook — disabled in portfolio mode. */
export const Route = createFileRoute("/api/public/shopify-order")({
  component: () => null,
});
