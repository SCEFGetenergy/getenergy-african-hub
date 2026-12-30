import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/auth/PasswordRecovery";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password | GET Energy" },
      { name: "description", content: "Choose a new password for your GET Energy account." },
      { property: "og:title", content: "Set a new password | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/reset-password" },
      { property: "og:description", content: "Choose a new password for your GET Energy account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/reset-password" }],
  }),
  component: ResetPasswordPage,
});
