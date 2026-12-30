import { createFileRoute, redirect } from "@tanstack/react-router";

/** Checkout is no longer active — redirect to the contact/enquiry page. */
export const Route = createFileRoute("/checkout")({
  beforeLoad: () => {
    throw redirect({ to: "/contact", replace: true });
  },
  component: () => null,
});
