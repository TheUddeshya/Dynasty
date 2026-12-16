import { useEffect, useMemo, useState } from "react";
import type { Domain, DynastyData, Family, Person, GraphNode, GraphLink, RawFamily } from "./types";
import { slugify } from "@/shared/lib/slug";

// Neon styling helper for graph nodes
export function getNodeColor(profession: string): string {
  const p = (profession || "").toLowerCase();
  if (p.includes("actor") || p.includes("actress")) return "#06b6d4"; // Vibrant Cyan
  if (p.includes("director")) return "#fbbf24"; // Sunshine Amber / Gold
  if (p.includes("producer")) return "#d946ef"; // Neon Pink / Fuchsia
  if (p.includes("singer") || p.includes("music") || p.includes("composer")) return "#10b981"; // Emerald Green
  if (p.includes("politician") || p.includes("politics")) return "#ef4444"; // Crimson Red
  return "#6366f1"; // Royal Indigo / Default
}

export const NODE_COLOR_LEGEND = [
  { color: "#06b6d4", label: "Actors/Actresses" },
  { color: "#fbbf24", label: "Directors" },
  { color: "#d946ef", label: "Producers" },
  { color: "#10b981", label: "Singers/Music" },
  { color: "#ef4444", label: "Politicians" },
  { color: "#6366f1", label: "Others" },
] as const;

function inferRoles(connections: string[] | undefined) {
  if (!connections) return [];
  const roleLike = connections
    .map(s => s.trim())
    .filter(Boolean)
    .filter(s => !/\b(of|to|by|with)\b/i.test(s))
    .filter(s => s.length <= 24);

  const seen = new Set<string>();
  const roles: string[] = [];
  for (const r of roleLike) {
    const normalized = r.replace(/\s+/g, " ").trim();
    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    roles.push(normalized);
  }
  return roles;
}

function domainForNow(): Domain[] {
  return ["Bollywood"];
}

function uniqueSlug(base: string, used: Set<string>) {
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  let i = 2;
  while (used.has(`${base}-${i}`)) i++;
  const next = `${base}-${i}`;
  used.add(next);
  return next;
}

function normalize(raw: RawFamily[]): DynastyData {
  const usedFamilySlugs = new Set<string>();
  const usedPersonSlugsByFamily: Record<string, Set<string>> = {};

  const families: Family[] = [];
  const people: Person[] = [];

  // Step 1: Normalize families and people
  for (const rf of raw) {
    const familyBase = slugify(rf.family_name || "family");
    const familySlug = uniqueSlug(familyBase || "family", usedFamilySlugs);
    const familyId = `fam_${familySlug}`;
    usedPersonSlugsByFamily[familyId] = new Set<string>();

    const memberIds: string[] = [];
    for (const m of rf.members ?? []) {
      const personBase = slugify(m.name || "person");
      const personSlug = uniqueSlug(personBase || "person", usedPersonSlugsByFamily[familyId]);
      const personId = `per_${familySlug}_${personSlug}`;

      const rolesFromProfession = m.profession?.trim() ? [m.profession.trim()] : [];
      const roles = rolesFromProfession.length > 0 ? rolesFromProfession : inferRoles(m.connections);

      people.push({
        id: personId,
        slug: personId,
        name: m.name,
        familyId,
        familyName: rf.family_name,
        domains: domainForNow(),
        roles,
        bio: m.bio?.trim() || undefined,
        mentionsRaw: (m.connections ?? []).filter(Boolean),
      });
      memberIds.push(personId);
    }

    families.push({
      id: familyId,
      slug: familyId,
      name: rf.family_name,
      domains: domainForNow(),
      memberIds,
    });
  }

  const familyById: Record<string, Family> = {};
  const personById: Record<string, Person> = {};
  const peopleByFamilyId: Record<string, Person[]> = {};

  for (const f of families) {
    familyById[f.id] = f;
    peopleByFamilyId[f.id] = [];
  }
  for (const p of people) {
    personById[p.id] = p;
    (peopleByFamilyId[p.familyId] ??= []).push(p);
  }
  for (const familyId of Object.keys(peopleByFamilyId)) {
    peopleByFamilyId[familyId].sort((a, b) => a.name.localeCompare(b.name));
  }

  // Step 2: Build D3 Graph Nodes
  const nodes: GraphNode[] = people.map(p => ({
    id: p.id,
    name: p.name,
    profession: p.roles[0] || "Other",
    bio: p.bio,
    connections: p.mentionsRaw,
    family: p.familyName,
    familyId: p.familyId,
    val: 6,
    color: getNodeColor(p.roles[0] || ""),
  }));

  // Step 3: Build D3 Graph Links
  const links: GraphLink[] = [];

  // 3a. Intra-family linkages
  for (const f of families) {
    const mIds = f.memberIds;
    for (let i = 0; i < mIds.length; i++) {
      for (let j = i + 1; j < mIds.length; j++) {
        links.push({
          source: mIds[i],
          target: mIds[j],
          type: "family",
          strength: 0.3,
          color: "rgba(255, 255, 255, 0.15)", // Light frosted link
        });
      }
    }
  }

  // 3b. Cross-family connections
  for (const p of people) {
    for (const conn of p.mentionsRaw) {
      const connLower = conn.toLowerCase();
      // Look for a target person whose name is mentioned
      for (const target of people) {
        if (target.id === p.id) continue;
        const targetNameLower = target.name.toLowerCase();
        if (connLower.includes(targetNameLower) || targetNameLower.includes(connLower)) {
          // Prevent duplicates
          const exists = links.some(
            l =>
              (l.source === p.id && l.target === target.id) ||
              (l.source === target.id && l.target === p.id)
          );
          if (!exists) {
            links.push({
              source: p.id,
              target: target.id,
              type: "relationship",
              strength: 0.7,
              color: "rgba(99, 102, 241, 0.4)", // Indigo relationship link
              relationship: conn,
            });
          }
        }
      }
    }
  }

  return {
    families: families.sort((a, b) => a.name.localeCompare(b.name)),
    people: people.sort((a, b) => a.name.localeCompare(b.name)),
    familyById,
    personById,
    peopleByFamilyId,
    graphData: { nodes, links },
  };
}

export function useDynastyData() {
  const [raw, setRaw] = useState<RawFamily[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/data.json");
        if (!res.ok) throw new Error(`Failed to load dataset (${res.status})`);
        const json = (await res.json()) as RawFamily[];
        if (cancelled) return;
        setRaw(json);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load dataset");
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const data = useMemo(() => (raw ? normalize(raw) : null), [raw]);

  return { data, loading, error };
}
