import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { MessageCircle, X } from "lucide-react";
import { chatApi, loadChat } from "@/lib/chat";
import { ChatRoom } from "./ChatRoom";

const TOPIC: [RegExp, string][] = [[/^\/(get-fuel|cng)/, "Diesel or gas"], [/^\/(get-electricity|pay-bills|energy-saving)/, "Electricity token or meter"], [/^\/(auto|ev)/, "Cars, trucks or charging"], [/^\/power/, "Power for a site"], [/^\/(academy|training)/, "Training and courses"], [/^\/(eea54|energy-ecommerce)/, "EEA54 marketplace"], [/^\/(partners|invest)/, "Partnership or investment"]];

/** The chat button on every page. A reply that arrives while the chat is closed shows on the button. */
export function ChatLauncher() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false), [unread, setUnread] = useState(0);
  const panel = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const hidden = /^\/(chat|admin|damilola)(\/|$)|^\/academy\/?$/.test(path);
  useEffect(() => { if (hidden) setOpen(false); }, [hidden]);
  useEffect(() => {
    if (!open) return;
    setUnread(0);
    panel.current?.querySelector<HTMLElement>("select, textarea")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);
  useEffect(() => {
    if (open || hidden) return;
    const look = () => { const c = loadChat(); if (!c || document.hidden) return; chatApi.read(c, c.seen).then((r) => setUnread(r.messages.filter((m) => m.sender === "staff").length), () => {}); };
    look();
    const t = setInterval(look, 20000);
    return () => clearInterval(t);
  }, [open, hidden]);
  if (hidden) return null;
  const close = () => { setOpen(false); button.current?.focus(); };
  return (
    <>
      {open ? (
        <div ref={panel} role="dialog" aria-label="Chat with GET Energy" className="corporate-content fixed inset-0 z-[90] flex flex-col bg-background sm:inset-auto sm:right-4 sm:bottom-4 sm:h-[min(660px,calc(100dvh-110px))] sm:w-[400px] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border sm:shadow-2xl">
          <div className="flex items-center gap-3 bg-primary px-4 py-3 text-primary-foreground"><MessageCircle className="size-5" aria-hidden="true" /><strong className="flex-1 text-lg">Chat with our team</strong><button type="button" onClick={close} aria-label="Close chat" className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-primary-foreground/15"><X className="size-5" /></button></div>
          <ChatRoom {...(TOPIC.find(([re]) => re.test(path)) ? { topic: TOPIC.find(([re]) => re.test(path))![1] } : {})} onNavigate={() => setOpen(false)} />
        </div>
      ) : null}
      <button ref={button} type="button" data-chat-launcher aria-expanded={open} onClick={() => setOpen(true)} aria-label={unread ? `Open chat, ${unread} new ${unread === 1 ? "reply" : "replies"}` : "Chat with our team"} className={`fixed right-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-50 min-h-13 min-w-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary p-3 text-base font-semibold text-primary-foreground shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:right-4 sm:bottom-5 sm:px-5 ${open ? "hidden" : "flex"}`}>
        <MessageCircle className="size-6" aria-hidden="true" /><span className="hidden sm:inline">Chat</span>{unread ? <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-brand-green text-xs font-bold text-brand-green-foreground ring-2 ring-background">{unread}</span> : null}
      </button>
    </>
  );
}
