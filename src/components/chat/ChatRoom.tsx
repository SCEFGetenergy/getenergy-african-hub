import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CHAT_TOPICS, chatApi, ChatError, loadChat, newSecret, storeChat, type ChatMessage, type SavedChat } from "@/lib/chat";
import { whatsappLink } from "@/lib/enquiry";
import { MessageList } from "./MessageList";

const EVERY = 4000;
const problem = (e: unknown) => (e instanceof ChatError && e.kind === "busy" ? "That is a lot of messages. Wait a minute, then try again." : "That did not send. Check your connection and try again.");
const select = "mt-1.5 h-11 w-full! rounded-md border border-input bg-background px-3 text-base";

/** The visitor's side of the live chat, used in the pop-up and on the chat page. */
export function ChatRoom({ topic, message, onNavigate }: { topic?: string; /** A question carried over from Damilola. */ message?: string; onNavigate?: () => void }) {
  // The saved chat lives in the browser, so it is read after the page has mounted.
  const [chat, setChat] = useState<SavedChat | null>(null), [ready, setReady] = useState(false);
  useEffect(() => { setChat(loadChat()); setReady(true); }, []);
  if (!ready) return <p className="m-0! p-5 text-muted-foreground">Opening chat…</p>;
  return chat ? <Room chat={chat} {...(message ? { draft: message } : {})} onEnd={() => { storeChat(null); setChat(null); }} /> : <Start {...(topic ? { topic } : {})} {...(message ? { message } : {})} onStarted={(c) => { storeChat(c); setChat(c); }} {...(onNavigate ? { onNavigate } : {})} />;
}

function Start({ topic, message, onStarted, onNavigate }: { topic?: string; message?: string; onStarted: (c: SavedChat) => void; onNavigate?: () => void }) {
  const [online, setOnline] = useState<boolean | null>(null), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  // One key for the whole form, so pressing Start twice never opens two chats.
  const keys = useRef({ secret: newSecret(), clientId: crypto.randomUUID() });
  useEffect(() => { let live = true; chatApi.online().then((v) => live && setOnline(v), () => live && setOnline(false)); return () => { live = false; }; }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), v = (k: string) => String(f.get(k) ?? "").trim();
    const contact = v("contact"), ok = /^\S+@\S+\.\S+$/.test(contact) || contact.replace(/\D/g, "").length >= 7;
    const bad = !v("name") ? ["name", "Enter your name."] : !ok ? ["contact", "Enter a phone number or email so we can reach you."] : !v("message") ? ["message", "Type your question."] : null;
    if (bad) { setError(bad[1]!); (form.elements.namedItem(bad[0]!) as HTMLElement | null)?.focus(); return; }
    setBusy(true); setError("");
    try {
      const room = await chatApi.start({ ...keys.current, name: v("name").slice(0, 100), contact: contact.slice(0, 255), topic: v("topic"), message: v("message").slice(0, 2000) });
      onStarted({ room, secret: keys.current.secret, name: v("name"), seen: 0 });
    } catch (x) { setError(problem(x)); setBusy(false); }
  }
  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 *:shrink-0 sm:p-5">
      <p className="m-0! flex items-start gap-2 text-base"><span aria-hidden="true" className={`mt-2 size-2.5 shrink-0 rounded-full ${online ? "bg-brand-green" : "bg-muted-foreground"}`} /><span aria-live="polite">{online === null ? "Checking who is available…" : online ? "Our team is online now." : "Nobody is at the desk right now. Leave your message and we will reply here or contact you."}</span></p>
      <Link to="/damilola" {...(onNavigate ? { onClick: onNavigate } : {})} className="block rounded-lg bg-brand-green-soft/60 p-3 text-sm"><strong>Want an answer straight away?</strong> <span className="underline">Ask Damilola</span>, our automatic assistant.</Link>
      <div><Label htmlFor="cr-topic">What is it about?</Label><select id="cr-topic" name="topic" defaultValue={CHAT_TOPICS.find((t) => t === topic) ?? CHAT_TOPICS[7]} className={select}>{CHAT_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div>
      <div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="cr-name">Your name</Label><Input id="cr-name" name="name" maxLength={100} autoComplete="name" className="mt-1.5 h-11" /></div><div><Label htmlFor="cr-contact">Phone or email</Label><Input id="cr-contact" name="contact" maxLength={255} autoComplete="tel" className="mt-1.5 h-11" /></div></div>
      <div><Label htmlFor="cr-message">Your question</Label><Textarea id="cr-message" name="message" rows={3} maxLength={2000} defaultValue={message} className="mt-1.5" /></div>
      {error ? <p role="alert" className="m-0! text-sm font-medium text-destructive">{error} {/^That/.test(error) ? <a className="underline" href={whatsappLink("Hello GET Energy, I have a question.")} target="_blank" rel="noopener noreferrer">Use WhatsApp</a> : null}</p> : null}
      <Button type="submit" size="lg" disabled={busy} className="min-h-12 w-full bg-brand-green text-brand-green-foreground hover:bg-brand-green/90">{busy ? "Starting…" : "Start chat"}</Button>
      <p className="m-0! text-xs text-muted-foreground">Please do not send card numbers, passwords or meter tokens. We keep the chat so our team can answer you. <Link to="/policies/privacy" {...(onNavigate ? { onClick: onNavigate } : {})} className="underline">Privacy notice</Link></p>
    </form>
  );
}

type Pending = { clientId: string; body: string; failed?: string };
function Room({ chat, draft = "", onEnd }: { chat: SavedChat; draft?: string; onEnd: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]), [pending, setPending] = useState<Pending[]>([]);
  const [state, setState] = useState<{ closed: boolean; online: boolean; lost: boolean; gone: boolean }>({ closed: false, online: false, lost: false, gone: false });
  const [text, setText] = useState(draft), [ending, setEnding] = useState(false);
  const last = useRef(0), reading = useRef(false), input = useRef<HTMLTextAreaElement>(null);

  const pull = useCallback(async () => {
    if (reading.current || document.hidden) return;
    reading.current = true;
    try {
      const r = await chatApi.read(chat, last.current);
      if (r.messages.length) {
        last.current = r.messages[r.messages.length - 1]!.id;
        storeChat({ ...chat, seen: last.current });
        const ids = new Set(r.messages.map((m) => m.client_id));
        setMessages((p) => [...p, ...r.messages.filter((m) => !p.some((x) => x.id === m.id))]);
        setPending((p) => p.filter((x) => !ids.has(x.clientId)));
      }
      setState({ closed: r.status === "closed", online: r.online, lost: false, gone: false });
    } catch (e) { setState((s) => ({ ...s, lost: true, gone: e instanceof ChatError && e.kind === "gone" })); }
    finally { reading.current = false; }
  }, [chat]);
  useEffect(() => {
    void pull();
    const t = setInterval(() => void pull(), EVERY), now = () => void pull();
    document.addEventListener("visibilitychange", now);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", now); };
  }, [pull]);

  const post = async (clientId: string, body: string) => {
    setPending((p) => [...p.filter((x) => x.clientId !== clientId), { clientId, body }]);
    try { await chatApi.send(chat, body, clientId); await pull(); }
    catch (e) { setPending((p) => p.map((x) => (x.clientId === clientId ? { ...x, failed: problem(e) } : x))); }
  };
  const send = () => { const v = text.trim(); if (!v) return; setText(""); input.current?.focus(); void post(crypto.randomUUID(), v); };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } };

  if (state.gone) return <div className="flex-1 space-y-4 p-5"><p className="m-0!">This chat is no longer available.</p><Button className="min-h-11" onClick={onEnd}>Start a new chat</Button></div>;
  return (
    <>
      <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-sm"><span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${state.online ? "bg-brand-green" : "bg-muted-foreground"}`} /><span className="flex-1" aria-live="polite">{state.lost ? "Connection lost. Trying again…" : state.online ? "Our team is online" : "We will reply here or contact you"}</span>
        {ending ? <><Button size="sm" variant="destructive" className="min-h-10" onClick={onEnd}>Leave chat</Button><Button size="sm" variant="ghost" className="min-h-10" onClick={() => setEnding(false)}>Stay</Button></> : <Button size="sm" variant="ghost" className="min-h-10" onClick={() => setEnding(true)}>End chat</Button>}</div>
      {ending ? <p className="m-0! bg-surface px-4 py-2 text-sm">Leaving clears this chat from your device. Our team keeps its copy.</p> : null}
      <MessageList messages={messages} me="visitor" other="GET Energy">
        {pending.map((p) => <div key={p.clientId} className="flex flex-col items-end"><p className="m-0! max-w-[85%] rounded-2xl rounded-br-sm bg-primary/70 px-4 py-2.5 leading-snug break-words whitespace-pre-wrap text-primary-foreground">{p.body}</p>{p.failed ? <span role="alert" className="mt-1 text-right text-sm text-destructive">{p.failed} <button type="button" className="min-h-10 cursor-pointer px-1 font-semibold underline" onClick={() => void post(p.clientId, p.body)}>Send again</button></span> : <span className="mt-1 text-xs text-muted-foreground">Sending…</span>}</div>)}
        {messages.length && !messages.some((m) => m.sender === "staff") ? <p className="m-0! text-center text-sm text-muted-foreground">Thank you, {chat.name.split(" ")[0]}. We have your message. You can leave this page and come back to the same chat on this device.</p> : null}
        {state.closed ? <p className="m-0! text-center text-sm text-muted-foreground">Our team has closed this chat. Send a message to open it again.</p> : null}
      </MessageList>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-border p-3">
        <label htmlFor="cr-text" className="sr-only">Your message</label>
        <Textarea id="cr-text" ref={input} rows={1} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} placeholder="Type your message" className="field-sizing-content max-h-32 min-h-11! flex-1 resize-none text-base!" />
        <Button type="submit" size="icon" aria-label="Send message" disabled={!text.trim()} className="size-11"><Send className="size-4" /></Button>
      </form>
    </>
  );
}
