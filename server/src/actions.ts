import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq, gte, lt, sql } from "drizzle-orm";
import * as schema from "./schema";

/** Jednosměrný otisk klíče hráče pro chat: seskupí zprávy téhož
 * odesílatele, ale klíč samotný (opravňující k savu) nikdy neopustí
 * server. Stejný algoritmus má klient v chat.tsx. */
function senderHash(playerKey: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < playerKey.length; i++) {
    const c = playerKey.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return "p" + h1.toString(36) + "-" + h2.toString(36);
}

export const Actions = {
  loadState: defineAction({
    description: "Loads the saved game state (progress, echoes, inventory, editor data) for the main slot.",
    request: z.object({}),
    response: z.object({
      stateJson: z.string().nullable(),
      updatedAt: z.string().nullable(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.saves).where(eq(schema.saves.slot, "main")).limit(1);
      const row = rows[0];
      return {
        stateJson: row ? row.stateJson : null,
        updatedAt: row ? row.updatedAt.toISOString() : null,
      };
    },
  }),

  saveState: defineAction({
    description: "Saves the full game state so an interrupted run can continue exactly where it stopped.",
    request: z.object({ stateJson: z.string().min(2).max(900000) }),
    response: z.object({ ok: z.boolean(), updatedAt: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db.select().from(schema.saves).where(eq(schema.saves.slot, "main")).limit(1);
      if (existing[0]) {
        await db
          .update(schema.saves)
          .set({ stateJson: args.stateJson, updatedAt: now })
          .where(eq(schema.saves.slot, "main"));
      } else {
        await db.insert(schema.saves).values({ slot: "main", stateJson: args.stateJson, updatedAt: now });
      }
      return { ok: true, updatedAt: now.toISOString() };
    },
  }),

  resetState: defineAction({
    description: "Deletes the saved game state, starting completely fresh.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.saves).where(eq(schema.saves.slot, "main"));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  heartbeat: defineAction({
    description: "Marks this game session as online for the game website's live player indicator and returns how many players are online now.",
    request: z.object({
      sessionId: z.string().min(4).max(80),
      heroName: z.string().max(40),
      classId: z.string().max(40),
      zone: z.number().int().min(1).max(12),
      towerBest: z.number().int().min(0).max(100000),
    }),
    response: z.object({ online: z.number(), serverTime: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db.select().from(schema.presence)
        .where(eq(schema.presence.sessionId, args.sessionId)).limit(1);
      if (existing[0]) {
        await db.update(schema.presence).set({
          heroName: args.heroName, classId: args.classId,
          zone: args.zone, towerBest: args.towerBest, lastSeen: now,
        }).where(eq(schema.presence.sessionId, args.sessionId));
      } else {
        await db.insert(schema.presence).values({
          sessionId: args.sessionId, heroName: args.heroName,
          classId: args.classId, zone: args.zone,
          towerBest: args.towerBest, lastSeen: now,
        });
      }
      // úklid starých relací (starší než den), ať tabulka neroste
      await db.delete(schema.presence)
        .where(lt(schema.presence.lastSeen, new Date(now.getTime() - 24 * 3600 * 1000)));
      const cutoff = new Date(now.getTime() - 90 * 1000);
      const rows = await db.select({ n: sql<number>`count(*)` })
        .from(schema.presence).where(gte(schema.presence.lastSeen, cutoff));
      return { online: Number(rows[0]?.n ?? 1), serverTime: now.toISOString() };
    },
  }),

  submitRecord: defineAction({
    description: "Submits the player's best records (tower floor, zone, level, prestiges, play time and more) to the game website leaderboards; stored values only ever grow.",
    request: z.object({
      playerId: z.string().min(4).max(80),
      heroName: z.string().max(40),
      classId: z.string().max(40),
      difficulty: z.enum(["normal", "hardcore"]),
      towerBest: z.number().int().min(0).max(100000),
      highestZone: z.number().int().min(1).max(12),
      bestLevel: z.number().int().min(1).max(200),
      prestiges: z.number().int().min(0).max(100000),
      eclipses: z.number().int().min(0).max(100000),
      dawnbreaks: z.number().int().min(0).max(100000),
      kills: z.number().int().min(0).max(2000000000),
      bossKills: z.number().int().min(0).max(2000000000),
      playSec: z.number().int().min(0).max(2000000000),
      dailyBest: z.number().int().min(0).max(2000000000),
      bestCombo: z.number().int().min(0).max(1000000),
      challengeWins: z.number().int().min(0).max(1000000),
      expeditionsDone: z.number().int().min(0).max(1000000),
      echoes: z.number().int().min(0).max(100000),
      firstPlayedAt: z.number().int().min(0).max(4102444800000),
    }),
    response: z.object({ ok: z.boolean(), updatedAt: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const existing = await db.select().from(schema.records)
        .where(eq(schema.records.playerKey, args.playerId)).limit(1);
      const prev = existing[0];
      const max = (a: number, b: number | undefined) => Math.max(a, b ?? 0);
      const values = {
        heroName: args.heroName || prev?.heroName || "",
        classId: args.classId,
        difficulty: args.difficulty,
        towerBest: max(args.towerBest, prev?.towerBest),
        highestZone: max(args.highestZone, prev?.highestZone),
        bestLevel: max(args.bestLevel, prev?.bestLevel),
        prestiges: max(args.prestiges, prev?.prestiges),
        eclipses: max(args.eclipses, prev?.eclipses),
        dawnbreaks: max(args.dawnbreaks, prev?.dawnbreaks),
        kills: max(args.kills, prev?.kills),
        bossKills: max(args.bossKills, prev?.bossKills),
        playSec: max(args.playSec, prev?.playSec),
        dailyBest: max(args.dailyBest, prev?.dailyBest),
        // 1.1.0: bestCombo je nejlepší combo level 1..10. Starý záznam
        // streaku (>10) se jednorázově nahradí novou hodnotou.
      bestCombo: prev && prev.bestCombo > 10
        ? Math.min(10, Math.max(1, args.bestCombo))
        : Math.min(10, Math.max(1, args.bestCombo, prev?.bestCombo ?? 1)),
        challengeWins: max(args.challengeWins, prev?.challengeWins),
        expeditionsDone: max(args.expeditionsDone, prev?.expeditionsDone),
        echoes: max(args.echoes, prev?.echoes),
        firstPlayedAt: prev?.firstPlayedAt
          ?? (args.firstPlayedAt > 0 ? new Date(args.firstPlayedAt) : now),
        updatedAt: now,
      };
      if (prev) {
        await db.update(schema.records).set(values)
          .where(eq(schema.records.playerKey, args.playerId));
      } else {
        await db.insert(schema.records).values({ playerKey: args.playerId, ...values });
      }
      ctx.invalidateQueries();
      return { ok: true, updatedAt: now.toISOString() };
    },
  }),

  webStats: defineAction({
    description: "Returns live website statistics: players online now, total heroes, community totals and the record leaderboards.",
    request: z.object({}),
    response: z.object({
      online: z.number(),
      onlinePlayers: z.array(z.object({
        heroName: z.string(), classId: z.string(),
        zone: z.number(), towerBest: z.number(),
      })),
      totalHeroes: z.number(),
      totals: z.object({
        kills: z.number(), bossKills: z.number(), prestiges: z.number(),
        playSec: z.number(), towerBest: z.number(), expeditionsDone: z.number(),
      }),
      leaderboards: z.array(z.object({
        metric: z.string(),
        entries: z.array(z.object({
          heroName: z.string(), classId: z.string(), difficulty: z.string(),
          value: z.number(), towerBest: z.number(), highestZone: z.number(),
          bestLevel: z.number(), prestiges: z.number(), updatedAt: z.string(),
        })),
      })),
      serverTime: z.string(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const cutoff = new Date(now.getTime() - 90 * 1000);
      const onlineRows = await db.select().from(schema.presence)
        .where(gte(schema.presence.lastSeen, cutoff))
        .orderBy(desc(schema.presence.lastSeen)).limit(24);
      const all = await db.select().from(schema.records)
        .orderBy(desc(schema.records.updatedAt)).limit(500);
      const totals = {
        kills: 0, bossKills: 0, prestiges: 0,
        playSec: 0, towerBest: 0, expeditionsDone: 0,
      };
      for (const r of all) {
        totals.kills += r.kills;
        totals.bossKills += r.bossKills;
        totals.prestiges += r.prestiges;
        totals.playSec += r.playSec;
        totals.towerBest = Math.max(totals.towerBest, r.towerBest);
        totals.expeditionsDone += r.expeditionsDone;
      }
      const metrics = [
        "towerBest", "highestZone", "bestLevel",
        "prestiges", "kills", "playSec",
      ] as const;
      const leaderboards = metrics.map((metric) => ({
        metric,
        entries: [...all]
          .sort((a, b) => b[metric] - a[metric] || b.towerBest - a.towerBest)
          .slice(0, 10)
          .map((r) => ({
            heroName: r.heroName, classId: r.classId, difficulty: r.difficulty,
            value: r[metric], towerBest: r.towerBest,
            highestZone: r.highestZone, bestLevel: r.bestLevel,
            prestiges: r.prestiges, updatedAt: r.updatedAt.toISOString(),
          })),
      }));
      return {
        online: onlineRows.length,
        onlinePlayers: onlineRows.map((r) => ({
          heroName: r.heroName, classId: r.classId,
          zone: r.zone, towerBest: r.towerBest,
        })),
        totalHeroes: all.length,
        totals,
        leaderboards,
        serverTime: now.toISOString(),
      };
    },
  }),

  chatList: defineAction({
    description: "Returns the latest online chat messages for all players in this space plus how many players are online now.",
    request: z.object({ afterId: z.number().int().min(0).max(2000000000).default(0) }),
    response: z.object({
      messages: z.array(z.object({
        id: z.number(), senderId: z.string(), heroName: z.string(),
        classId: z.string(), zone: z.number(), body: z.string(),
        createdAt: z.string(),
      })),
      online: z.number(),
      serverTime: z.string(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const now = new Date();
      const rows = args.afterId > 0
        ? await db.select().from(schema.chatMessages)
            .where(sql`${schema.chatMessages.id} > ${args.afterId}`)
            .orderBy(schema.chatMessages.id).limit(100)
        : (await db.select().from(schema.chatMessages)
            .orderBy(desc(schema.chatMessages.id)).limit(50)).reverse();
      const cutoff = new Date(now.getTime() - 90 * 1000);
      const onlineRows = await db.select({ n: sql<number>`count(*)` })
        .from(schema.presence).where(gte(schema.presence.lastSeen, cutoff));
      return {
        messages: rows.map((r) => ({
          id: r.id, senderId: senderHash(r.playerKey), heroName: r.heroName,
          classId: r.classId, zone: r.zone, body: r.body,
          createdAt: r.createdAt.toISOString(),
        })),
        online: Number(onlineRows[0]?.n ?? 0),
        serverTime: now.toISOString(),
      };
    },
  }),

  chatSend: defineAction({
    description: "Posts one message to the shared online chat of all players in this space; rate-limited against spam.",
    request: z.object({
      playerId: z.string().min(4).max(80),
      heroName: z.string().max(40),
      classId: z.string().max(40),
      zone: z.number().int().min(1).max(12),
      body: z.string().min(1).max(240),
    }),
    response: z.object({
      ok: z.boolean(),
      reason: z.enum(["ok", "too_fast", "duplicate", "empty"]),
      message: z.object({
        id: z.number(), senderId: z.string(), heroName: z.string(),
        classId: z.string(), zone: z.number(), body: z.string(),
        createdAt: z.string(),
      }).nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const body = args.body.trim().slice(0, 240);
      if (!body) return { ok: false, reason: "empty" as const, message: null };
      const now = new Date();
      const recent = await db.select().from(schema.chatMessages)
        .where(eq(schema.chatMessages.playerKey, args.playerId))
        .orderBy(desc(schema.chatMessages.id)).limit(3);
      const last = recent[0];
      if (last && now.getTime() - last.createdAt.getTime() < 2000) {
        return { ok: false, reason: "too_fast" as const, message: null };
      }
      if (recent.some((r) => r.body === body
        && now.getTime() - r.createdAt.getTime() < 60 * 1000)) {
        return { ok: false, reason: "duplicate" as const, message: null };
      }
      const inserted = await db.insert(schema.chatMessages).values({
        playerKey: args.playerId, heroName: args.heroName,
        classId: args.classId, zone: args.zone, body, createdAt: now,
      }).returning();
      const row = inserted[0];
      // úklid: nech posledních 500 zpráv
      await db.delete(schema.chatMessages).where(sql`${schema.chatMessages.id} NOT IN (SELECT id FROM chat_messages ORDER BY id DESC LIMIT 500)`);
      ctx.invalidateQueries();
      return {
        ok: true, reason: "ok" as const,
        message: row ? {
          id: row.id, senderId: senderHash(row.playerKey), heroName: row.heroName,
          classId: row.classId, zone: row.zone, body: row.body,
          createdAt: row.createdAt.toISOString(),
        } : null,
      };
    },
  }),
} satisfies ActionsModule;
