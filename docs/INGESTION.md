# Dynasty — Data Ingestion (Phase 2)

This describes how to load the existing `data.json` dataset into the new **families/people** tables using Drizzle + MySQL.

The goal is to move gradually from a static JSON dataset to a real, queryable knowledge graph without breaking the current UI.

---

## Prerequisites

- A reachable MySQL database
- `DATABASE_URL` set in your `.env` (same value used for Drizzle + the server)
- Drizzle migrations applied:

```bash
npm run db:push
```

This will generate and apply migrations for:

- `families`
- `people`
- `sources`
- `relationships`
- `relationship_evidence`

---

## Ingesting `data.json` into the DB

Script: `scripts/ingest-from-data-json.ts`  
NPM script: `npm run db:ingest`

### What the script does

1. **Loads** `data.json` from the project root.
2. For each family:
   - Generates a stable `slug` from `family_name`.
   - Inserts or updates a row in `families` with:
     - `slug`
     - `name`
     - `domainFocus = "Bollywood"`
3. For each member in that family:
   - Builds a `slug` based on `family.slug + member.name`.
   - Infers `roles` from:
     - `profession` (if present)
     - Short `connections[]` strings (e.g., “Director”, “Actor”).
   - Inserts or updates a row in `people` with:
     - `slug`
     - `name`
     - `familyId`
     - `domains = ["Bollywood"]`
     - `roles` (JSON)
     - `aliases = []`
     - `bio` (raw text from `data.json`)

### How to run it

```bash
# 1) Ensure DATABASE_URL is set and migrations are applied
npm run db:push

# 2) Run ingestion
npm run db:ingest
```

The script is **idempotent-ish**:

- Families are upserted by `slug` (name can update).
- People are upserted by `slug` (name/familyId/domains/roles/bio update).

---

## What is *not* ingested yet

- **Relationships**: Phase 2 keeps relationships in the static graph (client) while we design a more reliable mapping from `connections[]` into typed `relationships` + `relationship_evidence`.
- **Sources**: The current dataset has no explicit citations, so `sources` and `relationship_evidence` are left empty for now.

These will be addressed in a later Phase 2.5+ once you:

- Either add structured source information
- Or manually curate high-value relationships in the admin interface

---

## Safety & rollback

The ingestion script only **inserts/updates** `families` and `people`. It does **not** delete rows.

If you need a full reset during experimentation:

```sql
TRUNCATE TABLE relationship_evidence;
TRUNCATE TABLE relationships;
TRUNCATE TABLE people;
TRUNCATE TABLE families;
```

Then re-run:

```bash
npm run db:ingest
```

