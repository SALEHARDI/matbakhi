-- الصقه في Cloudflare → D1 → matbakhi → Console واضغط Execute
CREATE TABLE IF NOT EXISTS kv (
  user TEXT NOT NULL,
  key TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user, key)
);
