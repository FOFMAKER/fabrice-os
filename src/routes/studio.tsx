import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/studio")({
  beforeLoad: () => {
    throw redirect({
      to: "/",
      hash: "studio",
      statusCode: 308,
    });
  },
  component: () => null,
});
