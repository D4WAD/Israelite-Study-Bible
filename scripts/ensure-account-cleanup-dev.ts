// Development-only, additive reconciliation for task merges. Production schema
// is applied by Publish; never call this from application startup or builds.
import { pool } from "../artifacts/api-server/src/db";
if (process.env.NODE_ENV === "production") throw new Error("Development schema reconciliation only");
try {
  await pool.query(`CREATE TABLE IF NOT EXISTS media_file_cleanup (
    id serial PRIMARY KEY,user_id varchar,category text NOT NULL,filename text NOT NULL,
    remote boolean NOT NULL DEFAULT false,pending boolean NOT NULL DEFAULT false,
    attempts integer NOT NULL DEFAULT 0,last_error text,
    next_attempt_at timestamptz NOT NULL DEFAULT now());
    CREATE UNIQUE INDEX IF NOT EXISTS media_file_cleanup_file_unique ON media_file_cleanup(category,filename);
    CREATE INDEX IF NOT EXISTS media_file_cleanup_pending_idx ON media_file_cleanup(pending,next_attempt_at)`);
} finally { await pool.end(); }
