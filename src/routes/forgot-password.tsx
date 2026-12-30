import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/auth/PasswordRecovery";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password | GET Energy" },
      { name: "description", content: "Request a password reset link for your GET Energy account." },
      { property: "og:title", content: "Reset your password | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/forgot-password" },
      { property: "og:description", content: "Request a password reset link for your GET Energy account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/forgot-password" }],
  }),
  component: ForgotPasswordPage,
});
