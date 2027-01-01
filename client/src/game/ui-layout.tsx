// UI/HUD editor vrstva (2.9.0): editovatelná vrstva nad hrou.
// Prvky z registru (ui-layout-defs.ts) jdou v Editor módu přesunout
// tažením, změnit jim velikost (úchyt v rohu nebo posuvník), popisek
// a popis, skrýt je a vrátit na výchozí. Všechno běží jako náhled
// (draft) – do savu se rozložení uloží až po DVOJÍM potvrzení.
// Zahození náhledu vrátí uložené rozložení beze změny.
import {
  createContext, useContext, useMemo, useState,
  type CSSProperties, type PointerEvent as RPointerEvent,
} from "react";
import type { Lang } from "./data";
import {
  UI_ELEMENTS, UI_ELEMENT_BY_ID, UI_GROUP_LABELS, isDefaultUiEntry,
  sanitizeUiLayout, uiChangedCount, uiEntry,
  type UiGroup, type UiLayout, type UiLayoutEntry,
} from "./ui-layout-defs";
import { PixelSprite } from "./sprites";
import { hashSeed } from "./data";

export interface UiLayoutContextValue {
  layout: UiLayout;
  lang: Lang;
  editMode: boolean;
  selectedId: string | null;
  /** id právě otevřeného panelu (pro PanelShell) */
  panelId: string | null;
}

export const UiLayoutContext = createContext<UiLayoutContextValue>({
  layout: {}, lang: "cs", editMode: false, selectedId: null, panelId: null,
});

export const useUiLayout = () => useContext(UiLayoutContext);

/** Styl prvku UI vrstvy: posun + měřítko + skrytí + zvýraznění
 * vybraného prvku v UI editoru. Výchozí prvek mimo editor nedostane
 * žádný transform, aby se nerozbilo pozicování potomků. */
export function uiStyle(
  layout: UiLayout, id: string, editMode = false, selectedId: string | null = null,
): CSSProperties | undefined {
  const entry = layout[id];
  const selected = editMode && selectedId === id;
  if (!entry && !selected) return undefined;
  const e = entry ?? { dx: 0, dy: 0, scale: 1 };
  const moved = e.dx !== 0 || e.dy !== 0 || e.scale !== 1;
  return {
    ...(moved
      ? {
          transform: `translate(${e.dx}px, ${e.dy}px) scale(${e.scale})`,
          transformOrigin: "center center",
          zIndex: 30,
        }
      : {}),
    ...(e.hidden
      ? editMode
        ? { opacity: 0.35 }
        : { visibility: "hidden" as const }
      : {}),
    ...(selected
      ? { outline: "2px solid #43DCC2", outlineOffset: 3, zIndex: 31 }
      : {}),
  };
}

/** Úchyt pro změnu velikosti vybraného prvku (pravý dolní roh). */
export function UiResizeHandle({ rect, lang, onPointerDown }: {
  rect: { left: number; top: number; width: number; height: number };
  lang: Lang;
  onPointerDown: (e: RPointerEvent) => void;
}) {
  return (
    <button type="button" data-editor-ui=""
      aria-label={lang === "cs"
        ? "Změnit velikost prvku tažením"
        : "Resize the element by dragging"}
      className="absolute z-[75] flex h-11 w-11 cursor-nwse-resize touch-none items-center justify-center rounded-full border-2 border-[#43DCC2] bg-[#0D1420] text-[15px] font-black text-[#8FF0DC] shadow-lg"
      style={{
        left: rect.left + rect.width - 22,
        top: rect.top + rect.height - 22,
      }}
      onPointerDown={onPointerDown}>
      ⤡
    </button>
  );
}

interface Props {
  lang: Lang;
  /** náhled rozložení (draft) – co je právě vidět ve hře */
  draft: UiLayout;
  /** uložené rozložení ze savu */
  saved: UiLayout;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onPatch: (id: string, patch: Partial<UiLayoutEntry>) => void;
  onResetElement: (id: string) => void;
  onResetAll: () => void;
  onImport: (layout: UiLayout) => void;
  /** zavolá se až po druhém potvrzení uložení */
  onCommit: () => void;
  onDiscard: () => void;
  onClose: () => void;
  /** otevře panel hry (pro prvky panel-*) */
  onOpenPanel: (panelId: string) => void;
}

export function UiEditorPanel(props: Props) {
  const { lang, draft, saved, selectedId } = props;
  const cs = lang === "cs";
  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2 | "discard">(0);
  const [showJson, setShowJson] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [notice, setNotice] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const def = selectedId ? UI_ELEMENT_BY_ID.get(selectedId) : undefined;
  const entry = selectedId ? uiEntry(draft, selectedId) : null;
  const changed = useMemo(() => uiChangedCount(draft), [draft]);
  const dirty = useMemo(
    () => JSON.stringify(sanitizeUiLayout(draft)) !==
      JSON.stringify(sanitizeUiLayout(saved)),
    [draft, saved],
  );
  const changedNames = useMemo(
    () => Object.entries(draft)
      .filter(([, e]) => !isDefaultUiEntry(e))
      .map(([id]) => {
        const d = UI_ELEMENT_BY_ID.get(id);
        return d ? (cs ? d.nameCs : d.nameEn) : id;
      }),
    [draft, cs],
  );

  const patch = (p: Partial<UiLayoutEntry>) => {
    if (selectedId) props.onPatch(selectedId, p);
  };

  const sliderRow = (
    label: string, value: number, min: number, max: number, step: number,
    apply: (n: number) => void, unit: string,
  ) => (
    <label className="flex items-center gap-2 text-[11px] font-black text-[#93A7BA]">
      <span className="w-[86px] shrink-0">{label}</span>
      <input aria-label={label} type="range" min={min} max={max} step={step}
        value={value} className="min-w-0 flex-1"
        onChange={(e) => apply(Number(e.target.value))} />
      <input aria-label={`${label} (${unit})`} type="number" min={min} max={max}
        step={step} value={value}
        className="w-[64px] shrink-0 rounded-lg bg-[#0D1420] px-1.5 py-1 text-right text-[12px] font-black text-[#F3F6F8]"
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) apply(Math.min(max, Math.max(min, n)));
        }} />
      <span className="w-[18px] shrink-0">{unit}</span>
    </label>
  );

  const textField = (
    label: string, value: string | undefined, placeholder: string,
    apply: (v: string) => void,
  ) => (
    <label className="field-label">{label}
      <input aria-label={label} value={value ?? ""} placeholder={placeholder}
        maxLength={label.includes(cs ? "popis" : "description") && !label.includes(cs ? "popisek" : "label") ? 300 : 60}
        onChange={(e) => apply(e.target.value)} />
    </label>
  );

  const exportJson = () => {
    setJsonText(JSON.stringify(sanitizeUiLayout(draft), null, 1));
    setShowJson(true);
  };
  const importJson = () => {
    try {
      const clean = sanitizeUiLayout(JSON.parse(jsonText) as unknown);
      props.onImport(clean);
      setNotice(cs
        ? "Import je v náhledu. Uložení pořád vyžaduje 2× potvrzení."
        : "Import is in the preview. Saving still needs double confirmation.");
      setShowJson(false);
    } catch {
      setNotice(cs ? "Neplatný JSON." : "Invalid JSON.");
    }
  };
  const download = () => {
    const blob = new Blob(
      [JSON.stringify(sanitizeUiLayout(draft), null, 1)],
      { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ozveny-ui-vrstva.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const groups: UiGroup[] = ["hud", "arena", "icons", "panels"];

  return (
    <div data-editor-ui="" role="dialog"
      aria-label={cs ? "UI/HUD editor vrstva" : "UI/HUD editor layer"}
      className="absolute inset-x-2 bottom-2 z-[74] mx-auto max-h-[72%] w-auto max-w-[620px] overflow-y-auto rounded-2xl border-2 border-[#43DCC2] bg-[#131E2B]/98 p-3 shadow-2xl pb-safe">
      <div className="flex items-center gap-2 pb-1">
        <PixelSprite kind="icon:editor" seed={hashSeed("ui-layer")} size={26} alt="" />
        <h3 className="min-w-0 flex-1 text-[15px] font-black">
          {cs ? "UI vrstva – velikost, popis a umístění" : "UI layer – size, text and placement"}
        </h3>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${dirty ? "bg-[#F2B84B] text-[#241A02]" : "bg-[#1A2939] text-[#93A7BA]"}`}>
          {dirty
            ? (cs ? "náhled – neuloženo" : "preview – unsaved")
            : (cs ? "uloženo" : "saved")}
        </span>
        <button type="button" aria-expanded={!collapsed}
          aria-label={collapsed
            ? (cs ? "Rozbalit UI editor" : "Expand the UI editor")
            : (cs ? "Sbalit UI editor, ať vidíš na hru" : "Collapse the UI editor to see the game")}
          className="ui-btn min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] text-[15px] font-black"
          onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "▴" : "▾"}
        </button>
        <button type="button"
          aria-label={cs ? "Zavřít UI editor" : "Close the UI editor"}
          className="ui-btn min-h-[44px] min-w-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] text-[15px] font-black"
          onClick={() => (dirty ? setConfirmStep("discard") : props.onClose())}>
          ✕
        </button>
      </div>
      {!collapsed && (<>
      <p className="pb-2 text-[12px] font-bold leading-snug text-[#B8C5D1]">
        {cs
          ? "Klikni na prvek ve hře (nebo ho vyber v seznamu), táhni ho myší/prstem, velikost měň úchytem ⤡ nebo posuvníkem. Šipky posouvají vybraný prvek, +/− mění velikost. Změny vidíš hned jako náhled; uložení vyžaduje 2× potvrzení."
          : "Click an element in the game (or pick it from the list), drag it with mouse/finger, resize with the ⤡ handle or the slider. Arrow keys move the selected element, +/− resize it. Changes preview instantly; saving requires double confirmation."}
      </p>

      <label className="field-label">
        {cs ? `Prvek (${UI_ELEMENTS.length} prvků, upraveno ${changed})`
          : `Element (${UI_ELEMENTS.length} elements, ${changed} changed)`}
        <select aria-label={cs ? "Vybrat prvek UI vrstvy" : "Pick a UI layer element"}
          value={selectedId ?? ""}
          onChange={(e) => props.onSelect(e.target.value || null)}>
          <option value="">{cs ? "— vyber prvek —" : "— pick an element —"}</option>
          {groups.map((group) => (
            <optgroup key={group} label={cs ? UI_GROUP_LABELS[group].cs : UI_GROUP_LABELS[group].en}>
              {UI_ELEMENTS.filter((e) => e.group === group).map((e) => (
                <option key={e.id} value={e.id}>
                  {(cs ? e.nameCs : e.nameEn)}
                  {draft[e.id] && !isDefaultUiEntry(draft[e.id]!) ? " •" : ""}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {def && entry && selectedId ? (
        <div className="flex flex-col gap-1.5 pt-2">
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-[13px] font-black text-[#8FF0DC]">
              {cs ? def.nameCs : def.nameEn}
            </span>
            {selectedId.startsWith("panel-") && (
              <button type="button"
                aria-label={cs ? "Otevřít tento panel" : "Open this panel"}
                className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[12px] font-black"
                onClick={() => props.onOpenPanel(selectedId.slice(6))}>
                {cs ? "Otevřít panel" : "Open panel"}
              </button>
            )}
            <button type="button"
              aria-label={cs ? "Resetovat prvek na výchozí" : "Reset element to default"}
              className="ui-btn min-h-[44px] rounded-xl border-2 border-[#F06B78] bg-[#3a1a24] px-3 text-[12px] font-black text-[#F2A7B5]"
              onClick={() => props.onResetElement(selectedId)}>
              {cs ? "Reset prvku" : "Reset element"}
            </button>
          </div>
          {sliderRow(cs ? "Posun X" : "Offset X", entry.dx, -400, 400, 1,
            (n) => patch({ dx: Math.round(n) }), "px")}
          {sliderRow(cs ? "Posun Y" : "Offset Y", entry.dy, -400, 400, 1,
            (n) => patch({ dy: Math.round(n) }), "px")}
          {sliderRow(cs ? "Velikost" : "Size", Math.round(entry.scale * 100), 50, 160, 1,
            (n) => patch({ scale: n / 100 }), "%")}
          <div className="grid grid-cols-2 gap-2">
            {textField(cs ? "Popisek (CS)" : "Label (CS)", entry.labelCs,
              def.defaultLabelCs ?? (cs ? "výchozí text hry" : "game default"),
              (v) => patch({ labelCs: v || undefined }))}
            {textField(cs ? "Popisek (EN)" : "Label (EN)", entry.labelEn,
              def.defaultLabelEn ?? (cs ? "výchozí text hry" : "game default"),
              (v) => patch({ labelEn: v || undefined }))}
            {textField(cs ? "Popis do tooltipu (CS)" : "Tooltip description (CS)", entry.descCs,
              cs ? "výchozí popis hry" : "game default",
              (v) => patch({ descCs: v || undefined }))}
            {textField(cs ? "Popis do tooltipu (EN)" : "Tooltip description (EN)", entry.descEn,
              cs ? "výchozí popis hry" : "game default",
              (v) => patch({ descEn: v || undefined }))}
          </div>
          {def.canHide ? (
            <label className="flex min-h-[44px] items-center gap-2 text-[12px] font-black text-[#B8C5D1]">
              <input type="checkbox" checked={Boolean(entry.hidden)}
                aria-label={cs ? "Skrýt prvek" : "Hide element"}
                className="h-5 w-5"
                onChange={(e) => patch({ hidden: e.target.checked || undefined })} />
              {cs ? "Skrýt prvek (v editoru zůstane vidět jako duch)"
                : "Hide element (stays visible as a ghost in the editor)"}
            </label>
          ) : (
            <p className="text-[11px] font-bold text-[#93A7BA]">
              {cs
                ? "Tento prvek nejde skrýt – bez něj by nešlo znovu otevřít editor."
                : "This element cannot be hidden – the editor could not be reopened without it."}
            </p>
          )}
        </div>
      ) : (
        <p className="py-3 text-center text-[12px] font-bold text-[#93A7BA]">
          {cs ? "Zatím není vybraný žádný prvek." : "No element selected yet."}
        </p>
      )}

      {showJson && (
        <div className="flex flex-col gap-2 pt-2">
          <textarea aria-label="JSON UI vrstvy" value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="min-h-[110px] rounded-lg bg-[#0D1420] p-2 font-mono text-[10px] text-[#B8C5D1]" />
          <div className="grid grid-cols-3 gap-2">
            <button type="button"
              aria-label={cs ? "Importovat JSON do náhledu" : "Import JSON into the preview"}
              className="ui-btn min-h-[44px] rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-2 text-[12px] font-black text-[#8FF0DC]"
              onClick={importJson}>
              {cs ? "Import do náhledu" : "Import to preview"}
            </button>
            <button type="button"
              aria-label={cs ? "Stáhnout JSON UI vrstvy" : "Download UI layer JSON"}
              className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-2 text-[12px] font-black"
              onClick={download}>
              JSON ↓
            </button>
            <button type="button"
              aria-label={cs ? "Zavřít JSON" : "Close JSON"}
              className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-2 text-[12px] font-black"
              onClick={() => setShowJson(false)}>
              {cs ? "Zavřít" : "Close"}
            </button>
          </div>
        </div>
      )}
      {notice && <p role="status" className="pt-1.5 text-[11px] font-bold text-[#43DCC2]">{notice}</p>}

      </>)}
      <div className="flex flex-wrap gap-2 pt-2">
        <button type="button" disabled={!dirty}
          aria-label={cs ? "Uložit rozložení UI vrstvy" : "Save the UI layer layout"}
          className="ui-btn min-h-[44px] flex-1 rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-3 text-[13px] font-black text-[#8FF0DC] disabled:opacity-40"
          onClick={() => setConfirmStep(1)}>
          {cs ? "Uložit rozložení…" : "Save layout…"}
        </button>
        <button type="button" disabled={!dirty}
          aria-label={cs ? "Zahodit náhled a vrátit uložené rozložení" : "Discard the preview and restore the saved layout"}
          className="ui-btn min-h-[44px] rounded-xl border-2 border-[#F06B78] bg-[#3a1a24] px-3 text-[12px] font-black text-[#F2A7B5] disabled:opacity-40"
          onClick={() => setConfirmStep("discard")}>
          {cs ? "Zahodit náhled" : "Discard preview"}
        </button>
        <button type="button"
          aria-label={cs ? "Resetovat celé rozložení na výchozí (náhled)" : "Reset the whole layout to default (preview)"}
          className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[12px] font-black"
          onClick={() => {
            props.onResetAll();
            setNotice(cs
              ? "Celé rozložení je v náhledu zpět na výchozím. Uložení vyžaduje 2× potvrzení."
              : "The whole layout preview is back to default. Saving requires double confirmation.");
          }}>
          {cs ? "Reset všeho" : "Reset all"}
        </button>
        <button type="button"
          aria-label={cs ? "Export a import JSON UI vrstvy" : "Export and import UI layer JSON"}
          className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[12px] font-black"
          onClick={exportJson}>
          {cs ? "Export / import" : "Export / import"}
        </button>
      </div>

      {confirmStep !== 0 && (
        <div className="absolute inset-0 z-[80] flex items-center justify-center rounded-2xl bg-black/75 p-3"
          role="alertdialog"
          aria-label={confirmStep === "discard"
            ? (cs ? "Zahodit náhled UI vrstvy" : "Discard UI layer preview")
            : (cs ? `Potvrzení uložení UI vrstvy ${confirmStep}/2`
              : `UI layer save confirmation ${confirmStep}/2`)}>
          <div className="w-full max-w-[440px] rounded-2xl border-2 border-[#F2B84B] bg-[#131E2B] p-3">
            {confirmStep === "discard" ? (
              <>
                <h4 className="text-[15px] font-black">
                  {cs ? "Zahodit neuložený náhled?" : "Discard the unsaved preview?"}
                </h4>
                <p className="py-2 text-[12px] font-bold leading-snug text-[#B8C5D1]">
                  {cs
                    ? "Vrátí se naposledy uložené rozložení UI vrstvy. Hra ani postup se nemění."
                    : "The last saved UI layer layout comes back. The game and progress do not change."}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button"
                    aria-label={cs ? "Zpět do UI editoru" : "Back to the UI editor"}
                    className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[12px] font-black"
                    onClick={() => setConfirmStep(0)}>
                    {cs ? "Zpět" : "Back"}
                  </button>
                  <button type="button"
                    aria-label={cs ? "Potvrdit zahození náhledu" : "Confirm discarding the preview"}
                    className="ui-btn min-h-[44px] rounded-xl border-2 border-[#F06B78] bg-[#3a1a24] px-3 text-[12px] font-black text-[#F2A7B5]"
                    onClick={() => { setConfirmStep(0); props.onDiscard(); }}>
                    {cs ? "Zahodit náhled" : "Discard preview"}
                  </button>
                </div>
              </>
            ) : confirmStep === 1 ? (
              <>
                <h4 className="text-[15px] font-black">
                  {cs ? "Uložit rozložení UI vrstvy? (1/2)" : "Save the UI layer layout? (1/2)"}
                </h4>
                <p className="py-2 text-[12px] font-bold leading-snug text-[#B8C5D1]">
                  {changed === 0
                    ? (cs
                      ? "Rozložení se vrátí na výchozí (žádný upravený prvek)."
                      : "The layout returns to default (no changed elements).")
                    : (cs
                      ? `Upravených prvků: ${changed} – ${changedNames.slice(0, 8).join(", ")}${changedNames.length > 8 ? "…" : ""}.`
                      : `Changed elements: ${changed} – ${changedNames.slice(0, 8).join(", ")}${changedNames.length > 8 ? "…" : ""}.`)}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button"
                    aria-label={cs ? "Zrušit ukládání UI vrstvy" : "Cancel saving the UI layer"}
                    className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[12px] font-black"
                    onClick={() => setConfirmStep(0)}>
                    {cs ? "Zrušit" : "Cancel"}
                  </button>
                  <button type="button"
                    aria-label={cs ? "První potvrzení uložení UI vrstvy" : "First confirmation of saving the UI layer"}
                    className="ui-btn min-h-[44px] rounded-xl border-2 border-[#F2B84B] bg-[#2B1E0E] px-3 text-[12px] font-black text-[#F6D488]"
                    onClick={() => setConfirmStep(2)}>
                    {cs ? "Potvrdit 1/2" : "Confirm 1/2"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h4 className="text-[15px] font-black">
                  {cs ? "Opravdu uložit? (2/2)" : "Really save? (2/2)"}
                </h4>
                <p className="py-2 text-[12px] font-bold leading-snug text-[#B8C5D1]">
                  {cs
                    ? "Rozložení se zapíše do savu a bude platit při každém spuštění hry, dokud ho znovu neupravíš nebo neresetuješ. Herní postup se nemění."
                    : "The layout is written into the save and applies on every game start until you edit or reset it again. Game progress does not change."}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button"
                    aria-label={cs ? "Zpět na první potvrzení" : "Back to the first confirmation"}
                    className="ui-btn min-h-[44px] rounded-xl border-2 border-[#3B536A] bg-[#0D1420] px-3 text-[12px] font-black"
                    onClick={() => setConfirmStep(1)}>
                    {cs ? "Zpět" : "Back"}
                  </button>
                  <button type="button"
                    aria-label={cs ? "Druhé potvrzení – uložit UI vrstvu" : "Second confirmation – save the UI layer"}
                    className="ui-btn min-h-[44px] rounded-xl border-2 border-[#43DCC2] bg-[#173A3A] px-3 text-[12px] font-black text-[#8FF0DC]"
                    onClick={() => { setConfirmStep(0); props.onCommit(); }}>
                    {cs ? "Potvrdit uložení 2/2" : "Confirm save 2/2"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
