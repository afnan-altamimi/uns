/** Client-safe date helpers (no schema imports, so they stay tiny in bundles). */
export const isLive = (x: { from?: string; to?: string }, today: string) => (!x.from || x.from <= today) && (!x.to || today <= x.to);

/** Today as YYYY-MM-DD in the visitor's local time. */
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
