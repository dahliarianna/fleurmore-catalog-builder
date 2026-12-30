import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/order-status")({
  beforeLoad: () => {
    throw redirect({ to: "/contact", replace: true });
  },
  component: () => null,
});
