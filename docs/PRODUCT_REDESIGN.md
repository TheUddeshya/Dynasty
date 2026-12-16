# Dynasty — Product-First Redesign (From Scratch)

## Product framing (what this should become)

**One-line vision**: A modern, source-backed **nepotism + influence + connections information center** that lets anyone answer: “How are these top-level people connected, and what evidence supports it?”

**Positioning**: Not “a force-graph demo”, but a **credible, navigable knowledge base** with shareable pages, high-quality search, and an editorial workflow that prioritizes evidence and clarity.

**Scope strategy**:
- **Today**: Bollywood + everyone directly/indirectly connected (families, collaborators, business ties around the industry).
- **Next**: Expand into **business, politics, entertainment, media**, and other high-power networks.

**North Star outcome**: Users can discover a person/organization/family, understand relationships and influence quickly, and share a canonical link that loads the same context on any device.

**Credibility bar (non-negotiable)**: Every claim is either (a) sourced, (b) clearly labeled as “unverified/rumor” and de-emphasized, or (c) excluded.

**Tone**: Neutral, reference-style. The product explains connections; it does not assign intent or wrongdoing.

---

## Current-state analysis (what exists today)

### What the app does well
- **Fast visual overview**: A single screen combines graph + filters + a detail panel.
- **Simple deployment model**: Client + server, tRPC for type safety.
- **Admin basics**: File upload/list/delete exists (tRPC + Drizzle + storage proxy).

### What’s holding the product back (UX + system)

#### Usability & workflow issues
- **No “page model”**: There are no canonical routes like `/people/:id` or `/families/:id`. Discovery is trapped inside one canvas view, which hurts sharing, re-finding, and SEO.
- **Graph-first is intimidating**: New users see a dense network but not a clear “what should I do next?” path. Search exists, but results are implicit (nodes disappear) rather than explicit (a results list).
- **Filters are hard to reason about**: Multi-select checkboxes work but don’t show “active filter chips” near the content. Clearing/resetting is buried.
- **Details aren’t actionable**: The info panel shows biography + “connections” as raw strings, but you can’t click through to a connected person/family.
- **Inconsistent design language**: `Home` is light/minimal; `AdminDashboard` is a neon gradient “different product”. The app feels stitched together, not designed.

#### Data integrity & correctness issues
- **Static dataset**: `data.json` is the runtime database; the historical ingestion scripts referenced in docs were removed.
- **Relationships are fuzzy-matched**: Cross-family links are inferred by substring matching text in `connections[]`, which will create false positives/negatives and can’t represent relationship types reliably.
- **Missing/empty fields**: `profession` is often empty, yet it drives color legend and filtering.

#### Architecture issues
- **Monolithic UI page**: `client/src/pages/Home.tsx` owns graph rendering, filtering, and content presentation—hard to scale.
- **Admin model is name-based**: Files are tied to `familyMemberName` (string) instead of a stable `personId`, so renames break associations.
- **DB schema doesn’t model the encyclopedia**: Only `users` and `family_files` exist; the core domain (people, families, relationships, works, sources) is missing.

---

## Redesign: information architecture (IA) + core screens

### Primary navigation (top-level)
1. **Explore** (default): guided exploration with search, facets, and an evidence-first overview visualization.
2. **People**: index + filters; person pages.
3. **Families**: dynasties / lineage groups (Bollywood-first, extensible).
4. **Organizations** (future-ready): companies, parties, studios, media houses (starts as “coming soon” if needed).
5. **Stories**: curated narratives (“The Kapoor dynasty: 3 generations of cinema”, “Media families and cross-ownership”).
6. **Admin** (role-gated): entities, relationships, media, sources, review queue.

### Canonical routes (shareable, linkable)
- `/` → Explore (overview)
- `/search?q=...&domain=...&family=...&role=...` → explicit results list + optional viz
- `/people/:personId` → person profile (facts, relationships, media, sources)
- `/families/:familyId` → family profile (tree, key members, timeline)
- `/orgs/:orgId` → organization profile (leadership, ownership, links) (phase 2+)
- `/relationships/path?from=:id&to=:id` → “How are they connected?” (shortest path + explanation)
- `/stories/:storySlug`
- `/admin` (+ subroutes)

### Screen layouts (product-first)

#### 1) Explore (the new “home”)
**Goal**: Make discovery obvious in <10 seconds.

Layout:
- **Top bar**: global search (typeahead), quick actions (“Compare”, “Find connection”, “Random”).
- **Left rail** (collapsible): facets (Domain, Family/Dynasty, Role/Profession, Era/Decade, Geography).
- **Main content**: two tabs
  - **Overview**: simplified visualization (graph/clusters) with “safe defaults”
  - **Results**: ranked list cards (People/Families/Organizations/Works) with inline highlights
- **Right panel**: contextual details drawer when something is selected

Key interactions:
- Search always yields a **list** (never only “hide nodes”).
- Filters show **active chips** above results; one-click removal.
- Selecting a person/family opens the drawer with a “Go to page” CTA.
- Every relationship preview shows **evidence strength** (e.g., “2 sources”, “official record”, “press report”).

#### 2) Person page
**Goal**: Answer “Who is this and how are they connected?”

Sections:
- **Header**: name, roles, family affiliation, hero media, “Share” and “Save”
- **Quick facts**: birth/death, notable works, roles, tags
- **Relationships**: structured edges (spouse, parent, sibling, collaboration)
- **Influence map** (optional but powerful): “connected organizations”, “cross-domain links”
- **Works & collaborations**: filmography-style list + common collaborators
- **Media**: images/documents (from existing file storage)
- **Sources**: citations + confidence indicator per claim

#### 3) Family page
**Goal**: Understand the family structure and influence.

Sections:
- **Family overview**: summary, key figures, geographic roots (optional)
- **Family tree view**: tree layout (not force graph) for clarity
- **Generations**: grouped members by generation/era
- **Network**: cross-family links + “most connected to”
- **Stories**: curated narratives about the family

#### 4) “Find connection” (standout feature)
**Goal**: a delightful “Aha!” moment in 15 seconds.

Flow:
1. Pick two people (typeahead)
2. Show shortest relationship path with labeled edges
3. Provide “why this is true” with sources
4. Offer “share this explanation” link

#### 5) “Nepotism lens” (a core differentiator)
**Goal**: make the site’s purpose explicit without becoming sensational.

On person/family/org pages, provide:
- **Family advantage context**: “family links in this domain”, “first known entry points”
- **Network density**: how interconnected the cluster is (with clear methodology)
- **Disclosure**: show what’s data-backed vs editorial inference

UX guardrails:
- Use neutral labels like **“Family connections”** and **“Influence network”** by default.
- If “nepotism” appears in UI, it must be:
  - defined (what we mean),
  - methodology-linked (“how this is calculated”),
  - not used as an accusation against a specific individual.

---

## Design system decisions (simple, elegant, scalable)

### Visual principles
- **Clarity over decoration**: no competing gradients; content-first typography.
- **Consistency**: one app shell across user + admin.
- **Progressive disclosure**: show a clean default; advanced controls live behind “Filters” / “More”.

### UI foundations
- **Typography**: 1 display serif for brand moments, 1 sans for UI/body (limit to 2 families).
- **Color**: move from grayscale-only nodes to a **semantic palette**:
  - Entity colors: Person / Family / Work / Source
  - Relationship colors: Family vs Professional collaboration
  - Accessibility: meet contrast targets; color is never the only signal.
- **Components**: keep Shadcn/Radix, but add product patterns:
  - Result list cards
  - Facet filter with counts + search within facet
  - Details drawer (right) + mobile bottom sheet
  - Empty states that teach (“Try: ‘Kapoor’”, “Find connection”)

---

## Scalable architecture proposal (front-to-back)

### Frontend: feature-based modules + app shell

**Target structure**

```
client/src/
  app/
    AppShell.tsx
    routes.tsx
    providers/
      trpc.tsx
      theme.tsx
  features/
    explore/
      ExplorePage.tsx
      ExploreFilters.tsx
      ExploreResults.tsx
      ExploreViz.tsx
    people/
      PeopleIndexPage.tsx
      PersonPage.tsx
      person.api.ts
      person.model.ts
      components/
    families/
      FamiliesIndexPage.tsx
      FamilyPage.tsx
    relationships/
      ConnectionFinderPage.tsx
      relationship.api.ts
    admin/
      AdminLayout.tsx
      media/
      review/
  shared/
    ui/               # shadcn wrappers + product patterns
    lib/              # utils, formatting, analytics, feature flags
    types/            # shared domain types (client-side)
```

**Why this structure**
- Keeps pages thin; pushes logic into `features/*`.
- Makes it easy to add new verticals (Works, Stories) without bloating `Home.tsx`.
- Encourages consistent patterns (results lists, drawers, facets).

### Backend: model the encyclopedia as a real domain

**New domain tables (Drizzle)**
- `people` (id, slug, name, aliases, domains[], roles[], bio, metadata)
- `families` (id, slug, name, summary, domainFocus?)
- `organizations` (id, slug, name, orgType, domains[], metadata)
- `relationships` (id, fromEntityId, toEntityId, type, label, startDate?, endDate?)
- `relationship_evidence` (relationshipId, sourceId, quote/snippet, confidence, notes)
- `works` (id, type: film/song/etc, title, year, metadata)
- `credits` (workId, personId, role)
- `sources` (id, title, url?, publication, date, reliability)
- `media` (id, entityId, type, url, caption, uploadedBy)

**API (tRPC)**
- `search.query` (unified, ranked, faceted)
- `people.get`, `people.list`, `people.mergeAliases`
- `families.get`, `families.list`
- `orgs.get`, `orgs.list` (phase 2+)
- `relationships.path` (shortest path)
- `admin.ingest`, `admin.reviewQueue`, `admin.publish`

**Key system upgrades**
- Stop using `familyMemberName` as an identifier; use stable IDs + slugs.
- Relationship types become explicit enums (parent, spouse, collaborator, etc.).
- Sources are first-class: every claim can be traced.

### Data pipeline (replace brittle string matching)
- **Ingest**: JSON → normalized tables (with validation, alias handling).
- **Editorial**: admin can correct/merge duplicates and add sources.
- **Confidence**: each relationship can carry “confidence + source coverage”.

---

## Suggested new features (high-impact)

### Must-have (product quality)
- **Unified search** with typeahead, entity type filters, and explicit results.
- **Person/Family pages** with shareable URLs.
- **Relationship path finder** (“How are A and B connected?”).
- **Sources & citations** per relationship/claim.
- **Consistent admin** (same app shell + design system).

### Standout ideas (differentiators)
- **Story mode**: curated narratives that “walk” the graph with annotations.
- **Collaboration heatmap**: see clusters by era/studio/genre.
- **Compare mode**: compare two families’ influence (roles, awards, connections).
- **“Explain this connection”**: generate a readable explanation from graph edges + sources (human-first, not chatbot-first).

### Growth & retention
- **Collections**: save people/families into lists; share lists.
- **User contributions**: suggest edits + upload sources (moderated).
- **Changelog**: transparent edits and provenance.

---

## Recommended long-term direction (strategy)

### The trajectory
Evolve from “Bollywood nepotism graph” into a **cross-domain influence intelligence platform**:
- Bollywood → all Indian cinema → global entertainment/media
- Then expand into **business + politics** with organizations and ownership/leadership edges
- Static graph → **source-backed knowledge graph** + editorial tools + transparency

### Target users & use-cases
- **Fans**: “How are these two celebrities connected?”
- **Journalists/researchers**: provenance, citations, timelines.
- **Industry analysts**: collaboration networks, influence over time.
- **Civic-minded readers**: understanding power networks and conflicts of interest (carefully sourced)
- **Educators**: story mode for cultural history.

### Moat / defensibility
- High-quality structured data + citations
- Best-in-class “connection finder” UX
- Curated story layer (editorial taste)

---

## What to build next (delivery-friendly)

### Phase 1 (2–3 weeks): make it a real encyclopedia
- Ship `/people/:slug` and `/families/:slug`
- Unified search + results list
- Rework Explore to be list-first with optional viz
- Unify design across user + admin

### Phase 2 (3–5 weeks): correct graph semantics
- Add core tables (`people`, `families`, `relationships`)
- Ingest existing `data.json` into DB
- Replace fuzzy matching with typed relationships

### Phase 3 (ongoing): differentiation
- Connection finder + shareable explanations
- Stories + annotations
- Contributions + moderation + source workflow

