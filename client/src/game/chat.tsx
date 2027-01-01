// Online chat hráčů (2.6.0): popup panel se sdílenou místností
// prostoru. Zprávy drží server (akce chatList/chatSend), klient
// se ptá každé 4 s při otevřeném panelu a 15 s zavřeném (badge
// nových zpráv). V samostatné verzi bez serveru panel poctivě
// říká, že chat funguje jen v online verzi – žádní falešní hráči.
import { useCallback, useEffect, useRef, useState } from "react";
import { CLASS_DEFS, hashSeed, type Lang } from "./data";
import type { GameState } from "./logic";
import type { ChatMessage, SaveBackend } from "./backend";
import { PixelSprite } from "./sprites";
import { ActionButton } from "./action-ui";
import { uiStyle, useUiLayout } from "./ui-layout";
import { uiLabel } from "./ui-layout-defs";

/** Stejný jednosměrný otisk jako server (actions.ts senderHash). */
export function senderHash(playerKey: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < playerKey.length; i++) {
    const c = playerKey.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return "p" + h1.toString(36) + "-" + h2.toString(36);
}

export interface ChatApi {
  messages: ChatMessage[];
  online: number | null;
  unread: number;
  loaded: boolean;
  send: (body: string) => Promise<"ok" | "too_fast" | "duplicate" | "empty" | "offline">;
}

export function useChat(
  backend: SaveBackend, state: GameState | null, open: boolean,
): ChatApi {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [online, setOnline] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [unread, setUnread] = useState(0);
  const lastIdRef = useRef(0);
  const openRef = useRef(open);
  openRef.current = open;
  const playerId = state?.records.playerId ?? "";

  const poll = useCallback(async () => {
    if (backend.standalone) return;
    try {
      const res = await backend.chatList(lastIdRef.current);
      if (!res) return;
      setOnline(res.online);
      setLoaded(true);
      if (res.messages.length > 0) {
        lastIdRef.current = Math.max(
          lastIdRef.current, ...res.messages.map((m) => m.id));
        setMessages((prev) => {
          const known = new Set(prev.map((m) => m.id));
          const fresh = res.messages.filter((m) => !known.has(m.id));
          if (fresh.length === 0) return prev;
          if (!openRef.current) {
            const fromOthers = fresh.filter((m) => m.senderId !== senderHash(playerId)).length;
            if (fromOthers > 0) setUnread((u) => u + fromOthers);
          }
          return [...prev, ...fresh].slice(-80);
        });
      }
    } catch {
      // síťový výpadek: další polling to zkusí znovu
    }
  }, [backend, playerId]);

  useEffect(() => {
    if (backend.standalone || !state) return;
    void poll();
    const timer = window.setInterval(
      () => { void poll(); }, open ? 4000 : 15000);
    return () => window.clearInterval(timer);
  }, [backend, state, open, poll]);

  useEffect(() => {
    if (open) setUnread(0);
  }, [open, messages.length]);

  const send = useCallback(async (body: string) => {
    if (backend.standalone || !state) return "offline" as const;
    const trimmed = body.trim().slice(0, 240);
    if (!trimmed) return "empty" as const;
    try {
      const res = await backend.chatSend({
        playerId: state.records.playerId,
        heroName: state.records.heroName,
        classId: state.classId,
        zone: state.zone,
        body: trimmed,
      });
      if (!res) return "offline" as const;
      if (res.ok && res.message) {
        lastIdRef.current = Math.max(lastIdRef.current, res.message.id);
        setMessages((prev) => prev.some((m) => m.id === res.message!.id)
          ? prev : [...prev, res.message!].slice(-80));
      }
      return res.reason;
    } catch {
      return "offline" as const;
    }
  }, [backend, state]);

  return { messages, online, unread, loaded, send };
}

function className(classId: string, lang: Lang): string {
  const def = CLASS_DEFS.find((c) => c.id === classId);
  return def ? (lang === "cs" ? def.cs : def.en) : classId;
}

export function ChatPanel({ state, update, lang, backend, chat, close }: {
  state: GameState;
  update: (fn: (s: GameState) => void) => void;
  lang: Lang;
  backend: SaveBackend;
  chat: ChatApi;
  close: () => void;
}) {
  const cs = lang === "cs";
  const ui = useUiLayout();
  const [draft, setDraft] = useState("");
  const [nameDraft, setNameDraft] = useState(state.records.heroName);
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.messages.length]);

  const submit = async () => {
    const body = draft.trim();
    if (!body || cooldown) return;
    if (!state.records.heroName && nameDraft.trim()) {
      update((s) => { s.records.heroName = nameDraft.trim().slice(0, 40); });
    }
    setCooldown(true);
    const reason = await chat.send(body);
    window.setTimeout(() => setCooldown(false), 2000);
    if (reason === "ok") {
      setDraft("");
      setNotice("");
    } else if (reason === "too_fast") {
      setNotice(cs ? "Počkej chvíli mezi zprávami." : "Wait a moment between messages.");
    } else if (reason === "duplicate") {
      setNotice(cs ? "Stejnou zprávu už jsi poslal." : "You already sent that message.");
    } else if (reason === "offline") {
      setNotice(cs ? "Chat teď není dostupný." : "Chat is unavailable right now.");
    }
  };

  return (
    <div className="absolute inset-0 z-[65] flex items-end justify-center bg-black/60 p-2 pb-safe sm:items-center"
      role="dialog" aria-label={uiLabel(ui.layout, "panel-chat", lang, cs ? "Chat hráčů" : "Player chat")}>
      <div data-ui-id="panel-chat"
        style={uiStyle(ui.layout, "panel-chat", ui.editMode, ui.selectedId)}
        className="detail-in flex max-h-full w-full max-w-[440px] flex-col rounded-2xl border-2 border-[#3B536A] bg-[#131E2B] p-3">
        <div className="flex items-center gap-2 pb-2">
          <PixelSprite kind="icon:chat" seed={hashSeed("chat")} size={30} alt="" />
          <h3 className="flex-1 text-[15px] font-black">
            {uiLabel(ui.layout, "panel-chat", lang, cs ? "Chat hráčů" : "Player chat")}
          </h3>
          {!backend.standalone && (
            <span role="status" className="flex items-center gap-1.5 rounded-full border border-[#26384A] bg-[#0D1420] px-2 py-1 text-[11px] font-black text-[#8FF0DC]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#62D6A4]" />
              {chat.online ?? "–"} online
            </span>
          )}
          <span data-ui-passthrough=""><ActionButton action="close" lang={lang} onClick={close} /></span>
        </div>

        {backend.standalone ? (
          <p className="rounded-xl bg-[#0D1420] px-3 py-4 text-center text-[13px] font-bold leading-snug text-[#B8C5D1]">
            {cs
              ? "Chat funguje jen v online verzi hry v Muse. V tomto offline balíčku nejsou žádní další hráči."
              : "Chat works only in the online version of the game in Muse. There are no other players in this offline package."}
          </p>
        ) : (
          <>
            <div ref={listRef} className="panel-scroll flex min-h-[180px] flex-1 flex-col gap-1.5 overflow-y-auto rounded-xl bg-[#0D1420] p-2">
              {chat.messages.length === 0 && (
                <p className="py-6 text-center text-[12px] font-bold text-[#93A7BA]">
                  {chat.loaded
                    ? (cs ? "Zatím žádné zprávy. Napiš první!" : "No messages yet. Write the first one!")
                    : (cs ? "Načítám zprávy…" : "Loading messages…")}
                </p>
              )}
              {chat.messages.map((m) => {
                const mine = m.senderId === senderHash(state.records.playerId);
                const time = new Date(m.createdAt).toLocaleTimeString(
                  cs ? "cs-CZ" : "en-GB", { hour: "2-digit", minute: "2-digit" });
                return (
                  <div key={m.id}
                    className={`max-w-[88%] rounded-xl px-2.5 py-1.5 ${mine
                      ? "self-end border border-[#2E6E63] bg-[#173A3A]"
                      : "self-start border border-[#26384A] bg-[#131E2B]"}`}>
                    <div className="flex items-baseline gap-1.5 text-[10px] font-black">
                      <span className={mine ? "text-[#8FF0DC]" : "text-[#F2B84B]"}>
                        {m.heroName || className(m.classId, lang)}
                      </span>
                      <span className="font-bold text-[#5D6C7A]">
                        {className(m.classId, lang)} · {cs ? "zóna" : "zone"} {m.zone} · {time}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap break-words text-[13px] font-semibold leading-snug text-[#F3F6F8]">
                      {m.body}
                    </p>
                  </div>
                );
              })}
            </div>
            {!state.records.heroName && (
              <label className="field-label pt-2">
                {cs ? "Jméno hrdiny do chatu" : "Hero name for chat"}
                <input aria-label={cs ? "Jméno hrdiny do chatu" : "Hero name for chat"}
                  value={nameDraft} maxLength={40}
                  placeholder={className(state.classId, lang)}
                  onChange={(e) => setNameDraft(e.target.value)} />
              </label>
            )}
            <div className="flex items-center gap-2 pt-2">
              <input aria-label={cs ? "Zpráva do chatu" : "Chat message"}
                value={draft} maxLength={240}
                placeholder={cs ? "Napiš zprávu…" : "Write a message…"}
                className="min-h-[44px] min-w-0 flex-1 rounded-xl bg-[#0D1420] px-3 text-sm text-[#F3F6F8]"
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") void submit(); }} />
              <button type="button" disabled={cooldown || !draft.trim()}
                aria-label={cs ? "Odeslat zprávu" : "Send message"}
                className="ui-btn min-h-[44px] rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-4 text-[13px] font-black text-[#8FF0DC] disabled:opacity-40"
                onClick={() => void submit()}>
                {cs ? "Odeslat" : "Send"}
              </button>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-bold text-[#5D6C7A]">{draft.length}/240</span>
              {notice && <span role="status" className="text-[11px] font-bold text-[#F0A58F]">{notice}</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
