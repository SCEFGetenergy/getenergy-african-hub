import { supabase } from "@/integrations/supabase/client";

export type ChatMessage = { id: number; client_id: string; sender: "visitor" | "staff"; body: string; created_at: string };
/** The secret is what lets this browser, and nobody else, open the chat. */
export type SavedChat = { room: string; secret: string; name: string; seen: number };
export const CHAT_TOPICS = ["Diesel or gas", "Electricity token or meter", "Cars, trucks or charging", "Power for a site", "Training and courses", "EEA54 marketplace", "Partnership or investment", "Something else"] as const;

export class ChatError extends Error { constructor(public kind: "busy" | "gone" | "offline") { super(kind); } }
const fail = (message: string) => new ChatError(/Too many/.test(message) ? "busy" : /Chat not found/.test(message) ? "gone" : "offline");
async function run<T>(call: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  let res: { data: T | null; error: { message: string } | null };
  try { res = await call; } catch { throw new ChatError("offline"); }
  if (res.error) throw fail(res.error.message);
  return res.data as T;
}

export type StartInput = { secret: string; name: string; contact: string; topic: string; message: string; clientId: string };
export type ChatState = { status: "open" | "closed"; online: boolean; messages: ChatMessage[] };
export const chatApi = {
  online: () => run<boolean>(supabase.rpc("chat_online")),
  start: (i: StartInput) => run<string>(supabase.rpc("chat_start", { p_secret: i.secret, p_name: i.name, p_contact: i.contact, p_topic: i.topic, p_message: i.message, p_client_id: i.clientId, p_page: location.pathname.slice(0, 300) })),
  send: async (c: SavedChat, message: string, clientId: string) => { await run(supabase.rpc("chat_send", { p_room: c.room, p_secret: c.secret, p_message: message, p_client_id: clientId })); },
  read: async (c: SavedChat, after: number) => (await run(supabase.rpc("chat_read", { p_room: c.room, p_secret: c.secret, p_after: after }))) as unknown as ChatState,
};
export const newSecret = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");

const KEY = "getenergy:chat";
let memory: SavedChat | null = null;
/** Browser only: call after the page has mounted. */
export function loadChat(): SavedChat | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as SavedChat | null;
    if (v && typeof v.room === "string" && v.room && typeof v.secret === "string") return { room: v.room, secret: v.secret, name: String(v.name ?? ""), seen: Number(v.seen) || 0 };
  } catch { /* storage blocked: the chat lasts until the page closes */ }
  return memory;
}
export function storeChat(c: SavedChat | null) {
  memory = c;
  try { if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY); } catch { /* kept in memory */ }
}
export const clock = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
