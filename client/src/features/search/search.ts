import type { DynastyData, Family, Person } from "@/features/data/types";

export type SearchResult =
  | { type: "person"; person: Person }
  | { type: "family"; family: Family };

export function searchAll(data: DynastyData, q: string, limit = 30): SearchResult[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];

  const personMatches: SearchResult[] = [];
  for (const p of data.people) {
    const hay = `${p.name} ${p.familyName} ${p.roles.join(" ")} ${p.domains.join(" ")}`.toLowerCase();
    if (!hay.includes(query)) continue;
    personMatches.push({ type: "person", person: p });
    if (personMatches.length >= limit) break;
  }

  const familyMatches: SearchResult[] = [];
  for (const f of data.families) {
    const hay = `${f.name} ${f.domains.join(" ")}`.toLowerCase();
    if (!hay.includes(query)) continue;
    familyMatches.push({ type: "family", family: f });
    if (familyMatches.length >= Math.max(10, Math.floor(limit / 3))) break;
  }

  // Simple ordering: people first, then families. (We can add ranking later.)
  return [...personMatches, ...familyMatches].slice(0, limit);
}

