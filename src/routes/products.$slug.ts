import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/products/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        return new Response(null, {
          status: 308,
          headers: {
            Location: `https://fleurmore.com/flowers/${params.slug}`,
          },
        });
      },
    },
  },
});
