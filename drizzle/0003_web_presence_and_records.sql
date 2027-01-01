CREATE TABLE `presence` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`session_id` text NOT NULL,
	`hero_name` text DEFAULT '' NOT NULL,
	`class_id` text DEFAULT '' NOT NULL,
	`zone` integer DEFAULT 1 NOT NULL,
	`tower_best` integer DEFAULT 0 NOT NULL,
	`last_seen` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `presence_session_id_unique` ON `presence` (`session_id`);
--> statement-breakpoint
CREATE TABLE `records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_key` text NOT NULL,
	`hero_name` text DEFAULT '' NOT NULL,
	`class_id` text DEFAULT '' NOT NULL,
	`difficulty` text DEFAULT 'normal' NOT NULL,
	`tower_best` integer DEFAULT 0 NOT NULL,
	`highest_zone` integer DEFAULT 1 NOT NULL,
	`best_level` integer DEFAULT 1 NOT NULL,
	`prestiges` integer DEFAULT 0 NOT NULL,
	`eclipses` integer DEFAULT 0 NOT NULL,
	`dawnbreaks` integer DEFAULT 0 NOT NULL,
	`kills` integer DEFAULT 0 NOT NULL,
	`boss_kills` integer DEFAULT 0 NOT NULL,
	`play_sec` integer DEFAULT 0 NOT NULL,
	`daily_best` integer DEFAULT 0 NOT NULL,
	`best_combo` integer DEFAULT 0 NOT NULL,
	`challenge_wins` integer DEFAULT 0 NOT NULL,
	`expeditions_done` integer DEFAULT 0 NOT NULL,
	`echoes` integer DEFAULT 0 NOT NULL,
	`first_played_at` integer,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `records_player_key_unique` ON `records` (`player_key`);
