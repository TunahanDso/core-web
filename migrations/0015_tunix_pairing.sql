CREATE TABLE tunix_pairing (
  member_id TEXT PRIMARY KEY REFERENCES portal_members(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL
);
