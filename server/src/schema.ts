import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const saves = sqliteTable("saves", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slot: text("slot").notNull().unique(),
  stateJson: text("state_json").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Přítomnost hráčů pro ukazatel „právě online“ na webu hry (1.0.0).
 * Jeden řádek na herní relaci; online = heartbeat v posledních 90 s. */
export const presence = sqliteTable("presence", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: text("session_id").notNull().unique(),
  heroName: text("hero_name").notNull().default(""),
  classId: text("class_id").notNull().default(""),
  zone: integer("zone").notNull().default(1),
  towerBest: integer("tower_best").notNull().default(0),
  lastSeen: integer("last_seen", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Rekordy hráčů pro web hry (1.0.0): nejlepší výkony jednoho savu.
 * Ukládají se jen maxima – odeslání nikdy rekord nesníží. */
export const records = sqliteTable("records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerKey: text("player_key").notNull().unique(),
  heroName: text("hero_name").notNull().default(""),
  classId: text("class_id").notNull().default(""),
  difficulty: text("difficulty").notNull().default("normal"),
  towerBest: integer("tower_best").notNull().default(0),
  highestZone: integer("highest_zone").notNull().default(1),
  bestLevel: integer("best_level").notNull().default(1),
  prestiges: integer("prestiges").notNull().default(0),
  eclipses: integer("eclipses").notNull().default(0),
  dawnbreaks: integer("dawnbreaks").notNull().default(0),
  kills: integer("kills").notNull().default(0),
  bossKills: integer("boss_kills").notNull().default(0),
  playSec: integer("play_sec").notNull().default(0),
  dailyBest: integer("daily_best").notNull().default(0),
  bestCombo: integer("best_combo").notNull().default(0),
  challengeWins: integer("challenge_wins").notNull().default(0),
  expeditionsDone: integer("expeditions_done").notNull().default(0),
  echoes: integer("echoes").notNull().default(0),
  firstPlayedAt: integer("first_played_at", { mode: "timestamp_ms" }),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Zprávy online chatu hráčů (2.6.0): sdílená místnost prostoru.
 * Historie se průběžně ořezává na posledních 500 zpráv. */
export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerKey: text("player_key").notNull(),
  heroName: text("hero_name").notNull().default(""),
  classId: text("class_id").notNull().default(""),
  zone: integer("zone").notNull().default(1),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
