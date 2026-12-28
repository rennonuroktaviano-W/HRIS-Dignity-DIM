import "server-only";
import mysql, {
  type Pool,
  type PoolConnection,
  type ResultSetHeader,
  type RowDataPacket,
} from "mysql2/promise";
import { connectionOptions } from "./db-options.mjs";

type Value = string | number | boolean | Date | Buffer | null;
type Runner = Pool | PoolConnection;

// Disimpan di globalThis agar `next dev` tidak membuka koneksi baru terus.
const store = globalThis as { hrisPool?: Pool };

function pool(): Pool {
  store.hrisPool ??= mysql.createPool({
    ...connectionOptions(process.env),
    connectionLimit: 10,
    maxIdle: 2,
    idleTimeout: 60_000,
  });
  return store.hrisPool;
}

export async function query<T>(
  sql: string,
  values: Value[] = [],
  runner: Runner = pool(),
): Promise<T[]> {
  const [rows] = await runner.execute<RowDataPacket[]>(sql, values);
  return rows as T[];
}

export async function execute(
  sql: string,
  values: Value[] = [],
  runner: Runner = pool(),
): Promise<ResultSetHeader> {
  const [result] = await runner.execute<ResultSetHeader>(sql, values);
  return result;
}

export async function transaction<T>(
  action: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await pool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await action(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export function isDuplicate(error: unknown): boolean {
  return (error as { code?: string })?.code === "ER_DUP_ENTRY";
}
