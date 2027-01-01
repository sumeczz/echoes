// Generátor základní postavy (0.8.0): tělo, tón pleti, účes, barva
// vlasů, obličej a akcent oděvu. Používá se na začátku hry i v nastavení;
// náhled je pouze základní postava bez equipu (ten se kreslí vrstvami).
import type { Lang } from "./data";
import {
  ACCENT_COLORS, BODY_NAMES, FACE_NAMES, HAIR_COLORS, HAIR_NAMES, SKIN_TONES,
  type Appearance,
} from "./hero-defs";
import { HeroSprite } from "./hero-sprite";
import { ActionButton, TipWrap } from "./action-ui";
import { actionUiConfig } from "./action-defs";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[74px] shrink-0 text-[11px] font-black text-[#93A7BA]">{label}</span>
      <div className="flex flex-wrap gap-1">{children}</div>
    </div>
  );
}

function Swatch({ color, active, label, onClick }: {
  color: string; active: boolean; label: string; onClick: () => void;
}) {
  const lang = actionUiConfig().lang;
  return (
    <TipWrap lang={lang} className="inline-flex" tip={{
      title: label,
      statusLine: active ? (lang === "cs" ? "Vybraná volba" : "Selected option") : undefined,
      statusTone: "ok",
    }}>
      <button type="button" aria-label={label} aria-pressed={active} onClick={onClick}
        className="ui-btn flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-1.5">
        <span aria-hidden="true" className="relative block h-8 w-8 rounded-lg border-2"
          style={{
            background: color,
            borderColor: active ? "#43DCC2" : "#3B536A",
            boxShadow: active ? "inset 0 0 0 1px #43DCC2" : undefined,
          }}>{active && <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#43DCC2] text-[10px] font-black text-[#08131B]">✓</span>}</span>
      </button>
    </TipWrap>
  );
}

function Choice({ text, active, onClick }: { text: string; active: boolean; onClick: () => void }) {
  const lang = actionUiConfig().lang;
  return (
    <TipWrap lang={lang} className="inline-flex" tip={{
      title: text,
      statusLine: active ? (lang === "cs" ? "Vybraná volba" : "Selected option") : undefined,
      statusTone: "ok",
    }}>
    <button type="button" aria-label={text} aria-pressed={active} onClick={onClick}
      className={`ui-btn min-h-[44px] rounded-lg border-2 px-2 text-[11px] font-black ${active ? "ui-selected" : ""}`}
      style={{
        borderColor: active ? "#43DCC2" : "#3B536A",
        background: active ? "#173A3A" : "#131E2B",
        color: "#F3F6F8",
      }}>
      {active ? "✓ " : ""}{text}
    </button>
    </TipWrap>
  );
}

export function CharacterGenerator({ appearance, lang, onChange }: {
  appearance: Appearance;
  lang: Lang;
  onChange: (ap: Appearance) => void;
}) {
  const cs = lang === "cs";
  const set = (patch: Partial<Appearance>) => onChange({ ...appearance, ...patch });
  const randomize = () => onChange({
    body: Math.floor(Math.random() * 3),
    skin: Math.floor(Math.random() * SKIN_TONES.length),
    hairStyle: Math.floor(Math.random() * HAIR_NAMES.cs.length),
    hairColor: Math.floor(Math.random() * HAIR_COLORS.length),
    face: Math.floor(Math.random() * FACE_NAMES.cs.length),
    accent: Math.floor(Math.random() * ACCENT_COLORS.length),
  });
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-end justify-center rounded-[50%] border border-[#26384A] px-8 pb-1 pt-3" style={{ background: "radial-gradient(ellipse at 50% 78%, rgba(67,220,194,0.16), rgba(19,30,43,0.9) 62%, rgba(13,20,32,0.4) 100%)" }}>
        <HeroSprite look={{ appearance, equipped: {}, classId: "knight" }} size={132}
          alt={cs ? "Základní postava bez equipu" : "Base character without gear"} />
      </div>
      <div className="flex w-full max-w-[420px] flex-col gap-1.5">
        <Row label={cs ? "Tělo" : "Body"}>
          {BODY_NAMES[lang].map((name, i) => (
            <Choice key={name} text={name} active={appearance.body === i}
              onClick={() => set({ body: i })} />
          ))}
        </Row>
        <Row label={cs ? "Pleť" : "Skin"}>
          {SKIN_TONES.map((c, i) => (
            <Swatch key={c} color={c} active={appearance.skin === i}
              label={(cs ? "Tón pleti " : "Skin tone ") + (i + 1)}
              onClick={() => set({ skin: i })} />
          ))}
        </Row>
        <Row label={cs ? "Vlasy" : "Hair"}>
          {HAIR_NAMES[lang].map((name, i) => (
            <Choice key={name} text={name} active={appearance.hairStyle === i}
              onClick={() => set({ hairStyle: i })} />
          ))}
        </Row>
        <Row label={cs ? "Barva vlasů" : "Hair color"}>
          {HAIR_COLORS.map((c, i) => (
            <Swatch key={c} color={c} active={appearance.hairColor === i}
              label={(cs ? "Barva vlasů " : "Hair color ") + (i + 1)}
              onClick={() => set({ hairColor: i })} />
          ))}
        </Row>
        <Row label={cs ? "Obličej" : "Face"}>
          {FACE_NAMES[lang].map((name, i) => (
            <Choice key={name} text={name} active={appearance.face === i}
              onClick={() => set({ face: i })} />
          ))}
        </Row>
        <Row label={cs ? "Oděv" : "Outfit"}>
          {ACCENT_COLORS.map((c, i) => (
            <Swatch key={c} color={c} active={appearance.accent === i}
              label={(cs ? "Akcent oděvu " : "Outfit accent ") + (i + 1)}
              onClick={() => set({ accent: i })} />
          ))}
        </Row>
      </div>
      <ActionButton action="randomize" tone="neutral" lang={lang}
        label={cs ? "Náhodný vzhled" : "Random look"} onClick={randomize} />
    </div>
  );
}
