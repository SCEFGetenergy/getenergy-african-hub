import { useEffect, useRef, type ReactNode } from "react";
import { clock, type ChatMessage } from "@/lib/chat";
import { cn } from "@/lib/utils";

/** Messages with the reader's own on the right. Stays at the newest unless the reader has scrolled up. */
export function MessageList({ messages, me, other, children, className }: { messages: ChatMessage[]; me: ChatMessage["sender"]; other: string; children?: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null), stick = useRef(true);
  useEffect(() => { const b = box.current; if (b && stick.current) b.scrollTop = b.scrollHeight; });
  return (
    <div ref={box} role="log" aria-label="Messages" tabIndex={0} onScroll={(e) => { const b = e.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60; }} className={cn("flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 *:shrink-0", className)}>
      {messages.map((m) => (
        <div key={m.id} className={cn("flex flex-col", m.sender === me ? "items-end" : "items-start")}>
          <p className={cn("m-0! max-w-[85%] rounded-2xl px-4 py-2.5 text-base leading-snug break-words whitespace-pre-wrap", m.sender === me ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-surface text-foreground")}><span className="sr-only">{m.sender === me ? "You: " : `${other}: `}</span>{m.body}</p>
          <span className="mt-1 text-xs text-muted-foreground">{m.sender === me ? "" : `${other}, `}{clock(m.created_at)}</span>
        </div>
      ))}
      {children}
    </div>
  );
}
