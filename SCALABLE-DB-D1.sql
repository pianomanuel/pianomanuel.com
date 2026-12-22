-- USS-NIMITZ-FURY scalable DB, D1 MAIN (SQLite). Schema only, no rows/secrets.
-- Silos: bridge (public clean) / tts (private gated). Users: Robert, Eve.
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, name TEXT, role TEXT); -- robert/captain, eve/xo
CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, kind TEXT, name TEXT, status TEXT);
-- kind: jira confluence github gmail outlook drive calendar meta_ai media site
CREATE TABLE IF NOT EXISTS source_records(id TEXT PRIMARY KEY, source_id TEXT, external_id TEXT,
  silo TEXT CHECK(silo IN('bridge','tts')), visibility TEXT CHECK(visibility IN('public','private','gated')),
  title TEXT, url TEXT, tags TEXT, occurred_at TEXT, ingested_at TEXT, hash TEXT,
  UNIQUE(source_id,external_id));
CREATE INDEX IF NOT EXISTS ix_sr_time ON source_records(occurred_at);
CREATE INDEX IF NOT EXISTS ix_sr_silo ON source_records(silo,visibility);
CREATE TABLE IF NOT EXISTS life_nodes(id TEXT PRIMARY KEY, parent_id TEXT, path TEXT, -- /music/organ/...
  column_name TEXT CHECK(column_name IN('music','engineering','family','faith','command')),
  title TEXT, year INTEGER, visibility TEXT DEFAULT 'public');
CREATE TABLE IF NOT EXISTS crew_members(id TEXT PRIMARY KEY, name TEXT, role TEXT, deck TEXT);
-- original names only, no copyright/likeness
CREATE TABLE IF NOT EXISTS life_node_crew(life_node_id TEXT, crew_id TEXT, PRIMARY KEY(life_node_id,crew_id));
CREATE TABLE IF NOT EXISTS memory_bits(id TEXT PRIMARY KEY, life_node_id TEXT, owner_id TEXT,
  kind TEXT, title TEXT, body_ref TEXT, -- body only in gated store when private
  visibility TEXT, created_at TEXT, source_record_id TEXT);
CREATE TABLE IF NOT EXISTS conversations(id TEXT PRIMARY KEY, source_record_id TEXT,
  jira_key TEXT, confluence_url TEXT, github_ref TEXT, db_tag TEXT, status TEXT, verified_at TEXT);
CREATE TABLE IF NOT EXISTS exchange_mail_index(id TEXT PRIMARY KEY, message_id TEXT UNIQUE,
  thread_id TEXT, direction TEXT, subject TEXT, sent_at TEXT, jira_key TEXT, sync_state TEXT);
-- Exchange service stays Microsoft; D1 holds index/sync only.
CREATE TABLE IF NOT EXISTS predictions(id TEXT PRIMARY KEY, kind TEXT, -- memory_prompt deck reminder backlog
  target_ref TEXT, confidence REAL, rationale TEXT, created_at TEXT, expires_at TEXT, status TEXT);
CREATE TABLE IF NOT EXISTS prediction_inputs(prediction_id TEXT, source_record_id TEXT, weight REAL,
  PRIMARY KEY(prediction_id,source_record_id));
CREATE TABLE IF NOT EXISTS prediction_feedback(prediction_id TEXT, user_id TEXT, answer TEXT, at TEXT,
  PRIMARY KEY(prediction_id,user_id));
CREATE TABLE IF NOT EXISTS connector_sync(source_id TEXT PRIMARY KEY, cursor TEXT, last_run TEXT, state TEXT);
CREATE TABLE IF NOT EXISTS sync_outbox(id TEXT PRIMARY KEY, entity TEXT, entity_id TEXT,
  op TEXT, rowversion INTEGER, payload_hash TEXT, created_at TEXT, acked_at TEXT);
CREATE TABLE IF NOT EXISTS audit_log(id TEXT PRIMARY KEY, user_id TEXT, action TEXT, ref TEXT, at TEXT);
