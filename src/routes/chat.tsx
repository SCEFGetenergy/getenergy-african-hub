import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone, Sparkles } from "lucide-react";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { whatsappLink } from "@/lib/enquiry";

export const Route = createFileRoute("/chat")({
  validateSearch: (s: Record<string, unknown>): { about?: string } => (typeof s["about"] === "string" && s["about"] ? { about: s["about"].slice(0, 300) } : {}),
  head: () => ({ meta: [{ title: "Chat with our team | GET Energy" }, { name: "description", content: "Start a live chat with GET Energy about diesel, electricity tokens, cars and trucks, power for a site or training. No account needed." }, { property: "og:title", content: "Chat with our team | GET Energy" }, { property: "og:description", content: "Start a live chat with GET Energy. No account needed." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }], links: [{ rel: "canonical", href: "https://getenergy.ng/chat" }] }),
  component: ChatPage,
});
const row = "flex min-h-14 items-center gap-3 border-t border-border py-3 hover:text-primary";
function ChatPage() {
  const { about } = Route.useSearch();
  return (
    <div data-own-actions className="mx-auto grid max-w-6xl gap-x-14 gap-y-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:grid-rows-[auto_1fr] lg:py-14">
      <div><h1 className="text-4xl! font-bold normal-case! sm:text-5xl!">Chat with our team</h1><p className="mt-4! text-lg text-muted-foreground">Ask about diesel, electricity tokens, cars, site power or training. You do not need an account.</p></div>
      <div className="order-3 lg:order-none lg:col-start-1"><h2 className="mb-2! text-xl! font-bold normal-case!">Other ways to reach us</h2>
        <ul>{[
          <Link key="s" to="/damilola" className={row}><Sparkles className="size-5 text-brand-green" /> <span><strong>Ask Damilola</strong><span className="block text-sm text-muted-foreground">Automatic answers, any time</span></span></Link>,
          <a key="w" href={whatsappLink("Hello GET Energy, I have a question.")} target="_blank" rel="noopener noreferrer" className={row}><MessageCircle className="size-5 text-brand-green" /> <span><strong>WhatsApp</strong><span className="block text-sm text-muted-foreground">+234 818 074 2835</span></span></a>,
          <a key="p" href="tel:+2348056677770" className={row}><Phone className="size-5 text-brand-green" /> <span><strong>Call</strong><span className="block text-sm text-muted-foreground">+234 805 667 7770</span></span></a>,
          <a key="e" href="mailto:sales@getenergy.ng" className={row}><Mail className="size-5 text-brand-green" /> <span><strong>Email</strong><span className="block text-sm text-muted-foreground">sales@getenergy.ng</span></span></a>,
        ].map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <section aria-label="Live chat" className="flex h-[min(680px,calc(100dvh-110px))] min-h-[600px] lg:col-start-2 lg:row-span-2 lg:row-start-1 flex-col overflow-hidden rounded-2xl border border-border bg-background card-elevated"><ChatRoom {...(about ? { message: about } : {})} /></section>
    </div>
  );
}
