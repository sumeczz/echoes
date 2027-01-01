// Ukládací backend hry.
// - V Muse prostoru: serverové akce (postup přežije i změnu zařízení)
//   + lokální záloha v localStorage. Server navíc drží přítomnost hráčů
//   (ukazatel online) a rekordy pro web hry (1.0.0).
// - V samostatné verzi (itch.io): žádný server, jen localStorage prohlížeče;
//   online ukazatel a žebříčky nejsou dostupné a web to poctivě říká.
// Samostatný režim zapíná index.html balíčku přes window.__OZVENY_STANDALONE__.

import type { PlayerRecords } from "./logic";

export interface WebStats {
  online: number;
  onlinePlayers: { heroName: string; classId: string; zone: number; towerBest: number }[];
  totalHeroes: number;
  totals: {
    kills: number; bossKills: number; prestiges: number;
    playSec: number; towerBest: number; expeditionsDone: number;
  };
  leaderboards: {
    metric: string;
    entries: {
      heroName: string; classId: string; difficulty: string;
      value: number; towerBest: number; highestZone: number;
      bestLevel: number; prestiges: number; updatedAt: string;
    }[];
  }[];
  serverTime: string;
}

export interface ChatMessage {
  /** jednosměrný otisk odesílatele, nikdy skutečný klíč hráče */
  id: number; senderId: string; heroName: string;
  classId: string; zone: number; body: string; createdAt: string;
}

export interface ChatList {
  messages: ChatMessage[]; online: number; serverTime: string;
}

export interface ChatSendResult {
  ok: boolean;
  reason: "ok" | "too_fast" | "duplicate" | "empty";
  message: ChatMessage | null;
}

export interface SaveBackend {
  /** true = statická verze bez serveru (itch.io). */
  standalone: boolean;
  /** Načte serverový save (JSON), nebo null. V standalone režimu vždy null. */
  load: () => Promise<string | null>;
  /** Uloží save na server. V standalone režimu no-op (localStorage řeší App). */
  save: (stateJson: string) => Promise<void>;
  /** Smaže serverový save. V standalone režimu no-op. */
  reset: () => Promise<void>;
  /** Heartbeat přítomnosti; vrací počet online hráčů, nebo null bez serveru. */
  heartbeat: (args: {
    sessionId: string; heroName: string; classId: string;
    zone: number; towerBest: number;
  }) => Promise<number | null>;
  /** Odešle rekordy hráče na web. V standalone režimu no-op. */
  submitRecord: (records: PlayerRecords) => Promise<void>;
  /** Živé statistiky webu; null bez serveru. */
  webStats: () => Promise<WebStats | null>;
  /** Poslední zprávy online chatu; null bez serveru (standalone). */
  chatList: (afterId: number) => Promise<ChatList | null>;
  /** Odešle zprávu do online chatu; null bez serveru. */
  chatSend: (args: {
    playerId: string; heroName: string; classId: string;
    zone: number; body: string;
  }) => Promise<ChatSendResult | null>;
}

export function isStandalone(): boolean {
  return (
    typeof window !== "undefined" &&
    (window as unknown as { __OZVENY_STANDALONE__?: boolean }).__OZVENY_STANDALONE__ === true
  );
}

export const localBackend: SaveBackend = {
  standalone: true,
  load: async () => null,
  save: async () => {},
  reset: async () => {},
  heartbeat: async () => null,
  submitRecord: async () => {},
  webStats: async () => null,
  chatList: async () => null,
  chatSend: async () => null,
};
