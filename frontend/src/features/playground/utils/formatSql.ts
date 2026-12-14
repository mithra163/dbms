const CLAUSE_BREAKS = [
  "LEFT OUTER JOIN",
  "FULL OUTER JOIN",
  "RIGHT JOIN",
  "INNER JOIN",
  "LEFT JOIN",
  "CROSS JOIN",
  "ORDER BY",
  "GROUP BY",
  "UNION ALL",
  "SELECT",
  "FROM",
  "WHERE",
  "HAVING",
  "LIMIT",
  "OFFSET",
  "VALUES",
  "SET",
  "UNION",
  "INTERSECT",
  "EXCEPT",
];

/**
 * Lightweight SQL formatter that places major SQL clauses on clean lines
 * while keeping single-quoted string literals untouched.
 */
export function formatSqlQuery(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const segments: string[] = [];
  let current = "";
  let inSingle = false;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === "'") {
      if (inSingle && trimmed[i + 1] === "'") {
        current += "''";
        i += 1;
        continue;
      }
      if (inSingle) {
        segments.push(current + "'");
        current = "";
        inSingle = false;
      } else {
        if (current) segments.push(current);
        current = "'";
        inSingle = true;
      }
    } else {
      current += ch;
    }
  }
  if (current) segments.push(current);

  const formatted = segments
    .map((seg) => {
      if (seg.startsWith("'")) return seg;
      let normalized = seg.replace(/\s+/g, " ");
      for (const clause of CLAUSE_BREAKS) {
        const pattern = new RegExp(`\\b${clause}\\b`, "gi");
        normalized = normalized.replace(pattern, `\n${clause}`);
      }
      return normalized;
    })
    .join("");

  return formatted
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}
