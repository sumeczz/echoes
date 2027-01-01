// Dílna schopností, kovárna a crafting (1.6.0): tři odlišné
// obrazovky. Dílna skládá vlastní schopnost z 25 jader a komponent
// s živým náhledem, kovárna vylepšuje existující předměty s rizikem
// a ochranou, crafting vyrábí nové předměty z receptů a surovin.
import { useMemo, useState } from "react";
import {
  RARITIES, SLOT_LABELS, SLOTS, fmt, hashSeed,
  type CatalogItem, type Lang, type Slot,
} from "./data";
import { shortLine } from "./text-rules";
import {
  abilityUpgradeCost, craftItem, createForgedAbility,
  dismantleForgedAbility, forgedCatalogItem, forgedOf,
  itemDisplayName, itemSpriteKind, reworkForgedAbility, slotAbilities,
  type GameState, type Item,
} from "./logic";
import {
  ABILITY_CORES, CORE_BY_ID, CORE_FAMILIES, CRAFT_QUALITIES,
  DEFAULT_RECIPE, ELEMENT_MODS, MATERIALS, RIDER_MODS, RISK_MODS,
  SHAPE_MODS, TRIGGER_MODS, WORKSHOP_TEXT, combinationCount,
  componentUnlocked, craftCost, dismantleRefund, forgeChance,
  forgeDustCost, forgeFailDrops, forgeMaterialCost,
  forgeProtectionCost, materialBand, modById, unlockText,
  validateForged,
  type CraftQuality, type ForgedRecipe, type ModDef,
} from "./workshop-defs";
import { PixelSprite } from "./sprites";
import { ActionButton, RequirementChip, TipWrap } from "./action-ui";
import { AbilityStatsView } from "./ability-stats";
import { DropZone, InfoButton, usePointerDrag } from "./detail-format";
import { sfxOf, type PanelProps } from "./panels";

const cs = (lang: Lang) => lang === "cs";
const nm = (lang: Lang, a: string, b: string) => cs(lang) ? a : b;

function MaterialBar({ s, lang, essence = true }: {
  s: GameState; lang: Lang; essence?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {essence && (
        <RequirementChip lang={lang} compact req={{
          kind: "essence", amount: s.workshop.essence,
          owned: s.workshop.essence,
        }} />
      )}
      {MATERIALS.map((m, i) => (
        <RequirementChip key={m.id} lang={lang} compact req={{
          kind: "material", amount: s.workshop.materials[i] ?? 0,
          owned: s.workshop.materials[i] ?? 0,
          icon: m.iconKind, label: nm(lang, m.nameCs, m.nameEn),
        }} />
      ))}
      <RequirementChip lang={lang} compact req={{
        kind: "gold", amount: Math.floor(s.gold), owned: Math.floor(s.gold),
      }} />
      <RequirementChip lang={lang} compact req={{
        kind: "dust", amount: s.dust, owned: s.dust,
      }} />
      <RequirementChip lang={lang} compact req={{
        kind: "crystals", amount: s.crystals, owned: s.crystals,
      }} />
    </div>
  );
}

function SectionTitle({ children, info, lang }: {
  children: string; info?: string; lang?: Lang;
}) {
  return (
    <h3 className="flex items-center gap-1 pb-1 pt-2 text-[11px] font-black uppercase tracking-wide text-[#93A7BA]">
      {children}
      {info && lang && (
        <InfoButton lang={lang} title={children} body={info} />
      )}
    </h3>
  );
}

// ---------------------------------------------------------------------------
// Dílna schopností
// ---------------------------------------------------------------------------

export function WorkshopPanel({ s, lang, update, toast }: PanelProps) {
  const [recipe, setRecipe] = useState<ForgedRecipe>({ ...DEFAULT_RECIPE });
  const [reworkId, setReworkId] = useState<string | null>(null);
  const [confirmDismantle, setConfirmDismantle] = useState<string | null>(null);
  const progress = {
    level: s.level, highestZone: s.highestZone, prestiges: s.prestiges,
  };
  const forged = useMemo(() => forgedOf(s, recipe), [s, recipe]);
  const core = CORE_BY_ID.get(recipe.coreId) ?? ABILITY_CORES[0]!;
  const warnings = validateForged(forged);
  const lockedParts: string[] = [];
  if (!componentUnlocked(core.unlockZone, core.unlockPrestiges, progress)) {
    lockedParts.push(nm(lang, core.nameCs, core.nameEn));
  }
  for (const m of [
    modById("element", recipe.elementId), modById("shape", recipe.shapeId),
    modById("trigger", recipe.triggerId), modById("rider", recipe.riderId),
    modById("risk", recipe.riskId),
  ]) {
    if (!componentUnlocked(m.unlockZone, m.unlockPrestiges, progress)) {
      lockedParts.push(nm(lang, m.nameCs, m.nameEn));
    }
  }
  const previewItem: CatalogItem = {
    id: "forged-preview",
    nameCs: forged.nameCs, nameEn: forged.nameEn,
    descCs: forged.descCs, descEn: forged.descEn,
    value: forged.mult, value2: forged.cooldown,
    kind: forged.iconKind, seed: forged.seed,
    ability: { ...forged.params },
  };
  const reworkStored = reworkId
    ? s.workshop.abilities.find((a) => a.id === reworkId) : undefined;
  const reworkBefore = reworkStored ? forgedOf(s, reworkStored.recipe) : null;
  const essenceCost = reworkBefore
    ? Math.max(2, forged.essenceCost - Math.floor(reworkBefore.essenceCost * 0.6))
    : forged.essenceCost;
  const goldCost = reworkBefore
    ? Math.round(forged.goldCost * 0.5) : forged.goldCost;
  const canCreate = lockedParts.length === 0 && warnings.length === 0
    && s.workshop.essence >= essenceCost && s.gold >= goldCost;

  const modSelector = (
    titleCs: string, titleEn: string, mods: ModDef[],
    value: string, set: (id: string) => void,
  ) => (
    <div>
      <SectionTitle>{nm(lang, titleCs, titleEn)}</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {mods.map((m) => {
          const unlocked = componentUnlocked(
            m.unlockZone, m.unlockPrestiges, progress);
          const selected = value === m.id;
          const name = nm(lang, m.nameCs, m.nameEn);
          return (
            <TipWrap key={m.kind + m.id} lang={lang} className="inline-flex" tip={{
              title: name,
              body: nm(lang, m.descCs, m.descEn),
              statusLine: unlocked
                ? (m.essenceCost > 0
                  ? `${cs(lang) ? "Cena" : "Cost"}: ${m.essenceCost} ${cs(lang) ? "esence" : "essence"}`
                  : undefined)
                : unlockText(m.unlockZone, m.unlockPrestiges, lang),
              statusTone: unlocked ? "info" : "bad",
            }}>
              <button type="button" aria-pressed={selected}
                aria-label={`${name}${unlocked ? "" : " 🔒"}`}
                onClick={() => set(m.id)}
                className={`ui-btn flex min-h-[44px] items-center gap-1 rounded-xl border-2 px-2 py-1 text-[11px] font-black leading-tight ${
                  selected
                    ? "ui-selected border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]"
                    : "border-[#26384A] bg-[#131E2B] text-[#F3F6F8]"
                } ${unlocked ? "" : "opacity-55"}`}>
                <PixelSprite kind={`core:${core.id}:${m.kind === "element" ? m.id : recipe.elementId}`}
                  seed={hashSeed(m.kind + m.id)} size={22} alt="" />
                <span>{name}{unlocked ? "" : " 🔒"}</span>
                {m.essenceCost > 0 && (
                  <span className="text-[#A98AF4]">{m.essenceCost}</span>
                )}
              </button>
            </TipWrap>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-1 pb-2">
      <p className="text-[12px] leading-snug text-[#B8C5D1]">
        {cs(lang) ? WORKSHOP_TEXT.workshopCs : WORKSHOP_TEXT.workshopEn}
      </p>
      <p className="text-center text-[11px] font-black text-[#43DCC2]">
        {cs(lang)
          ? `${fmt(combinationCount())} kombinací · 25 jader · esence z elit (+2) a bossů (+6)`
          : `${fmt(combinationCount())} combinations · 25 cores · essence from elites (+2) and bosses (+6)`}
      </p>
      <MaterialBar s={s} lang={lang} />

      <SectionTitle>{cs(lang) ? "1 · Jádro schopnosti (25 typů)" : "1 · Ability core (25 types)"}</SectionTitle>
      {CORE_FAMILIES.map((family) => (
        <div key={family.id}>
          <div className="pb-0.5 text-[10px] font-black text-[#43DCC2]">
            {nm(lang, family.cs, family.en)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ABILITY_CORES.filter((c) => c.family === family.id).map((c) => {
              const unlocked = componentUnlocked(
                c.unlockZone, c.unlockPrestiges, progress);
              const selected = recipe.coreId === c.id;
              const name = nm(lang, c.nameCs, c.nameEn);
              return (
                <TipWrap key={c.id} lang={lang} className="inline-flex" tip={{
                  title: `${name} · ×${c.mult} · CD ${c.cooldown} s`,
                  body: `${nm(lang, c.descCs, c.descEn)} ${nm(lang, c.logicCs, c.logicEn)} ${cs(lang) ? "Účel" : "Purpose"}: ${nm(lang, c.purposeCs, c.purposeEn)}`,
                  statusLine: unlocked
                    ? `${cs(lang) ? "Cena" : "Cost"}: ${c.essenceCost} ${cs(lang) ? "esence" : "essence"} · VFX fx-core-${c.id}`
                    : unlockText(c.unlockZone, c.unlockPrestiges, lang),
                  statusTone: unlocked ? "info" : "bad",
                }}>
                  <button type="button" aria-pressed={selected}
                    aria-label={`${name}${unlocked ? "" : " 🔒"}`}
                    onClick={() => setRecipe({ ...recipe, coreId: c.id })}
                    className={`ui-btn flex min-h-[48px] w-[31%] min-w-[92px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-1 py-1 text-[11px] font-black leading-tight ${
                      selected
                        ? "ui-selected border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]"
                        : "border-[#26384A] bg-[#131E2B] text-[#F3F6F8]"
                    } ${unlocked ? "" : "opacity-55"}`}>
                    <PixelSprite kind={`core:${c.id}:${recipe.elementId}`}
                      seed={hashSeed("core-" + c.id)} size={30} alt="" />
                    <span>{name}{unlocked ? "" : " 🔒"}</span>
                    <span className="text-[9px] font-bold text-[#93A7BA]">
                      ×{c.mult} · {c.cooldown} s · {c.essenceCost}✦
                    </span>
                  </button>
                </TipWrap>
              );
            })}
          </div>
        </div>
      ))}

      <div className="mt-2 rounded-xl border border-[#26384A] bg-[#0D1420] px-2.5 py-2">
        <div className="flex items-center gap-2">
          <PixelSprite kind={`core:${core.id}:${recipe.elementId}`}
            seed={hashSeed("core-" + core.id)} size={40} alt="" />
          <div className="min-w-0">
            <b className="text-[13px]">{nm(lang, core.nameCs, core.nameEn)}</b>
            <div className="text-[11px] font-bold text-[#93A7BA]">
              {nm(lang, core.targetCs, core.targetEn)} · ×{core.mult} · CD {core.cooldown} s
              {" · "}{unlockText(core.unlockZone, core.unlockPrestiges, lang)}
            </div>
          </div>
        </div>
        <p className="pt-1 text-[12px] leading-snug">
          {shortLine(nm(lang, core.descCs, core.descEn))}
        </p>

      </div>

      {modSelector("2 · Element", "2 · Element", ELEMENT_MODS, recipe.elementId,
        (id) => setRecipe({ ...recipe, elementId: id }))}
      {modSelector("3 · Tvar / cíl", "3 · Shape / target", SHAPE_MODS, recipe.shapeId,
        (id) => setRecipe({ ...recipe, shapeId: id }))}
      {modSelector("4 · Spouštěč", "4 · Trigger", TRIGGER_MODS, recipe.triggerId,
        (id) => setRecipe({ ...recipe, triggerId: id }))}
      {modSelector("5 · Vedlejší efekt", "5 · Rider effect", RIDER_MODS, recipe.riderId,
        (id) => setRecipe({ ...recipe, riderId: id }))}
      {modSelector("6 · Cena / riziko", "6 · Price / risk", RISK_MODS, recipe.riskId,
        (id) => setRecipe({ ...recipe, riskId: id }))}

      <SectionTitle>{cs(lang) ? "7 · Posílení" : "7 · Empower"}</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {[0, 1, 2, 3].map((n) => (
          <button key={n} type="button" aria-pressed={recipe.empower === n}
            aria-label={`${cs(lang) ? "Posílení" : "Empower"} ${n}`}
            onClick={() => setRecipe({ ...recipe, empower: n })}
            className={`ui-btn min-h-[44px] flex-1 rounded-xl border-2 px-2 text-[12px] font-black ${
              recipe.empower === n
                ? "ui-selected border-[#F2B84B] bg-[#241A02] text-[#F6D488]"
                : "border-[#26384A] bg-[#131E2B]"
            }`}>
            {n === 0 ? (cs(lang) ? "Bez posílení" : "None") : `+${n * 12} %`}
            {n > 0 && <span className="block text-[9px] text-[#A98AF4]">
              {n * n * 6 + n * 4} {cs(lang) ? "esence" : "essence"}
            </span>}
          </button>
        ))}
      </div>

      <SectionTitle>{cs(lang) ? "Náhled kombinace" : "Combination preview"}</SectionTitle>
      <div className="rounded-xl border-2 border-[#43DCC2] bg-[#0D1420] px-2.5 py-2">
        <AbilityStatsView s={s} lang={lang} item={previewItem} level={0} header />
        {forged.carryFrac > 0 && (
          <p className="pt-1 text-[11.5px] font-bold text-[#93A7BA]">
            {cs(lang) ? "Přenos poškození na dalšího nepřítele" : "Damage carry to the next enemy"}
            {`: ${Math.round(forged.carryFrac * 100)} %`}
          </p>
        )}
        {warnings.map((w) => (
          <p key={w.cs} className="pt-1 text-[12px] font-bold text-[#F0A58F]">
            ⚠ {nm(lang, w.cs, w.en)}
          </p>
        ))}
        {lockedParts.length > 0 && (
          <p className="pt-1 text-[12px] font-bold text-[#F0A58F]">
            🔒 {cs(lang) ? "Zamčené komponenty" : "Locked components"}: {lockedParts.join(", ")}
          </p>
        )}
        <div className="pt-2">
          <ActionButton action="workshop-create" lang={lang} full
            label={reworkId
              ? (cs(lang) ? "Přepracovat schopnost" : "Rework ability")
              : (cs(lang) ? "Vytvořit schopnost" : "Create ability")}
            reqs={[
              { kind: "essence", amount: essenceCost, owned: s.workshop.essence },
              { kind: "gold", amount: goldCost, owned: Math.floor(s.gold) },
            ]}
            status={lockedParts.length ? "locked" : undefined}
            statusLine={lockedParts.length
              ? (cs(lang) ? "Nejdřív odemkni zvolené komponenty postupem." : "Unlock the chosen components through progress first.")
              : undefined}
            tooltipTitle={nm(lang, forged.nameCs, forged.nameEn)}
            tooltipBody={nm(lang, forged.descCs, forged.descEn)}
            disabled={!canCreate}
            onClick={() => update((st) => {
              if (reworkId) {
                if (!reworkForgedAbility(st, reworkId, recipe)) {
                  toast(cs(lang) ? "Nedostatek esence nebo zlata." : "Not enough essence or gold.");
                  sfxOf(s, "sfx-ui-error");
                  return;
                }
                toast(cs(lang) ? "Schopnost přepracována ✓" : "Ability reworked ✓");
              } else {
                const id = createForgedAbility(st, recipe);
                if (!id) {
                  toast(cs(lang) ? "Nedostatek esence nebo zlata." : "Not enough essence or gold.");
                  sfxOf(s, "sfx-ui-error");
                  return;
                }
                toast((cs(lang) ? "Vytvořeno: " : "Created: ")
                  + nm(lang, forged.nameCs, forged.nameEn));
              }
              sfxOf(s, "sfx-ui-upgrade", 1.15);
              setReworkId(null);
            })} />
          {reworkId && (
            <div className="pt-1.5">
              <ActionButton action="cancel" lang={lang} full
                label={cs(lang) ? "Zrušit přepracování" : "Cancel rework"}
                onClick={() => setReworkId(null)} />
            </div>
          )}
        </div>
      </div>

      <SectionTitle>{cs(lang) ? "Sloty schopností 1–4" : "Ability slots 1–4"}</SectionTitle>
      <div className="grid grid-cols-4 gap-1.5">
        {slotAbilities(s).map((ab, i) => (
          <div key={i} className="flex flex-col items-center gap-0.5 rounded-xl border border-[#26384A] bg-[#131E2B] px-1 py-1.5 text-center">
            <PixelSprite kind={ab.kind} seed={ab.seed} size={34} alt="" />
            <span className="text-[10px] font-black leading-tight">
              {i + 1}. {nm(lang, ab.nameCs, ab.nameEn)}
            </span>
            <span className="text-[9px] font-bold text-[#93A7BA]">
              {s.workshop.equipped[i]
                ? (cs(lang) ? "vlastní" : "custom")
                : (cs(lang) ? "třídní" : "class")}
              {" · +"}{s.abilityLevels[ab.id] ?? 0}
            </span>
          </div>
        ))}
      </div>

      <SectionTitle>
        {cs(lang)
          ? `Moje schopnosti (${s.workshop.abilities.length})`
          : `My abilities (${s.workshop.abilities.length})`}
      </SectionTitle>
      {s.workshop.abilities.length === 0 ? (
        <p className="rounded-xl bg-[#131E2B] px-2.5 py-2 text-[12px] text-[#93A7BA]">
          {cs(lang)
            ? "Zatím žádná vlastní schopnost. Esenci získáš z elit (+2) a bossů (+6) při aktivním hraní."
            : "No custom ability yet. Essence comes from elites (+2) and bosses (+6) during active play."}
        </p>
      ) : s.workshop.abilities.map((stored) => {
        const item = forgedCatalogItem(s, stored.id);
        if (!item) return null;
        const f = forgedOf(s, stored.recipe);
        const lvl = s.abilityLevels[stored.id] ?? 0;
        const cost = abilityUpgradeCost(s, lvl);
        const equippedSlot = s.workshop.equipped.indexOf(stored.id);
        const name = nm(lang, item.nameCs, item.nameEn);
        return (
          <div key={stored.id} className="mb-1.5 rounded-xl border border-[#26384A] bg-[#0D1420] px-2.5 py-2">
            <div className="flex items-center gap-2">
              <PixelSprite kind={item.kind} seed={item.seed} size={42} alt="" />
              <div className="min-w-0 flex-1">
                <b className="text-[13px] leading-tight">{name} +{lvl}</b>
                <div className="text-[11px] font-bold text-[#93A7BA]">
                  ×{f.mult} · CD {f.cooldown} s
                  {equippedSlot >= 0 && ` · ${cs(lang) ? "slot" : "slot"} ${equippedSlot + 1}`}
                </div>
              </div>
            </div>
            <AbilityStatsView s={s} lang={lang} item={item} compact />
            <div className="flex flex-wrap gap-1.5 pt-2">
              {[0, 1, 2, 3].map((slot) => (
                <ActionButton key={slot} action="workshop-equip" lang={lang}
                  label={`${cs(lang) ? "Slot" : "Slot"} ${slot + 1}`}
                  status={equippedSlot === slot ? "active" : undefined}
                  pressed={equippedSlot === slot}
                  tooltipTitle={`${name} → ${cs(lang) ? "slot" : "slot"} ${slot + 1}`}
                  tooltipBody={cs(lang)
                    ? "Nasadí vlastní schopnost místo třídní. Slot se odemyká jako dosud."
                    : "Equips the custom ability instead of the class one. Slot unlocking is unchanged."}
                  onClick={() => update((st) => {
                    st.workshop.equipped = st.workshop.equipped.map(
                      (x) => x === stored.id ? null : x);
                    st.workshop.equipped[slot] = stored.id;
                    toast(`${name} → ${cs(lang) ? "slot" : "slot"} ${slot + 1}`);
                    sfxOf(s, "sfx-ui-equip");
                  })} />
              ))}
              {equippedSlot >= 0 && (
                <ActionButton action="unequip" lang={lang}
                  label={cs(lang) ? "Sundat" : "Unequip"}
                  onClick={() => update((st) => {
                    st.workshop.equipped[equippedSlot] = null;
                    sfxOf(s, "sfx-ui-equip");
                  })} />
              )}
              <ActionButton action="upgrade-ability" lang={lang} showPrice
                label={`${cs(lang) ? "Vylepšit" : "Upgrade"} +${lvl + 1}`}
                reqs={[{ kind: "gold", amount: cost, owned: Math.floor(s.gold) }]}
                disabled={s.gold < cost}
                onClick={() => update((st) => {
                  const c = abilityUpgradeCost(st, st.abilityLevels[stored.id] ?? 0);
                  if (st.gold < c) { sfxOf(s, "sfx-ui-error"); return; }
                  st.gold -= c;
                  st.abilityLevels[stored.id] =
                    (st.abilityLevels[stored.id] ?? 0) + 1;
                  sfxOf(s, "sfx-ui-upgrade", 1.12);
                })} />
              <ActionButton action="reforge" lang={lang}
                label={cs(lang) ? "Přepracovat" : "Rework"}
                tooltipBody={cs(lang)
                  ? "Načte recept do dílny výše; potvrzení nahradí schopnost a zachová úroveň i slot."
                  : "Loads the recipe into the workshop above; confirming replaces the ability and keeps level and slot."}
                onClick={() => {
                  setRecipe({ ...stored.recipe });
                  setReworkId(stored.id);
                  toast(cs(lang)
                    ? "Recept načten nahoře v dílně."
                    : "Recipe loaded in the workshop above.");
                }} />
              <ActionButton action="workshop-dismantle" lang={lang}
                label={confirmDismantle === stored.id
                  ? (cs(lang) ? "Opravdu rozebrat?" : "Really dismantle?")
                  : (cs(lang) ? "Rozebrat" : "Dismantle")}
                rewards={[{ kind: "essence", amount: dismantleRefund(f.essenceCost) }]}
                statusLine={cs(lang)
                  ? "Nevratné. Vrátí 60 % esence."
                  : "Irreversible. Refunds 60% essence."}
                onClick={() => {
                  if (confirmDismantle !== stored.id) {
                    setConfirmDismantle(stored.id);
                    return;
                  }
                  update((st) => {
                    const refund = dismantleForgedAbility(st, stored.id);
                    toast(`+${refund} ${cs(lang) ? "esence" : "essence"}`);
                    sfxOf(s, "sfx-ui-salvage");
                  });
                  setConfirmDismantle(null);
                  if (reworkId === stored.id) setReworkId(null);
                }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Kovárna
// ---------------------------------------------------------------------------

export function ForgePanel({ s, lang, setItemDetail }: PanelProps) {
  const [protect, setProtect] = useState(false);
  // drag & drop (2.3.0): přetáhni předmět na kovadlinu = okno kovárny
  const forgeDrag = usePointerDrag((uid, dropKey) => {
    if (dropKey !== "drop:forge-anvil") return;
    const item = s.inventory.find((i) => i.uid === uid)
      ?? Object.values(s.equipped).find((i) => i?.uid === uid);
    if (item) setItemDetail(item, "forge");
  });
  const equipped = SLOTS.map((slot) => s.equipped[slot]).filter(
    (x): x is Item => !!x);
  const bag = [...s.inventory]
    .sort((a, b) => b.power * (1 + b.plus * 0.12) - a.power * (1 + a.plus * 0.12))
    .slice(0, 12);

  const row = (item: Item, isEquipped: boolean) => {
    const band = materialBand(item.level);
    const mat = MATERIALS[band]!;
    const dustCost = forgeDustCost(item.plus, item.level);
    const matCost = forgeMaterialCost(item.plus);
    const protCost = protect ? forgeProtectionCost(item.plus) : 0;
    const chance = forgeChance(item.plus);
    const can = item.plus < 10 && s.dust >= dustCost
      && (s.workshop.materials[band] ?? 0) >= matCost
      && s.crystals >= protCost;
    const name = itemDisplayName(item, lang);
    return (
      <div key={item.uid} className="mb-1.5 flex items-center gap-2 rounded-xl border border-[#26384A] bg-[#0D1420] px-2 py-1.5">
        <button type="button" aria-label={name}
          className="ui-btn shrink-0 touch-none rounded-lg"
          title={cs(lang) ? "Přetáhni na kovadlinu, nebo klepni pro detail" : "Drag onto the anvil, or tap for details"}
          {...forgeDrag.dragProps(item.uid)}
          onClick={() => setItemDetail(item)}>
          <PixelSprite kind={itemSpriteKind(item)} seed={item.seed} size={44} alt="" />
        </button>
        <div className="min-w-0 flex-1">
          <b className="block text-[12px] leading-tight">
            {name}{isEquipped ? " ✓" : ""}
          </b>
          <span className="block text-[11px] font-bold text-[#93A7BA]">
            {SLOT_LABELS[item.slot][lang]} · {cs(lang) ? "zóna" : "zone"} {item.level}
            {" · "}{cs(lang) ? "síla" : "power"} {fmt(item.power * (1 + item.plus * 0.12))}
            {item.plus < 10 && ` → ${fmt(item.power * (1 + (item.plus + 1) * 0.12))}`}
          </span>
          {forgeFailDrops(item.plus) && item.plus < 10 && (
            <span className="block text-[11px] font-bold text-[#F0A58F]">
              {protect
                ? (cs(lang) ? "Ochrana: neúspěch úroveň nesníží." : "Protected: failure will not drop the level.")
                : (cs(lang) ? "Riziko: neúspěch sníží úroveň o 1." : "Risk: failure drops the level by 1.")}
            </span>
          )}
        </div>
        <ActionButton action="forge" lang={lang}
          label={item.plus >= 10 ? "MAX +10" : `+${item.plus}→+${item.plus + 1}`}
          status={item.plus >= 10 ? "max" : !can ? "unaffordable" : undefined}
          reqs={[
            { kind: "dust", amount: dustCost, owned: s.dust },
            ...(matCost > 0 ? [{
              kind: "material" as const, amount: matCost,
              owned: s.workshop.materials[band] ?? 0,
              icon: mat.iconKind, label: nm(lang, mat.nameCs, mat.nameEn),
            }] : []),
            ...(protCost > 0 ? [{
              kind: "crystals" as const, amount: protCost, owned: s.crystals,
            }] : []),
            { kind: "chance", amount: Math.round(chance * 100), suffix: " %",
              label: cs(lang) ? "šance" : "chance" },
          ]}
          tooltipTitle={`${name} +${item.plus}→+${Math.min(10, item.plus + 1)}`}
          tooltipBody={cs(lang) ? WORKSHOP_TEXT.forgeCs : WORKSHOP_TEXT.forgeEn}
          disabled={item.plus >= 10}
          onClick={() => setItemDetail(item)} />
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-1 pb-2">
      <p className="text-[12px] leading-snug text-[#B8C5D1]">
        {cs(lang) ? WORKSHOP_TEXT.forgeCs : WORKSHOP_TEXT.forgeEn}
      </p>
      <p className="text-[11px] font-bold text-[#93A7BA]">
        {cs(lang)
          ? `Pokusy: ${s.workshop.forgeAttempts} · úspěšné: ${s.workshop.forgeSuccess}`
          : `Attempts: ${s.workshop.forgeAttempts} · successes: ${s.workshop.forgeSuccess}`}
      </p>
      <MaterialBar s={s} lang={lang} essence={false} />
      <div className="flex pt-2">
        <DropZone dropKey="drop:forge-anvil" icon="action:forge"
          seed={hashSeed("forge-anvil")}
          label={cs(lang) ? "Kovadlina" : "Anvil"}
          hint={cs(lang) ? "přetáhni předmět = vylepšit" : "drag an item = upgrade"}
          active={!!forgeDrag.drag}
          valid={forgeDrag.drag?.over === "drop:forge-anvil"} />
      </div>
      <div className="pt-1">
        <ActionButton action="forge-protect" lang={lang} full
          label={protect
            ? (cs(lang) ? "Ochrana krystaly: ZAPNUTA" : "Crystal protection: ON")
            : (cs(lang) ? "Ochrana krystaly: vypnuta" : "Crystal protection: off")}
          status={protect ? "active" : undefined}
          pressed={protect}
          tooltipBody={cs(lang)
            ? "Od +5 ochrana zabrání poklesu úrovně při neúspěchu. Cena roste s úrovní."
            : "From +5, protection prevents the level drop on failure. Cost grows with level."}
          onClick={() => setProtect(!protect)} />
      </div>
      <SectionTitle>{cs(lang) ? "Nasazené předměty" : "Equipped items"}</SectionTitle>
      {equipped.length
        ? equipped.map((item) => row(item, true))
        : <p className="text-[12px] text-[#93A7BA]">
            {cs(lang) ? "Nic nasazeného." : "Nothing equipped."}
          </p>}
      <SectionTitle>{cs(lang) ? "Nejsilnější v batohu" : "Strongest in the bag"}</SectionTitle>
      {bag.length
        ? bag.map((item) => row(item, false))
        : <p className="text-[12px] text-[#93A7BA]">
            {cs(lang) ? "Batoh je prázdný." : "The bag is empty."}
          </p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Crafting
// ---------------------------------------------------------------------------

export function CraftPanel({ s, lang, update, toast, setItemDetail }: PanelProps) {
  const [slot, setSlot] = useState<Slot>("weapon");
  const [zone, setZone] = useState(Math.max(1, s.highestZone));
  const [quality, setQuality] = useState<CraftQuality>("standard");
  const [lastUid, setLastUid] = useState<string | null>(null);
  const targetZone = Math.max(1, Math.min(zone, s.highestZone));
  const cost = craftCost(targetZone, quality);
  const mat = MATERIALS[cost.materialBand]!;
  const can = (s.workshop.materials[cost.materialBand] ?? 0) >= cost.materials
    && s.gold >= cost.gold && s.dust >= cost.dust;
  const last = lastUid
    ? s.inventory.find((i) => i.uid === lastUid) : undefined;
  // drag & drop (2.3.0): přetáhni slot nebo kvalitu na recept
  const craftDrag = usePointerDrag((value, dropKey) => {
    if (dropKey !== "drop:craft-recipe") return;
    if (value.startsWith("slot:")) setSlot(value.slice(5) as Slot);
    else if (value.startsWith("quality:")) {
      setQuality(value.slice(8) as CraftQuality);
    }
  });
  const rarityNames = ["common", "rare", "epic", "legendary", "echo"].map(
    (id) => {
      const r = RARITIES.find((x) => x.id === id);
      return r ? nm(lang, r.cs, r.en) : id;
    });

  return (
    <div className="flex flex-col gap-1 pb-2">
      <p className="text-[12px] leading-snug text-[#B8C5D1]">
        {cs(lang) ? WORKSHOP_TEXT.craftCs : WORKSHOP_TEXT.craftEn}
      </p>
      <p className="text-[11px] font-bold text-[#93A7BA]">
        {cs(lang)
          ? `Vyrobeno celkem: ${s.workshop.crafted}`
          : `Crafted total: ${s.workshop.crafted}`}
      </p>
      <MaterialBar s={s} lang={lang} essence={false} />

      <SectionTitle>{cs(lang) ? "1 · Slot předmětu" : "1 · Item slot"}</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {SLOTS.map((sl) => (
          <button key={sl} type="button" aria-pressed={slot === sl}
            aria-label={SLOT_LABELS[sl][lang]}
            title={cs(lang) ? "Přetáhni na recept, nebo klepni" : "Drag onto the recipe, or tap"}
            {...craftDrag.dragProps("slot:" + sl)}
            onClick={() => setSlot(sl)}
            className={`ui-btn flex min-h-[48px] w-[18%] min-w-[58px] flex-1 touch-none flex-col items-center justify-center gap-0.5 rounded-xl border-2 px-1 py-1 text-[10px] font-black leading-tight ${
              slot === sl
                ? "ui-selected border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]"
                : "border-[#26384A] bg-[#131E2B]"
            }`}>
            <PixelSprite kind={`item:${sl}:0:rare`} seed={hashSeed(sl)} size={28} alt="" />
            <span>{SLOT_LABELS[sl][lang]}</span>
          </button>
        ))}
      </div>

      <SectionTitle>{cs(lang) ? "2 · Cílová zóna" : "2 · Target zone"}</SectionTitle>
      <div className="grid grid-cols-4 gap-1.5">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((z) => {
          const unlocked = z <= s.highestZone;
          return (
            <button key={z} type="button" aria-pressed={targetZone === z}
              aria-label={`${cs(lang) ? "Zóna" : "Zone"} ${z}${unlocked ? "" : " 🔒"}`}
              disabled={!unlocked}
              onClick={() => setZone(z)}
              className={`ui-btn min-h-[48px] w-full rounded-xl border-2 px-1 text-[12px] font-black ${
                targetZone === z
                  ? "ui-selected border-[#43DCC2] bg-[#173A3A] text-[#8FF0DC]"
                  : "border-[#26384A] bg-[#131E2B]"
              } ${unlocked ? "" : "opacity-45"}`}>
              {z}{unlocked ? "" : " 🔒"}
              <span className="block text-[9px] font-bold leading-tight text-[#93A7BA]">
                {nm(lang, MATERIALS[materialBand(z)]!.nameCs,
                  MATERIALS[materialBand(z)]!.nameEn)}
              </span>
            </button>
          );
        })}
      </div>

      <SectionTitle>{cs(lang) ? "3 · Kvalita ingrediencí" : "3 · Ingredient quality"}</SectionTitle>
      <div className="grid gap-1.5">
        {CRAFT_QUALITIES.map((q) => (
          <button key={q.id} type="button" aria-pressed={quality === q.id}
            aria-label={nm(lang, q.nameCs, q.nameEn)}
            title={cs(lang) ? "Přetáhni na recept, nebo klepni" : "Drag onto the recipe, or tap"}
            {...craftDrag.dragProps("quality:" + q.id)}
            onClick={() => setQuality(q.id)}
            className={`ui-btn min-h-[52px] touch-none rounded-xl border-2 px-2.5 py-1.5 text-left ${
              quality === q.id
                ? "ui-selected border-[#F2B84B] bg-[#241A02]"
                : "border-[#26384A] bg-[#131E2B]"
            }`}>
            <b className="text-[12px]">{nm(lang, q.nameCs, q.nameEn)}</b>
            <span className="block text-[11px] leading-snug text-[#B8C5D1]">
              {shortLine(nm(lang, q.descCs, q.descEn))}
            </span>
            <span className="block text-[11px] font-bold text-[#93A7BA]">
              {q.odds.map((odd, i) => odd > 0
                ? `${rarityNames[i]} ${Math.round(odd * 1000) / 10} %` : null)
                .filter(Boolean).join(" · ")}
            </span>
          </button>
        ))}
      </div>

      <SectionTitle lang={lang} info={cs(lang)
        ? "Recept = slot + cílová zóna + kvalita ingrediencí. Přetáhni slot nebo kvalitu sem na recept, nebo klepni. Crafting nikdy neselže; epické ingredience zaručí epický kus. Sety a unikátní legendárky se nevyrábějí."
        : "Recipe = slot + target zone + ingredient quality. Drag a slot or quality onto the recipe, or tap. Crafting never fails; epic ingredients guarantee an epic piece. Sets and unique legendaries are never crafted."}>
        {cs(lang) ? "Recept" : "Recipe"}
      </SectionTitle>
      <div data-drop="drop:craft-recipe"
        className="rounded-xl border-2 bg-[#0D1420] px-2.5 py-2"
        style={{
          borderColor: craftDrag.drag?.over === "drop:craft-recipe"
            ? "#43DCC2" : "#F2B84B",
          background: craftDrag.drag?.over === "drop:craft-recipe"
            ? "rgba(67,220,194,0.10)" : undefined,
        }}>
        <div className="flex items-center gap-2">
          <PixelSprite kind={`item:${slot}:0:epic`} seed={hashSeed(slot + targetZone)}
            size={48} alt="" />
          <div className="min-w-0 flex-1">
            <b className="text-[13px]">
              {SLOT_LABELS[slot][lang]} · {cs(lang) ? "zóna" : "zone"} {targetZone}
            </b>
            <div className="text-[11px] font-bold text-[#93A7BA]">
              {nm(lang, mat.nameCs, mat.nameEn)} ({nm(lang, mat.zonesCs, mat.zonesEn)})
              {" · "}{cs(lang) ? "nikdy neselže" : "never fails"}
            </div>
          </div>
        </div>
        <div className="pt-2">
          <ActionButton action="craft" lang={lang} full
            label={cs(lang) ? "Vyrobit předmět" : "Craft item"}
            reqs={[
              { kind: "material", amount: cost.materials,
                owned: s.workshop.materials[cost.materialBand] ?? 0,
                icon: mat.iconKind, label: nm(lang, mat.nameCs, mat.nameEn) },
              { kind: "gold", amount: cost.gold, owned: Math.floor(s.gold) },
              { kind: "dust", amount: cost.dust, owned: s.dust },
            ]}
            tooltipTitle={`${SLOT_LABELS[slot][lang]} · ${cs(lang) ? "zóna" : "zone"} ${targetZone}`}
            tooltipBody={cs(lang) ? WORKSHOP_TEXT.craftCs : WORKSHOP_TEXT.craftEn}
            disabled={!can}
            onClick={() => update((st) => {
              const item = craftItem(st, slot, targetZone, quality);
              if (!item) {
                toast(cs(lang) ? "Nedostatek surovin." : "Not enough materials.");
                sfxOf(s, "sfx-ui-error");
                return;
              }
              setLastUid(item.uid);
              toast((cs(lang) ? "Vyrobeno: " : "Crafted: ")
                + itemDisplayName(item, lang));
              sfxOf(s, "sfx-ui-upgrade", 1.08);
            })} />
        </div>
        {last && (
          <button type="button"
            aria-label={itemDisplayName(last, lang)}
            onClick={() => setItemDetail(last)}
            className="ui-btn mt-2 flex min-h-[52px] w-full items-center gap-2 rounded-xl border border-[#43DCC2] bg-[#173A3A] px-2 py-1 text-left">
            <PixelSprite kind={itemSpriteKind(last)} seed={last.seed} size={40} alt="" />
            <span className="min-w-0 flex-1">
              <b className="block text-[12px] leading-tight">
                {itemDisplayName(last, lang)}
              </b>
              <span className="block text-[11px] font-bold text-[#8FF0DC]">
                {cs(lang)
                  ? "Klepnutí otevře detail s ovlivněnými statistikami."
                  : "Tap to open the detail with affected statistics."}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
