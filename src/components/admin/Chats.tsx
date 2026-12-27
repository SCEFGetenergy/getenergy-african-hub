import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { MessageList } from "@/components/chat/MessageList";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChatMessage } from "@/lib/chat";
import { cn } from "@/lib/utils";
import { supabase as db } from "@/integrations/supabase/client";

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
/** 0803… and +234 803… both become 234803…, the form WhatsApp links need. */
const intlPhone = (p: string) => { const d = p.replace(/\D/g, "").replace(/^00/, ""); return d.startsWith("0") ? `234${d.slice(1)}` : d.length === 10 ? `234${d}` : d; };

type Room = { id: string; name: string; contact: string; topic: string; page: string | null; status: "open" | "closed"; last_from: "visitor" | "staff"; last_text: string; message_count: number; created_at: string; updated_at: string };
const COLS = "id,name,contact,topic,page,status,last_from,last_text,message_count,created_at,updated_at";

/** Runs while the staff page is open: tells visitors the team is online and counts chats waiting for a reply. */
export function useChatDesk() {
  const [waiting, setWaiting] = useState(0);
  const before = useRef<number | null>(null);
  useEffect(() => {
    const title = document.title;
    const seen = async () => { await db.rpc("chat_seen"); }; // a query is only sent once it is awaited
    const count = async () => {
      const { count: n, error } = await db.from("chat_rooms").select("id", { count: "exact", head: true }).eq("status", "open").eq("last_from", "visitor");
      if (error) return;
      const now = n ?? 0;
      if (before.current !== null && now > before.current && "Notification" in window && Notification.permission === "granted") {
        try { new Notification("New chat message", { body: "A visitor is waiting for a reply on getenergy.ng.", tag: "getenergy-chat" }); } catch { /* phones may refuse page notifications */ }
      }
      before.current = now; setWaiting(now);
      document.title = now ? `(${now}) Chat waiting | GET Energy team` : title;
    };
    void seen(); void count();
    const a = setInterval(() => void seen(), 40000), b = setInterval(() => void count(), 8000);
    return () => { clearInterval(a); clearInterval(b); document.title = title; };
  }, []);
  return waiting;
}

export function Chats() {
  const [view, setView] = useState<"open" | "closed">("open"), [rooms, setRooms] = useState<Room[] | null>(null), [error, setError] = useState(false), [id, setId] = useState(""), [limit, setLimit] = useState(50);
  const [alerts, setAlerts] = useState<NotificationPermission>("denied");
  useEffect(() => { if ("Notification" in window) setAlerts(Notification.permission); }, []);
  const load = useCallback(async () => {
    const { data, error } = await db.from("chat_rooms").select(COLS).eq("status", view).order("updated_at", { ascending: false }).limit(limit);
    setError(!!error); if (!error) setRooms(data as Room[]);
  }, [view, limit]);
  useEffect(() => { void load(); const t = setInterval(() => void load(), 6000); return () => clearInterval(t); }, [load]);
  const [kept, setKept] = useState<Room | null>(null);
  const room = rooms?.find((r) => r.id === id) ?? (kept?.id === id ? kept : null);
  return (
    <section>
      <div className="flex flex-wrap items-center gap-2"><h2 className="mr-auto text-2xl font-bold">Live chats</h2>{(["open", "closed"] as const).map((v) => <Button key={v} className="min-h-11" variant={view === v ? "default" : "outline"} aria-pressed={view === v} onClick={() => { setView(v); setRooms(null); setLimit(50); }}>{v === "open" ? "Open" : "Closed"}</Button>)}
        {alerts === "default" ? <Button className="min-h-11" variant="outline" onClick={() => void Notification.requestPermission().then(setAlerts)}>Turn on alerts</Button> : null}</div>
      <p className="mt-2! text-sm text-muted-foreground">Visitors see “Our team is online” while a team member has this admin page open.</p>
      {error ? <p role="alert" className="mt-3! text-sm font-medium text-destructive">We could not load the chats. Trying again.</p> : null}
      <div className="mt-4 grid overflow-hidden rounded-xl border border-border bg-card lg:h-[640px] lg:grid-cols-[320px_1fr]">
        <div className={cn("min-h-0 overflow-y-auto border-border lg:border-r", room ? "hidden lg:block" : "")}>
          <ul className="divide-y divide-border">{rooms?.map((r) => { const wait = r.status === "open" && r.last_from === "visitor"; return (
            <li key={r.id}><button type="button" aria-current={r.id === id} onClick={() => { setId(r.id); setKept(r); }} className={cn("block w-full cursor-pointer px-4 py-3 text-left hover:bg-surface", r.id === id && "bg-surface")}>
              <span className="flex items-center gap-2"><strong className="min-w-0 flex-1 truncate">{r.name}</strong>{wait ? <span className="rounded-full bg-brand-green px-2 py-0.5 text-xs font-semibold text-brand-green-foreground">Waiting</span> : null}</span>
              <span className="block text-sm text-muted-foreground">{r.topic}, {when(r.updated_at)}</span><span className="block truncate text-sm">{r.last_from === "staff" ? "You: " : ""}{r.last_text}</span></button></li>); })}</ul>
          {rooms && !rooms.length ? <p className="p-6! text-center text-muted-foreground">{view === "open" ? "No open chats. New ones appear here by themselves." : "No closed chats yet."}</p> : rooms ? null : <p className="p-4!">Loading…</p>}
          {rooms && rooms.length >= limit ? <Button variant="ghost" className="m-3 min-h-11" onClick={() => setLimit((n) => n + 50)}>Show more</Button> : null}
        </div>
        {room ? <Conversation key={room.id} room={room} onBack={() => setId("")} onChange={(r) => { setKept(r); void load(); }} /> : <p className="hidden self-center text-center text-muted-foreground lg:block">Choose a chat to read and reply.</p>}
      </div>
    </section>
  );
}

function Conversation({ room, onBack, onChange }: { room: Room; onBack: () => void; onChange: (r: Room) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]), [text, setText] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const last = useRef(0), key = useRef(crypto.randomUUID()), reading = useRef(false);
  const pull = useCallback(async () => {
    if (reading.current) return;
    reading.current = true;
    const { data } = await db.from("chat_messages").select("id,client_id,sender,body,created_at").eq("room_id", room.id).gt("id", last.current).order("id").limit(1000);
    reading.current = false;
    const add = (data ?? []) as ChatMessage[];
    if (add.length) { last.current = add[add.length - 1]!.id; setMessages((p) => [...p, ...add]); }
  }, [room.id]);
  useEffect(() => { void pull(); const t = setInterval(() => void pull(), 4000); return () => clearInterval(t); }, [pull]);
  async function send() {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true); setError("");
    const { error } = await db.from("chat_messages").insert({ room_id: room.id, client_id: key.current, body });
    setBusy(false);
    // 23505 means the first try did arrive
    if (error && error.code !== "23505") { setError("Your reply did not send. Check your connection and try again."); return; }
    key.current = crypto.randomUUID(); setText(""); await pull(); onChange({ ...room, status: "open", last_from: "staff", last_text: body });
  }
  async function setStatus(status: Room["status"]) {
    const { error } = await db.from("chat_rooms").update({ status }).eq("id", room.id);
    if (error) setError("That change was not saved. Try again."); else onChange({ ...room, status });
  }
  const mail = room.contact.includes("@"), phone = intlPhone(room.contact);
  return (
    <div className="flex h-[70dvh] min-h-[420px] min-w-0 flex-col lg:h-full lg:min-h-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3"><Button variant="ghost" className="size-11 lg:hidden" aria-label="Back to all chats" onClick={onBack}><ArrowLeft className="size-5" /></Button><div className="min-w-0 flex-1 basis-40"><strong className="block truncate">{room.name}</strong><span className="block truncate text-sm text-muted-foreground">{room.contact}, {room.topic}{room.page ? `, from ${room.page}` : ""}</span></div>
        <Button asChild variant="outline" className="min-h-11">{mail ? <a href={`mailto:${room.contact}`}>Email</a> : <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}</Button>
        <Button variant="outline" className="min-h-11" onClick={() => void setStatus(room.status === "open" ? "closed" : "open")}>{room.status === "open" ? "Close chat" : "Open again"}</Button></div>
      <MessageList messages={messages} me="staff" other={room.name} />
      {error ? <p role="alert" className="m-0! px-4 text-sm font-medium text-destructive">{error}</p> : null}
      <form onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex items-end gap-2 border-t border-border p-3"><label htmlFor="ch-reply" className="sr-only">Your reply</label><Textarea id="ch-reply" rows={2} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} placeholder="Type your reply" className="field-sizing-content max-h-40 min-h-11! flex-1 resize-none text-base!" /><Button type="submit" aria-label="Send reply" className="size-11" size="icon" disabled={busy || !text.trim()}><Send className="size-4" /></Button></form>
    </div>
  );
}
