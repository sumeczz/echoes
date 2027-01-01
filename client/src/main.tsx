import { spaceQueryClient } from "@hatch/space-sdk/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { api } from "./api";
import { isStandalone, localBackend, type SaveBackend } from "./game/backend";
import "./theme.css";

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

// V Muse prostoru se postup ukládá na server (+ lokální záloha).
// V samostatné verzi pro itch.io (index.html nastaví __OZVENY_STANDALONE__)
// se žádný server nevolá a hra běží čistě z localStorage.
const serverBackend: SaveBackend = {
  standalone: false,
  load: async () => (await api.loadState({})).stateJson,
  save: async (stateJson) => { await api.saveState({ stateJson }); },
  reset: async () => { await api.resetState({}); },
  heartbeat: async (args) => (await api.heartbeat(args)).online,
  submitRecord: async (records) => { await api.submitRecord(records); },
  webStats: async () => api.webStats({}),
  chatList: async (afterId) => api.chatList({ afterId }),
  chatSend: async (args) => api.chatSend(args),
};
const backend = isStandalone() ? localBackend : serverBackend;

// If you edit this file: keep `<QueryClientProvider client={spaceQueryClient}>`
// wrapping the app (every space shares the SDK's QueryClient), and keep
// BOTH the `hatch-space-root` class AND the `data-hatch-space-root`
// attribute on the outer div. The SDK styles select on
// `.hatch-space-root[data-hatch-space-root]` to apply mobile safe-area
// insets (notches, gesture bars, etc.), correct viewport sizing, and the
// hosting header/chrome offsets — dropping either breaks layout silently.
createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={spaceQueryClient}>
      <div className="hatch-space-root" data-generated-space-root>
        <App backend={backend} />
      </div>
    </QueryClientProvider>
  </StrictMode>,
);
