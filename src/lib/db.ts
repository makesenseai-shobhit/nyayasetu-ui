import { Pool, PoolClient } from "pg";

declare global {
  var __legalUiPgPool: Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Copy .env.example to .env.local and run `npm run db:migrate`."
    );
  }

  if (!global.__legalUiPgPool) {
    const useSsl = process.env.DATABASE_SSL === "true";
    global.__legalUiPgPool = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return global.__legalUiPgPool;
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function checkDbHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  mode: "supabase_ssl" | "local_postgres" | "unconfigured";
  latencyMs: number | null;
  schemaReady: boolean;
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      mode: "unconfigured",
      latencyMs: null,
      schemaReady: false,
      error: "DATABASE_URL missing in environment (.env.local).",
    };
  }

  const mode = process.env.DATABASE_SSL === "true" ? "supabase_ssl" : "local_postgres";
  const start = Date.now();
  try {
    const pool = getPool();
    await pool.query("SELECT 1");
    const tableCheck = await pool.query<{ exists: boolean }>(
      "SELECT to_regclass('public.profiles') IS NOT NULL AS exists"
    );
    return {
      configured: true,
      connected: true,
      mode,
      latencyMs: Date.now() - start,
      schemaReady: Boolean(tableCheck.rows[0]?.exists),
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      mode,
      latencyMs: Date.now() - start,
      schemaReady: false,
      error: err instanceof Error ? err.message : "Database connection failed",
    };
  }
}
