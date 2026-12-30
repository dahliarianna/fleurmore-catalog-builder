import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/receipt")({
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
  component: () => null,
});
