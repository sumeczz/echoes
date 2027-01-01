CREATE TABLE chat_messages (
  id integer PRIMARY KEY AUTOINCREMENT,
  player_key text NOT NULL,
  hero_name text NOT NULL DEFAULT '',
  class_id text NOT NULL DEFAULT '',
  zone integer NOT NULL DEFAULT 1,
  body text NOT NULL,
  created_at integer NOT NULL
);
