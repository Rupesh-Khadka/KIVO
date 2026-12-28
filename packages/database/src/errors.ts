/** True for a Postgres unique violation (SQLSTATE 23505) anywhere in the cause chain. */
export function isUniqueViolation(error: unknown): boolean {
  for (
    let e = error;
    e && typeof e === "object";
    e = (e as { cause?: unknown }).cause
  ) {
    const { sqlState, code } = e as { sqlState?: unknown; code?: unknown };
    if (sqlState === "23505" || code === "23505") return true;
  }
  return false;
}
