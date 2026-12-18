CREATE TABLE IF NOT EXISTS letters (
 id INTEGER PRIMARY KEY,
 received_at TEXT NOT NULL,
 visitor_id TEXT NOT NULL,
 device TEXT, browser TEXT, country TEXT, ray_id TEXT,
 nickname TEXT NOT NULL,
 message TEXT NOT NULL
);
CREATE VIEW IF NOT EXISTS inbox AS
SELECT id, datetime(received_at,'+8 hours') AS beijing_time, visitor_id, ray_id, device,browser,country,nickname,message
FROM letters ORDER BY id DESC;
CREATE INDEX IF NOT EXISTS sender_history ON letters(visitor_id,received_at);
CREATE TABLE IF NOT EXISTS muted(visitor_id TEXT PRIMARY KEY, until_utc TEXT NOT NULL);
CREATE TRIGGER IF NOT EXISTS reject_spam BEFORE INSERT ON letters
WHEN EXISTS(SELECT 1 FROM muted WHERE visitor_id=NEW.visitor_id AND until_utc>NEW.received_at)
 OR EXISTS(SELECT 1 FROM letters WHERE visitor_id=NEW.visitor_id
 AND received_at>=strftime('%Y-%m-%dT%H:%M:%fZ',NEW.received_at,'-10 minutes')
 AND (message=NEW.message OR received_at>=strftime('%Y-%m-%dT%H:%M:%fZ',NEW.received_at,'-15 seconds')))
 OR (SELECT count(*) FROM letters WHERE visitor_id=NEW.visitor_id
 AND received_at>=strftime('%Y-%m-%dT%H:%M:%fZ',NEW.received_at,'-1 hour'))>=10
BEGIN SELECT RAISE(IGNORE); END;
