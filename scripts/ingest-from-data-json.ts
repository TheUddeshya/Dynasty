import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { getDb } from "../server/db";
import { families, people, type InsertDbFamily, type InsertDbPerson } from "../drizzle/schema";
import { eq } from "drizzle-orm";

type RawMember = {
  name: string;
  profession: string;
  bio: string;
  connections: string[];
};

type RawFamily = {
  family_name: string;
  members: RawMember[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

function inferRoles(member: RawMember): string[] {
  const roles: string[] = [];
  if (member.profession && member.profession.trim()) {
    roles.push(member.profession.trim());
  }
  for (const c of member.connections ?? []) {
    const text = c.trim();
    if (!text) continue;
    if (/\b(of|to|by|with)\b/i.test(text)) continue;
    if (text.length > 24) continue;
    if (!roles.includes(text)) roles.push(text);
  }
  return roles;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("[ingest] DATABASE_URL is not set. Aborting.");
    process.exit(1);
  }

  const db = await getDb();
  if (!db) {
    console.error("[ingest] Unable to connect to database. Aborting.");
    process.exit(1);
  }

  const dataPath = path.resolve(__dirname, "..", "data.json");
  if (!fs.existsSync(dataPath)) {
    console.error(`[ingest] data.json not found at ${dataPath}`);
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(dataPath, "utf8")) as RawFamily[];
  console.log(`[ingest] Loaded ${raw.length} families from data.json`);

  const usedFamilySlugs = new Set<string>();

  for (const rf of raw) {
    const baseSlug = slugify(rf.family_name || "family");
    let slug = baseSlug || "family";
    let i = 2;
    while (usedFamilySlugs.has(slug)) {
      slug = `${baseSlug}-${i++}`;
    }
    usedFamilySlugs.add(slug);

    const familyValues: InsertDbFamily = {
      slug,
      name: rf.family_name,
      domainFocus: "Bollywood",
    };

    const [familyRow] = await db
      .insert(families)
      .values(familyValues)
      .onDuplicateKeyUpdate({ set: { name: rf.family_name } })
      .$returningId();

    const familyId = familyRow.id;

    for (const member of rf.members ?? []) {
      const personSlug = `${slug}-${slugify(member.name || "person") || "person"}`;
      const existing = await db
        .select()
        .from(people)
        .where(eq(people.slug, personSlug))
        .limit(1);

      const domains = JSON.stringify(["Bollywood"]);
      const roles = JSON.stringify(inferRoles(member));
      const aliases = JSON.stringify([]);

      const personValues: InsertDbPerson = {
        slug: personSlug,
        name: member.name,
        familyId,
        domains,
        roles,
        aliases,
        bio: member.bio,
      };

      if (existing.length === 0) {
        await db.insert(people).values(personValues);
      } else {
        await db
          .update(people)
          .set({
            name: member.name,
            familyId,
            domains,
            roles,
            bio: member.bio,
          })
          .where(eq(people.slug, personSlug));
      }
    }
  }

  console.log("[ingest] Done.");
}

main().catch(err => {
  console.error("[ingest] Unexpected error:", err);
  process.exit(1);
});

