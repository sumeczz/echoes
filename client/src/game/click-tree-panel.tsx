// Strom vylepšení klikání (1.2.0): vizuální strom 7 větví, uzly
// s úrovněmi, detail uzlu s cenou a efektem, nákup a respec.
// Měna: jiskry ozvěn z aktivního klepání (žádný offline progres).
import { useState } from "react";
import { fmt, hashSeed } from "./data";
import { shortLine } from "./text-rules";
import { catalogsOf, comboInfo, derived } from "./logic";
import { PixelSprite } from "./sprites";
import { t } from "./i18n";
import {
  CLICK_BRANCHES, buyClickNode, clickBonuses, clickNodeCost,
  clickNodeEffectText, clickNodeLevel, clickNodeUnlocked,
  clickTreeNodes, respecClickTree,
  type ClickBranchId, type ClickNode,
} from "./click-tree-defs";
import { DetailSheet, IconBtn, sfxOf, type PanelProps } from "./panels";
import { ActionButton, RequirementChip, TipWrap } from "./action-ui";
import { clickNodeSpent } from "./click-tree-defs";

export function ClickTreePanel({ s, lang, update, toast }: PanelProps) {
  const cats = catalogsOf(s);
  const nodes = clickTreeNodes(cats.clickTree);
  const d = derived(s);
  const combo = comboInfo(s);
  const bonuses = clickBonuses(s, cats.clickTree);
  const [branch, setBranch] = useState<ClickBranchId>("power");
  const [selId, setSelId] = useState<string | null>(null);
  const [confirmRespec, setConfirmRespec] = useState(false);
  const cs = lang === "cs";
  const branchDef = CLICK_BRANCHES.find((b) => b.id === branch) ?? CLICK_BRANCHES[0]!;
  const branchNodes = nodes.filter((n) => n.branch === branch);
  const totalLevels = nodes.reduce((a, n) => a + n.maxLevel, 0);
  const sel = nodes.find((n) => n.id === selId) ?? null;

  const statChip = (icon: string, label: string, value: string) => (
    <span key={label} className="flex items-center gap-1 rounded-full bg-black/45 py-0.5 pl-0.5 pr-2"
      aria-label={`${label}: ${value}`}>
      <PixelSprite kind={icon} seed={hashSeed(label)} size={18} alt="" />
      <b className="text-[11px] text-[#F6D488]">{value}</b>
    </span>
  );

  const nodeState = (n: ClickNode) => {
    const level = clickNodeLevel(s, n.id);
    const unlocked = clickNodeUnlocked(s, n);
    const maxed = level >= n.maxLevel;
    const cost = maxed ? 0 : clickNodeCost(n, level);
    return { level, unlocked, maxed, cost, affordable: !maxed && unlocked && s.clickTree.sparks >= cost };
  };

  return (
    <div className="relative flex flex-1 flex-col">
      {/* statistiky klikání */}
      <div className="flex flex-wrap items-center justify-center gap-1 pb-1.5">
        <RequirementChip lang={lang} compact req={{ kind: "sparks", amount: s.clickTree.sparks, owned: s.clickTree.sparks }} />
        {statChip("icon:hand", t(lang, "clickDmg"), fmt(d.clickDmg))}
        {statChip("fx:fx-combo", t(lang, "comboLevel"),
          `Lv${combo.level} ×${Math.round(d.comboMultiplier * 10) / 10} · ${fmt(Math.floor(combo.points))}/${fmt(combo.maxPoints)} ${cs ? "b." : "pts"}`)}
        {statChip("icon:crit", t(lang, "tapCrit"), `${Math.round(d.tapCrit * 100)} %`)}
        {statChip("icon:target", t(lang, "totalTaps"), fmt(s.stats.clicks))}
        {statChip("icon:clickTree", t(lang, "treeProgress"),
          `${bonuses.totalLevels}/${totalLevels}`)}
      </div>

      {/* přehled stromu: 7 větví jako sloupce uzlů */}
      <div className="grid grid-cols-7 gap-1 pb-1" role="group"
        aria-label={t(lang, "clickTree")}>
        {CLICK_BRANCHES.map((b) => {
          const bNodes = nodes.filter((n) => n.branch === b.id);
          const owned = bNodes.reduce((a, n) => a + clickNodeLevel(s, n.id), 0);
          const max = bNodes.reduce((a, n) => a + n.maxLevel, 0);
          return (
            <TipWrap key={b.id} lang={lang} className="flex" tip={{
              title: cs ? b.nameCs : b.nameEn,
              body: cs ? b.descCs : b.descEn,
              statusLine: `${owned}/${max}`,
            }}>
            <button type="button"
              aria-label={`${cs ? b.nameCs : b.nameEn} · ${owned}/${max}`}
              aria-pressed={branch === b.id}
              className={`ui-btn flex min-h-[44px] w-full flex-col items-center gap-0.5 rounded-xl border-2 px-0.5 py-1 ${
                branch === b.id
                  ? "border-[#43DCC2] bg-[#173A3A]"
                  : "border-[#3B536A] bg-[#131E2B]"}`}
              onClick={() => { setBranch(b.id); sfxOf(s, "sfx-ui-click", 1.05); }}>
              <PixelSprite kind={b.icon} seed={hashSeed(b.id)} size={26} alt="" />
              <span className="flex flex-col items-center gap-[3px]" aria-hidden="true">
                {bNodes.map((n) => {
                  const st = nodeState(n);
                  return (
                    <span key={n.id}
                      className={`block h-2 w-2 rounded-full border ${
                        st.maxed ? "border-[#F2B84B] bg-[#F2B84B]"
                        : st.level > 0 ? "border-[#43DCC2] bg-[#43DCC2]"
                        : st.affordable ? "node-affordable border-[#F2B84B] bg-transparent"
                        : st.unlocked ? "border-[#93A7BA] bg-transparent"
                        : "border-[#3B536A] bg-[#0D1420]"}`} />
                  );
                })}
              </span>
              <span className="text-[9px] font-black leading-none text-[#93A7BA]">
                {owned}/{max}
              </span>
            </button>
            </TipWrap>
          );
        })}
      </div>

      <p className="pb-1 text-center text-[11px] font-bold leading-tight text-[#93A7BA]">
        <b className="text-[#F3F6F8]">{cs ? branchDef.nameCs : branchDef.nameEn}</b>
        {" · "}{shortLine(cs ? branchDef.descCs : branchDef.descEn)}
      </p>

      {/* cesta větve: uzly propojené linkou */}
      <div className="panel-scroll relative min-h-0 flex-1">
        <div aria-hidden="true"
          className="absolute bottom-4 left-1/2 top-2 w-1 -translate-x-1/2 rounded bg-[#26384A]" />
        <div className="relative flex flex-col items-center gap-1.5 py-1">
          {branchNodes.map((n, i) => {
            const st = nodeState(n);
            const name = cs ? n.nameCs : n.nameEn;
            return (
              <div key={n.id} className={`flex w-full items-center gap-2 px-1 ${
                i % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                <div className="min-w-0 flex-1">
                  <div className={`text-[12px] font-black leading-tight ${
                    i % 2 === 0 ? "text-right" : "text-left"} ${
                    st.unlocked ? "text-[#F3F6F8]" : "text-[#5D6C7A]"}`}>
                    {name}
                  </div>
                  <div className={`text-[10px] leading-tight text-[#93A7BA] ${
                    i % 2 === 0 ? "text-right" : "text-left"}`}>
                    {clickNodeEffectText(n, lang)}
                  </div>
                </div>
                <span key={`${n.id}-${st.level}`} className="node-pop shrink-0">
                  <IconBtn kind={n.icon} seed={n.seed || hashSeed(n.id)} lang={lang} shape="octagon"
                    size={60} sprite={34}
                    badge={`${st.level}/${n.maxLevel}`}
                    reqs={st.maxed ? [] : [{ kind: "sparks", amount: st.cost, owned: s.clickTree.sparks }]}
                    status={st.maxed ? "max" : !st.unlocked ? "locked" : undefined}
                    tipBody={`${clickNodeEffectText(n, lang)}${!st.unlocked
                      ? (cs ? " Nejdřív kup předchozí uzel větve." : " Buy the previous branch node first.") : ""}`}
                    active={st.level > 0}
                    dim={!st.unlocked}
                    border={st.maxed ? "#F2B84B" : st.affordable ? "#F2B84B" : undefined}
                    ariaLabel={`${name} ${st.level}/${n.maxLevel}${st.maxed
                      ? ` – ${t(lang, "nodeMax")}`
                      : !st.unlocked ? ` – ${t(lang, "nodeLocked")}`
                      : ` – ${st.cost} ${t(lang, "sparks")}`}`}
                    onClick={() => setSelId(n.id)} />
                </span>
                <div className="min-w-0 flex-1" aria-hidden="true">
                  <span className="flex gap-0.5" style={{
                    justifyContent: i % 2 === 0 ? "flex-start" : "flex-end",
                  }}>
                    {Array.from({ length: n.maxLevel }, (_, k) => (
                      <span key={k} className={`block h-1.5 w-3 rounded-full ${
                        k < st.level ? "bg-[#43DCC2]" : "bg-[#26384A]"}`} />
                    ))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(() => {
        const spent = nodes.reduce((a, n) => a + clickNodeSpent(n, clickNodeLevel(s, n.id)), 0);
        const fee = spent > 0 ? Math.max(1, Math.ceil(spent * 0.1)) : 0;
        return (
      <div className="pt-1.5"><ActionButton action="respec" lang={lang} full
        label={confirmRespec
          ? (cs ? "Opravdu resetovat strom?" : "Really reset the tree?")
          : t(lang, "respecTree")}
        reqs={fee > 0 ? [{ kind: "sparks", amount: fee, label: cs ? "poplatek 10 %" : "10% fee" }] : []}
        rewards={spent - fee > 0 ? [{ kind: "sparks", amount: spent - fee }] : []}
        tooltipBody={cs
          ? "Vrátí všechny úrovně stromu klikání; poplatek je 10 % utracených jisker."
          : "Refunds all Click Tree levels; the fee is 10% of spent sparks."}
        disabled={bonuses.totalLevels === 0}
        onClick={() => {
          if (!confirmRespec) { setConfirmRespec(true); return; }
          setConfirmRespec(false);
          update((st) => {
            const result = respecClickTree(st, clickTreeNodes(catalogsOf(st).clickTree));
            if (!result) { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return; }
            toast(`${t(lang, "respecTree")} ✓ +${result.refund} ${t(lang, "sparks")} (−${result.fee})`);
            sfxOf(s, "sfx-ui-close", 0.9);
          });
        }} /></div>
        );
      })()}

      {sel && (() => {
        const st = nodeState(sel);
        const name = cs ? sel.nameCs : sel.nameEn;
        const reqNode = sel.requires
          ? nodes.find((n) => n.id === sel.requires) : null;
        return (
          <DetailSheet lang={lang} kind={sel.icon} seed={sel.seed || hashSeed(sel.id)}
            title={name} close={() => setSelId(null)}
            border={st.maxed ? "#F2B84B" : undefined}>
            <p className="text-[11px] font-bold text-[#93A7BA]">
              {cs ? branchDef.nameCs : branchDef.nameEn}
              {" · "}{t(lang, "level")} {st.level}/{sel.maxLevel}
            </p>
            <div className="grid grid-cols-1 gap-1 pt-1.5 text-[12px]">
              <span className="rounded-lg bg-[#131E2B] px-2 py-1">
                {cs ? "Za úroveň" : "Per level"}: <b>{clickNodeEffectText(sel, lang)}</b>
              </span>
              {st.level > 0 && (
                <span className="rounded-lg bg-[#131E2B] px-2 py-1">
                  {cs ? "Celkem teď" : "Total now"}: <b>{clickNodeEffectText(sel, lang, st.level)}</b>
                </span>
              )}
              {!st.maxed && (
                <span className="rounded-lg bg-[#131E2B] px-2 py-1">
                  {t(lang, "nextLevel")} {st.level + 1}: <b>{clickNodeEffectText(sel, lang, st.level + 1)}</b>
                  <span className="flex flex-wrap gap-1.5 pt-1">
                    <RequirementChip lang={lang} compact req={{ kind: "sparks", amount: st.cost, owned: s.clickTree.sparks }} showOwned />
                  </span>
                </span>
              )}
              {!st.unlocked && reqNode && (
                <span className="rounded-lg bg-[#3a1626] px-2 py-1 font-bold text-[#F2A7B5]">
                  🔒 {t(lang, "nodeLocked")}: {cs ? reqNode.nameCs : reqNode.nameEn}
                </span>
              )}
            </div>
            {!st.maxed && (
              <div className="pt-2"><ActionButton action="buy" lang={lang} full
                label={t(lang, "buyNode")}
                status={!st.unlocked ? "locked" : undefined}
                reqs={[{ kind: "sparks", amount: st.cost, owned: s.clickTree.sparks }]}
                tooltipTitle={name}
                tooltipBody={clickNodeEffectText(sel, lang)}
                statusLine={!st.unlocked && reqNode
                  ? `${t(lang, "nodeLocked")}: ${cs ? reqNode.nameCs : reqNode.nameEn}` : undefined}
                disabled={!st.affordable}
                onClick={() => update((state) => {
                  const fresh = clickTreeNodes(catalogsOf(state).clickTree)
                    .find((n) => n.id === sel.id);
                  if (!fresh || buyClickNode(state, fresh) <= 0) {
                    toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); return;
                  }
                  toast(`${name} ${clickNodeLevel(state, sel.id)}/${sel.maxLevel} ✓`);
                  sfxOf(s, "sfx-ui-upgrade", 1.15);
                })} /></div>
            )}
          </DetailSheet>
        );
      })()}
    </div>
  );
}
