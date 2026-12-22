/**
 * A daily game's records in the player's own browser, one key a day under the
 * game's prefix. Anything in storage could have been left by an older version
 * or by hand, so a record is only taken if `read` takes it.
 */
export function dayStore<R>(prefix: string, read: (value: unknown) => R | null) {
  const parse = (raw: string | null) => {
    try {
      return raw ? read(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  };
  return {
    load(day: number): R | null {
      try {
        return parse(window.localStorage.getItem(prefix + day));
      } catch {
        return null;
      }
    },
    save(day: number, record: R) {
      try {
        window.localStorage.setItem(prefix + day, JSON.stringify(record));
      } catch {}
    },
    /** Every day's record in storage, keyed by day, for the server to mark. */
    stored(): Record<string, R> {
      const days: Record<string, R> = {};
      try {
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (!key?.startsWith(prefix)) continue;
          const record = parse(window.localStorage.getItem(key));
          if (record !== null) days[key.slice(prefix.length)] = record;
        }
      } catch {}
      return days;
    },
  };
}
