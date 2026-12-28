import "server-only";
import { query } from "./db";

export function listHolidays(companyId: number, start: string, end: string) {
  return query<{ date: string; name: string }>(
    `SELECT holiday_on AS date, name FROM holidays
     WHERE company_id = ? AND holiday_on BETWEEN ? AND ? ORDER BY holiday_on`,
    [companyId, start, end],
  );
}
