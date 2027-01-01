// Panely Rozbřesku (0.7.0): třetí prestige vrstva + strom úsvitu
// a expedice ozvěn. Ikonové UI jako zbytek hry: malé grafické ikony,
// detaily po klepnutí.
import { useState } from "react";
import { CLASS_DEFS, fmt, hashSeed } from "./data";
import { shortLine } from "./text-rules";
import {
  MAX_EXPEDITIONS, buyDawnNode, canDaybreak, catalogsOf, claimExpedition,
  dawnNodeAvailable, dawnNodeCost, daybreakCoreReq, daybreakGain,
  dispatchExpedition, doDaybreak, expeditionDuration, expeditionEchoIds,
  expeditionFraction, expeditionReady, expeditionRemainingSec,
  expeditionReward, expeditionTeamFactor,
  type ExpeditionRun, type GameState,
} from "./logic";
import {
  DAWN_BRANCHES, DAWN_NODES, EXPEDITIONS, EXPEDITION_BY_ID,
} from "./dawn-defs";
import { PixelSprite } from "./sprites";
import { t } from "./i18n";
import { Bar, DetailSheet, IconBtn, sfxOf, type PanelProps } from "./panels";
import { ActionButton, RequirementChip, RequirementList, TipWrap } from "./action-ui";

function fmtDuration(sec: number): string {
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  const h = sec / 3600;
  return `${Number.isInteger(h) ? h : h.toFixed(1)} h`;
}

function fmtCountdown(remainSec: number): string {
  const sec = Math.max(0, Math.ceil(remainSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return `${m} min ${s} s`;
  return `${s} s`;
}

// ---------------- ROZBŘESK + STROM ÚSVITU ----------------
export function DaybreakPanel({ s, lang, update, toast }: PanelProps) {
  const cats = catalogsOf(s);
  const [selNode, setSelNode] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const gain = daybreakGain(s);
  const coreReq = daybreakCoreReq(s);
  const ready = canDaybreak(s);
  const sel = DAWN_NODES.find((n) => n.id === selNode) ?? null;
  const selCat = sel ? cats.dawnTree?.find((i) => i.id === sel.id) : undefined;

  return (
    <div className="relative flex flex-1 flex-col gap-2">
      <div className="flex items-center gap-3">
        <PixelSprite kind="icon:dawn" seed={hashSeed("daybreak")} size={64} alt={t(lang, "daybreak")} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] leading-snug text-[#B8C5D1]">{t(lang, "daybreakDesc")}</p>
          <div className="flex flex-wrap gap-1.5 pt-1.5">
            <RequirementChip lang={lang} compact req={{ kind: "dawnCrystals", amount: s.dawnCrystals, owned: s.dawnCrystals }} />
            <RequirementChip lang={lang} compact req={{ kind: "cores", amount: coreReq, owned: s.cores }} />
            <RequirementChip lang={lang} compact req={{ kind: "daybreak", amount: s.dawnbreaks, owned: s.dawnbreaks }} />
          </div>
        </div>
      </div>

      {!confirm ? (
        <ActionButton action="daybreak" lang={lang} full
          label={ready ? t(lang, "doDaybreak") : t(lang, "daybreakLocked")}
          status={!ready ? "locked" : undefined}
          reqs={[{ kind: "cores", amount: coreReq, owned: s.cores }]}
          rewards={[{ kind: "dawnCrystals", amount: gain }]}
          disabled={!ready} onClick={() => setConfirm(true)} />
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <ActionButton action="cancel" lang={lang} full label={t(lang, "no")}
            onClick={() => setConfirm(false)} />
          <ActionButton action="confirm" lang={lang} full label={t(lang, "yes")}
            reqs={[{ kind: "cores", amount: coreReq, owned: s.cores }]}
            rewards={[{ kind: "dawnCrystals", amount: gain }]}
            tooltipTitle={t(lang, "doDaybreak")}
            onClick={() => {
              setConfirm(false);
              update((st) => {
                const g = doDaybreak(st);
                if (g > 0) { toast(t(lang, "daybreak") + " +" + g + " " + t(lang, "dawnCrystals").toLowerCase()); sfxOf(s, "sfx-daybreak"); }
              });
            }} />
        </div>
      )}

      <div className="min-h-0 flex-1">
        <div className="pb-1 text-center text-[11px] font-bold text-[#93A7BA]">
          {t(lang, "dawnTree")} · {s.dawnTree.length}/{DAWN_NODES.length}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DAWN_BRANCHES.map((branch) => (
            <div key={branch.id} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-black text-[#F6D488]">
                {lang === "cs" ? branch.cs : branch.en}
              </span>
              {DAWN_NODES.filter((n) => n.branch === branch.id).map((node) => {
                const owned = s.dawnTree.includes(node.id);
                const available = dawnNodeAvailable(s, node.id);
                const cost = dawnNodeCost(s, node.id);
                const cat = cats.dawnTree?.find((i) => i.id === node.id);
                const name = lang === "cs" ? (cat?.nameCs ?? node.cs) : (cat?.nameEn ?? node.en);
                return (
                  <IconBtn key={node.id} kind={"dawn:" + node.id} lang={lang}
                    seed={cat?.seed ?? hashSeed(node.id)} size={62} sprite={34}
                    label={name} badge={owned ? "✓" : undefined}
                    reqs={owned ? [] : [{ kind: "dawnCrystals", amount: cost, owned: s.dawnCrystals }]}
                    status={owned ? "done" : !available ? "locked" : undefined}
                    tipBody={(lang === "cs" ? (cat?.descCs ?? node.descCs) : (cat?.descEn ?? node.descEn)) +
                      (!owned && !available ? (lang === "cs" ? " Nejdřív kup předchozí uzel větve." : " Buy the previous branch node first.") : "")}
                    active={owned} dim={!owned && !available}
                    border={owned ? "#F2B84B" : available && s.dawnCrystals >= cost ? "#43DCC2" : undefined}
                    ariaLabel={`${name} – ${owned ? t(lang, "done2") : `${cost} ${t(lang, "dawnCrystals")}`}`}
                    onClick={() => setSelNode(node.id)} />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {sel && (
        <DetailSheet lang={lang} kind={"dawn:" + sel.id}
          seed={selCat?.seed ?? hashSeed(sel.id)}
          title={lang === "cs" ? (selCat?.nameCs ?? sel.cs) : (selCat?.nameEn ?? sel.en)}
          border="#F2B84B" close={() => setSelNode(null)}>
          <p>{shortLine(lang === "cs" ? (selCat?.descCs ?? sel.descCs) : (selCat?.descEn ?? sel.descEn))}</p>
          <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
            <span className="text-[12px] font-bold text-[#93A7BA]">{t(lang, "cost")}:</span>
            <RequirementChip lang={lang} req={{ kind: "dawnCrystals", amount: dawnNodeCost(s, sel.id), owned: s.dawnCrystals }} showOwned />
          </div>
          {s.dawnTree.includes(sel.id) ? (
            <p className="pt-2 font-black text-[#62D6A4]">✓ {t(lang, "done2")}</p>
          ) : (
            <div className="pt-2"><ActionButton action="buy" lang={lang} full label={t(lang, "buy")}
              status={!dawnNodeAvailable(s, sel.id) ? "locked" : undefined}
              reqs={[{ kind: "dawnCrystals", amount: dawnNodeCost(s, sel.id), owned: s.dawnCrystals }]}
              statusLine={!dawnNodeAvailable(s, sel.id)
                ? (lang === "cs" ? "Nejdřív kup předchozí uzel větve." : "Buy the previous node in the branch first.")
                : undefined}
              disabled={!dawnNodeAvailable(s, sel.id) || s.dawnCrystals < dawnNodeCost(s, sel.id)}
              onClick={() => update((st) => {
                if (buyDawnNode(st, sel.id)) { toast(t(lang, "upgraded")); sfxOf(s, "sfx-ui-upgrade"); }
                else { toast(t(lang, "notEnough")); sfxOf(s, "sfx-ui-error"); }
              })} /></div>
          )}
        </DetailSheet>
      )}
    </div>
  );
}

// ---------------- EXPEDICE OZVĚN ----------------
export function ExpeditionsPanel({ s, lang, update, toast, setItemDetail }: PanelProps) {
  const cats = catalogsOf(s);
  const [selDefId, setSelDefId] = useState<string | null>(null);
  const [selRunId, setSelRunId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const busy = expeditionEchoIds(s);
  const freeEchoes = s.echoes.filter((e) => !busy.has(e.id));
  const now = Date.now();
  const selDef = EXPEDITIONS.find((e) => e.id === selDefId) ?? null;
  const selRun = s.expeditions.find((r) => r.id === selRunId) ?? null;

  const claim = (run: ExpeditionRun) => {
    let setItem: ReturnType<typeof claimExpedition> = null;
    update((st) => {
      setItem = claimExpedition(st, run.id);
      if (setItem) {
        const r = setItem;
        toast(
          `${t(lang, "expeditionReady")} ${lang === "cs" ? "zlato" : "gold"} +${fmt(r.gold)} · ${lang === "cs" ? "prach" : "dust"} +${fmt(r.dust)}` +
          (r.crystals > 0 ? ` · ${lang === "cs" ? "krystal" : "crystal"} +${r.crystals}` : "") +
          ` · ${lang === "cs" ? "střepy ozvěn" : "echo shards"} +${r.echoShards}` +
          (r.dawnCrystals > 0 ? ` · +${r.dawnCrystals} ${t(lang, "dawnCrystals").toLowerCase()}` : "") +
          (r.eggPetId ? ` · ${t(lang, "eggFound")}` : ""),
        );
        sfxOf(s, "sfx-expedition");
      }
    });
    setSelRunId(null);
    const item = (setItem as ReturnType<typeof claimExpedition>)?.setItem;
    if (item) setItemDetail(item);
  };

  return (
    <div className="relative flex flex-1 flex-col gap-2">
      <p className="text-center text-[12px] font-bold text-[#93A7BA]">
        {t(lang, "expeditionsDesc")}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <RequirementChip lang={lang} compact req={{ kind: "item", amount: MAX_EXPEDITIONS, owned: s.expeditions.length,
          icon: "icon:expedition", label: t(lang, "expeditionRunning") }} />
        <span className="text-[11px] font-bold text-[#93A7BA]">{t(lang, "done2")}: {s.stats.expeditionsDone ?? 0}</span>
      </div>

      {/* rozjeté expedice */}
      {s.expeditions.length > 0 && (
        <div className="flex justify-center gap-2">
          {s.expeditions.map((run) => {
            const def = EXPEDITION_BY_ID.get(run.defId);
            const ready = expeditionReady(run);
            const cat = cats.expeditions?.find((i) => i.id === run.defId);
            const name = lang === "cs" ? (cat?.nameCs ?? def?.cs ?? "") : (cat?.nameEn ?? def?.en ?? "");
            const frac = expeditionFraction(run);
            const preview = def ? expeditionReward(s, def, run, Math.max(0.1, expeditionFraction(run)), false) : null;
            return (
              <TipWrap key={run.id} lang={lang} className="inline-flex" tip={{
                title: name,
                body: ready ? t(lang, "expeditionReady")
                  : `${t(lang, "expeditionRunning")}: ${fmtCountdown(expeditionRemainingSec(run))} ${lang === "cs" ? "aktivního hraní" : "of active play"}`,
                reqs: preview ? [
                  { kind: "gold", amount: preview.gold, reward: true },
                  { kind: "dust", amount: preview.dust, reward: true },
                  ...(preview.crystals > 0 ? [{ kind: "crystals" as const, amount: preview.crystals, reward: true }] : []),
                  { kind: "echoShards", amount: preview.echoShards, reward: true },
                ] : [],
                statusLine: ready ? t(lang, "expeditionClaim") : undefined,
                statusTone: "ok",
              }}>
              <button type="button"
                aria-label={`${name} – ${ready ? t(lang, "expeditionReady") : fmtCountdown(expeditionRemainingSec(run))}`}
                className="ui-btn flex min-h-[44px] w-[150px] flex-col items-center gap-1 rounded-2xl border-2 bg-[#131E2B] p-2"
                style={{ borderColor: ready ? "#43DCC2" : "#3B536A" }}
                onClick={() => setSelRunId(run.id)}>
                <PixelSprite kind={"expedition:" + run.defId} seed={cat?.seed ?? hashSeed(run.defId)}
                  size={48} alt="" />
                <span className="w-full truncate text-center text-[10px] font-bold leading-tight">{name}</span>
                <span className="flex -space-x-2">
                  {run.echoIds.map((id) => {
                    const echo = s.echoes.find((e) => e.id === id);
                    return echo ? (
                      <PixelSprite key={id} kind={"class:" + echo.classId} seed={echo.seed} size={26} alt="" />
                    ) : null;
                  })}
                </span>
                <Bar value={frac * 100} max={100} color={ready ? "#43DCC2" : "#F2B84B"} h={6} />
                <span className="text-[11px] font-black" style={{ color: ready ? "#43DCC2" : "#F6D488" }}>
                  {ready ? `✓ ${t(lang, "expeditionClaim")}` : fmtCountdown(expeditionRemainingSec(run))}
                </span>
              </button>
              </TipWrap>
            );
          })}
        </div>
      )}

      {/* cíle expedic */}
      <div className="grid flex-1 grid-cols-3 content-center justify-items-center gap-2">
        {EXPEDITIONS.map((def) => {
          const cat = cats.expeditions?.find((i) => i.id === def.id);
          const name = lang === "cs" ? (cat?.nameCs ?? def.cs) : (cat?.nameEn ?? def.en);
          const lockedZone = s.highestZone < def.zone;
          return (
            <IconBtn key={def.id} kind={"expedition:" + def.id} lang={lang}
              seed={cat?.seed ?? hashSeed(def.id)} size={92} sprite={42}
              label={name} sub={fmtDuration(expeditionDuration(s, def))}
              reqs={[{ kind: "zone", amount: def.zone, owned: s.highestZone }]}
              tipBody={(lang === "cs" ? (cat?.descCs ?? def.descCs) : (cat?.descEn ?? def.descEn)) +
                ` ${t(lang, "expeditionDuration")}: ${fmtDuration(expeditionDuration(s, def))}.`}
              dim={lockedZone} locked={lockedZone}
              ariaLabel={`${name} – ${fmtDuration(expeditionDuration(s, def))}${lockedZone ? ` – ${t(lang, "locked")}` : ""}`}
              onClick={() => { setSelDefId(def.id); setPicked([]); }} />
          );
        })}
      </div>

      {/* detail cíle + výběr ozvěn */}
      {selDef && (() => {
        const cat = cats.expeditions?.find((i) => i.id === selDef.id);
        const name = lang === "cs" ? (cat?.nameCs ?? selDef.cs) : (cat?.nameEn ?? selDef.en);
        const team = expeditionTeamFactor(s, selDef, picked);
        const previewRun: ExpeditionRun = {
          id: "preview", defId: selDef.id, echoIds: picked,
          startedAt: now, durationSec: expeditionDuration(s, selDef), elapsedSec: 0,
          zone: s.highestZone, factor: team.factor, compBonus: team.compBonus,
        };
        const preview = expeditionReward(s, selDef, previewRun, 1, false);
        const canSend = picked.length > 0 && s.expeditions.length < MAX_EXPEDITIONS &&
          s.highestZone >= selDef.zone;
        return (
          <DetailSheet lang={lang} kind={"expedition:" + selDef.id}
            seed={cat?.seed ?? hashSeed(selDef.id)} title={name}
            close={() => setSelDefId(null)}>
            <p>{shortLine(lang === "cs" ? (cat?.descCs ?? selDef.descCs) : (cat?.descEn ?? selDef.descEn))}</p>
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              <RequirementChip lang={lang} compact req={{ kind: "time", amount: Math.round(expeditionDuration(s, selDef) / 60), suffix: " min", label: t(lang, "expeditionDuration") }} />
              <RequirementChip lang={lang} compact req={{ kind: "zone", amount: selDef.zone, owned: s.highestZone }} />
              {selDef.setChance > 0 && <RequirementChip lang={lang} compact req={{ kind: "chance", amount: Math.round(selDef.setChance * 100), suffix: " %", label: t(lang, "sets"), icon: "icon:set" }} />}
              {selDef.dawnChance > 0 && <RequirementChip lang={lang} compact req={{ kind: "chance", amount: Math.round(selDef.dawnChance * 100), suffix: " %", label: t(lang, "dawnCrystals"), icon: "currency:dawnCrystals" }} />}
            </div>
            <div className="pt-2 text-[11px] font-bold text-[#93A7BA]">
              {t(lang, "expeditionPickEchoes")}
            </div>
            {freeEchoes.length === 0 ? (
              <p className="pt-1 text-[12px] font-bold text-[#F0A58F]">{t(lang, "expeditionNeedEcho")}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {freeEchoes.map((echo) => {
                  const cls = CLASS_DEFS.find((c) => c.id === echo.classId) ?? CLASS_DEFS[0]!;
                  const role = t(lang, cls.role === "tank" ? "tank" : cls.role === "healer" ? "healer" : cls.role === "support" ? "support" : "dpsRole");
                  const active = picked.includes(echo.id);
                  return (
                    <IconBtn key={echo.id} kind={"class:" + echo.classId} seed={echo.seed} lang={lang}
                      size={58} sprite={32} label={role} sub={"Lv " + echo.level}
                      tipBody={lang === "cs"
                        ? `${cls.cs}, ${role}, úroveň ${echo.level}. Klepnutí ${active ? "odebere z týmu" : "přidá do týmu (max 4)"}.`
                        : `${cls.en}, ${role}, level ${echo.level}. Tap to ${active ? "remove from the team" : "add to the team (max 4)"}.`}
                      active={active} badge={active ? "✓" : undefined}
                      ariaLabel={`${lang === "cs" ? cls.cs : cls.en} · ${role} · Lv ${echo.level}`}
                      onClick={() => setPicked((prev) =>
                        active ? prev.filter((id) => id !== echo.id)
                          : prev.length >= 4 ? prev : [...prev, echo.id])} />
                  );
                })}
              </div>
            )}
            {picked.length > 0 && (
              <div className="pt-2">
                <p className="text-[12px]">
                  {t(lang, "expeditionTeam")}: {picked.length} · {t(lang, "expeditionRoles")}: {team.roles.length}
                  {" "}(+{Math.round(team.compBonus * 100)} %)
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-[#93A7BA]">{t(lang, "reward")}:</span>
                  <RequirementList lang={lang} reqs={[
                    { kind: "gold", amount: preview.gold, reward: true },
                    { kind: "dust", amount: preview.dust, reward: true },
                    ...(preview.crystals > 0 ? [{ kind: "crystals" as const, amount: preview.crystals, reward: true }] : []),
                    { kind: "echoShards", amount: preview.echoShards, reward: true },
                  ]} />
                </div>
              </div>
            )}
            {s.expeditions.length >= MAX_EXPEDITIONS && (
              <p className="pt-1 text-[12px] font-bold text-[#F0A58F]">{t(lang, "expeditionFull")}</p>
            )}
            <div className="pt-2"><ActionButton action="expedition-send" lang={lang} full
              label={t(lang, "expeditionSend")}
              reqs={[
                { kind: "echo", amount: 1, owned: picked.length, label: t(lang, "expeditionPickEchoes") },
                { kind: "zone", amount: selDef.zone, owned: s.highestZone },
              ]}
              rewards={[
                { kind: "gold", amount: preview.gold },
                { kind: "dust", amount: preview.dust },
                { kind: "echoShards", amount: preview.echoShards },
              ]}
              statusLine={s.expeditions.length >= MAX_EXPEDITIONS ? t(lang, "expeditionFull") : undefined}
              disabled={!canSend}
              onClick={() => {
                update((st: GameState) => {
                  const run = dispatchExpedition(st, selDef.id, picked);
                  if (run) { toast(`${t(lang, "expeditionSend")} ✓ ${name}`); sfxOf(s, "sfx-ui-open"); }
                  else { toast(t(lang, "expeditionNeedEcho")); sfxOf(s, "sfx-ui-error"); }
                });
                setSelDefId(null);
                setPicked([]);
              }} /></div>
          </DetailSheet>
        );
      })()}

      {/* detail rozjeté expedice */}
      {selRun && (() => {
        const def = EXPEDITION_BY_ID.get(selRun.defId);
        if (!def) return null;
        const cat = cats.expeditions?.find((i) => i.id === def.id);
        const name = lang === "cs" ? (cat?.nameCs ?? def.cs) : (cat?.nameEn ?? def.en);
        const ready = expeditionReady(selRun);
        const frac = Math.max(0.1, expeditionFraction(selRun));
        const preview = expeditionReward(s, def, selRun, frac, false);
        return (
          <DetailSheet lang={lang} kind={"expedition:" + def.id}
            seed={cat?.seed ?? hashSeed(def.id)} title={name}
            border={ready ? "#43DCC2" : undefined} close={() => setSelRunId(null)}>
            <p>
              {ready ? `✓ ${t(lang, "expeditionReady")}` : `${t(lang, "expeditionRunning")}: ${fmtCountdown(expeditionRemainingSec(selRun))} ${lang === "cs" ? "aktivního hraní" : "of active play"}`}
            </p>
            <div className="flex gap-1 pt-1">
              {selRun.echoIds.map((id) => {
                const echo = s.echoes.find((e) => e.id === id);
                const cls = echo ? CLASS_DEFS.find((c) => c.id === echo.classId) : null;
                return echo && cls ? (
                  <span key={id} className="flex flex-col items-center">
                    <PixelSprite kind={"class:" + echo.classId} seed={echo.seed} size={40} alt="" />
                    <span className="text-[9px] font-bold">{lang === "cs" ? cls.cs : cls.en}</span>
                  </span>
                ) : null;
              })}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <span className="text-[11px] font-bold text-[#93A7BA]">{t(lang, "reward")}:</span>
              <RequirementList lang={lang} reqs={[
                { kind: "gold", amount: preview.gold, reward: true },
                { kind: "dust", amount: preview.dust, reward: true },
                ...(preview.crystals > 0 ? [{ kind: "crystals" as const, amount: preview.crystals, reward: true }] : []),
                { kind: "echoShards", amount: preview.echoShards, reward: true },
                ...(ready && def.setChance > 0 ? [{ kind: "chance" as const, amount: Math.round(def.setChance * 100), suffix: " %", label: t(lang, "sets"), icon: "icon:set", reward: true }] : []),
              ]} />
            </div>
            <div className="pt-2"><ActionButton
              action={ready ? "expedition-claim" : "expedition-recall"} lang={lang} full
              label={ready ? t(lang, "expeditionClaim") : t(lang, "expeditionRecall")}
              rewards={[
                { kind: "gold", amount: preview.gold },
                { kind: "dust", amount: preview.dust },
                { kind: "echoShards", amount: preview.echoShards },
              ]}
              statusLine={!ready
                ? (lang === "cs" ? "Předčasné stažení dá jen poměrnou část odměny." : "Recalling early gives only a proportional part of the reward.")
                : undefined}
              onClick={() => claim(selRun)} /></div>
          </DetailSheet>
        );
      })()}
    </div>
  );
}

