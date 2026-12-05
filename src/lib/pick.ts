function getPath(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const seg of path.split(".")) {
    if (cur === null || cur === undefined || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[seg];
  }
  return cur;
}

/** First truthy-ish value found across candidate field paths. */
export function text(obj: unknown, ...paths: string[]): string {
  for (const p of paths) {
    const v = getPath(obj, p);
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

/** First defined number found across candidate field paths. */
export function num(obj: unknown, ...paths: string[]): number {
  for (const p of paths) {
    const v = getPath(obj, p);
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const parsed = Number(v);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return 0;
}

/** First array found across candidate field paths. */
export function list(obj: unknown, ...paths: string[]): unknown[] {
  for (const p of paths) {
    const v = getPath(obj, p);
    if (Array.isArray(v)) return v;
  }
  return [];
}

/** Pick a nested object by trying multiple paths. */
export function pick(obj: unknown, ...paths: string[]): unknown {
  for (const p of paths) {
    const v = getPath(obj, p);
    if (v !== null && v !== undefined && typeof v === "object") return v;
  }
  return undefined;
}
