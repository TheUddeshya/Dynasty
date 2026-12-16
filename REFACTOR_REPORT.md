# Refactor Report — Dynasty (Bollywood Family Tree)

**Date:** 2026-03-04  
**Scope:** Full codebase cleanup — dead code removal, monolith decomposition, server consolidation

---

## Updated Project Structure

```
Dynasty/
├── client/
│   ├── index.html
│   ├── public/
│   └── src/
│       ├── App.tsx                    # Simplified router
│       ├── main.tsx
│       ├── index.css
│       ├── const.ts
│       ├── _core/hooks/useAuth.ts
│       ├── components/
│       │   ├── ErrorBoundary.tsx
│       │   └── ui/                    # 53 shadcn components (unchanged)
│       ├── contexts/ThemeContext.tsx
│       ├── hooks/
│       │   ├── useComposition.ts
│       │   ├── useFamilyData.ts       # [NEW] data loading hook
│       │   ├── useMobile.tsx
│       │   └── usePersistFn.ts
│       ├── lib/
│       │   ├── graphColors.ts         # [NEW] color utilities
│       │   ├── trpc.ts
│       │   └── utils.ts
│       ├── pages/
│       │   ├── AdminDashboard.tsx
│       │   ├── Home.tsx               # Refactored (570→320 lines)
│       │   └── NotFound.tsx
│       └── types/
│           └── graph.ts               # [NEW] type definitions
├── server/
│   ├── _core/
│   │   ├── context.ts
│   │   ├── cookies.ts
│   │   ├── env.ts                     # Cleaned (removed forge vars)
│   │   ├── index.ts                   # Server entry point
│   │   ├── oauth.ts
│   │   ├── sdk.ts
│   │   ├── trpc.ts
│   │   ├── types/
│   │   └── vite.ts
│   ├── db.ts
│   ├── routers.ts                     # Refactored (uses adminProcedure)
│   └── storage.ts                     # Updated (direct env reads)
├── shared/
│   ├── _core/errors.ts
│   ├── const.ts
│   └── types.ts
├── drizzle/                           # Schema & migrations (unchanged)
├── data.json                          # Runtime data (kept)
└── [config files]
```

---

## Deleted Files (18 total, ~3,600 lines removed)

### Server — Unused Manus SDK Boilerplate
| File | Lines | Reason |
|------|-------|--------|
| `server/index.ts` | 34 | Duplicate entry point (real one is `server/_core/index.ts`) |
| `server/_core/llm.ts` | 333 | LLM integration — never imported |
| `server/_core/map.ts` | 320 | Google Maps API — never imported |
| `server/_core/imageGeneration.ts` | 93 | Image generation — never imported |
| `server/_core/voiceTranscription.ts` | 285 | Whisper transcription — never imported |
| `server/_core/dataApi.ts` | 65 | Data API client — never imported |
| `server/_core/notification.ts` | 115 | Only used by deleted systemRouter |
| `server/_core/systemRouter.ts` | 30 | Template health/notify endpoint |

### Client — Unused Components
| File | Lines | Reason |
|------|-------|--------|
| `ComponentShowcase.tsx` | 1,438 | Demo page — not linked in any route |
| `AIChatBox.tsx` | 336 | Only used inside ComponentShowcase |
| `DashboardLayout.tsx` | 294 | Sidebar layout — never used |
| `DashboardLayoutSkeleton.tsx` | 47 | Only used inside DashboardLayout |
| `ManusDialog.tsx` | 83 | Manus login dialog — never imported |
| `Map.tsx` | 137 | Google Maps component — never imported |
| `FamilyFilter.tsx` | 99 | Filter — never imported in routes |
| `ProfessionFilter.tsx` | 109 | Filter — never imported in routes |

### Root — Data Processing Scripts
| File | Size | Reason |
|------|------|--------|
| `process_data.py` | 5.5 KB | One-off script, data already in `data.json` |
| `bollywood_families_raw_data.txt` | 27 KB | Raw input for the script |

---

## Newly Created Files (3)

| File | Purpose |
|------|---------|
| `client/src/types/graph.ts` | Shared type definitions (`FamilyMember`, `Family`, `GraphNode`, `GraphLink`, `GraphData`) |
| `client/src/hooks/useFamilyData.ts` | Custom hook for fetching and processing family data into graph format |
| `client/src/lib/graphColors.ts` | `getNodeColor()` utility and `NODE_COLOR_LEGEND` constant |

---

## Major Refactoring Decisions

### 1. Aggressive Dead-Code Removal
The project was scaffolded from a Manus WebDev template that included ~2,500 lines of SDK integration code (LLM, Maps, Image Generation, Voice, Data API, Notifications) that the app never used. All of it was removed.

### 2. Home.tsx Decomposition
The 570-line monolith was split into 3 focused modules:
- **Types** → reusable across the codebase
- **Data hook** → independently testable, follows React patterns
- **Color utils** → single source of truth for the color legend

### 3. Admin Authorization via Middleware
Replaced 3 instances of manual `ctx.user?.role !== "admin"` checks in `routers.ts` with the pre-built `adminProcedure` middleware from `trpc.ts`. This centralizes authorization logic and makes it impossible to forget the check.

### 4. Simplified Environment Config
Removed `forgeApiUrl` and `forgeApiKey` from the centralized `ENV` object since their only remaining consumer (`storage.ts`) now reads them directly from `process.env`.

---

## Verification

- **TypeScript:** `tsc --noEmit` — ✅ zero errors
- **Vite Build:** `vite build` — ✅ successful (2.08s, 634 KB JS bundle)
