# Bollywood Family Tree Encyclopedia

This project is a full-stack application designed to visualize the complex and interconnected relationships within prominent Bollywood families. It features an interactive node-based graph, a "wiki-style" encyclopedia interface, and an admin dashboard for managing associated files.

## Product-first redesign (new)

See `docs/PRODUCT_REDESIGN.md` for a from-scratch, product-first redesign covering IA, UX, data model, architecture, and roadmap.

See `docs/EDITORIAL_POLICY.md` for sourcing standards and credibility guardrails (important for nepotism/connection claims).

See `docs/UI_COPY_GUIDE.md` for the neutral, evidence-first UI language system (labels, badges, empty states, corrections).

See `docs/INGESTION.md` for how to load the static data.json into the new families/people tables (Phase 2).

The application is built with a modern tech stack, including React, D3.js, and Framer Motion on the frontend, and a Node.js/Express backend with tRPC for type-safe API communication.

## Getting Started

Follow these steps to get the development environment up and running.

### Prerequisites

- Node.js (v18 or later)
- npm

### 1. Installation

The project uses several dependencies that have specific version requirements. To avoid peer dependency conflicts, install them using the `--legacy-peer-deps` flag.

```bash
npm install --legacy-peer-deps
```

### 2. Environment Configuration

The application requires a set of environment variables to run correctly. Create a `.env` file in the root of the project and add the following content:

```env
VITE_APP_TITLE=Bollywood Family Tree
VITE_APP_LOGO=/favicon.ico
JWT_SECRET=supersecret
OAUTH_SERVER_URL=http://localhost:3000
VITE_ANALYTICS_ENDPOINT=http://localhost:3000
VITE_ANALYTICS_WEBSITE_ID=12345
DATABASE_URL=
OWNER_OPEN_ID=admin
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=
```
**Note:** The `DATABASE_URL` is optional for local development, as the backend is designed to fail gracefully if it cannot connect.

### 3. Running the Development Server

Once dependencies are installed and the `.env` file is configured, you can start the development server:

```bash
npm run dev
```

This command starts both the backend server and the Vite development server for the frontend. The application will be available at **[http://localhost:3000](http://localhost:3000)**.

---

## Project Structure & Audit

This project contains a mix of core application logic, standard boilerplate, and several unused files left over from a previous iteration.

### Core & Useful Components (High Value)

These files are central to the application's functionality.

-   **Data & Processing**:
    -   `client/public/data.json`: The primary JSON database that feeds the graph visualization.
    -   `process_data.py`: A crucial Python script that parses the raw text data and transforms it into the structured `data.json`.
    -   `bollywood_families_raw_data.txt`: The raw, human-readable source of truth for all family member and relationship data.

-   **Main Application Logic**:
    -   `client/src/pages/Home.tsx`: The heart of the application. It contains all logic for the D3 force-directed graph, data filtering (by family, profession, and search term), and the main "wiki-style" user interface.
    -   `client/src/pages/AdminDashboard.tsx`: A protected route that allows administrators to upload and manage files (images, documents) associated with family members.
    -   `server/_core/index.ts`: The main entry point for the backend server. It dynamically handles serving the frontend via Vite in development and static files in production.
    -   `server/routers.ts`: Defines all tRPC API endpoints, including authentication (`auth`), file management (`files`), and system health checks (`system`).

-   **Database & Storage**:
    -   `server/db.ts`: Contains all database query logic using the Drizzle ORM. It handles creating users and managing file records.
    -   `server/storage.ts`: Provides an abstraction layer for file storage, preparing data to be sent to an S3-compatible service.

### Supporting Infrastructure (Neutral)

These files are part of the standard project setup and UI library.

-   **UI Components**: All files within `client/src/components/ui/` are standard, accessible components from the Shadcn UI library (e.g., Button, Card, Input).
-   **Configuration**: `vite.config.ts`, `tsconfig.json`, and `tailwind.config.js` are necessary configuration files for the build process, TypeScript, and styling.
-   **Theming**: `client/src/contexts/ThemeContext.tsx` provides basic theme support, although it is currently hardcoded to a light theme.

### Redundant & Unused Files (Not Useful)

These files are leftovers from a previous design or from the original project template. They are not used in the final application and can be safely removed to reduce clutter.

-   **Redundant Components**:
    -   `client/src/components/FamilyFilter.tsx` & `ProfessionFilter.tsx`: These complex filter components were replaced by the simpler, more integrated sidebar filters found directly in `Home.tsx`.
    -   `client/src/components/DashboardLayout.tsx`: A generic, feature-rich dashboard layout that is not used by either the `Home` or `AdminDashboard` pages.

-   **Unused Features & Pages**:
    -   `client/src/components/AIChatBox.tsx`: A fully-featured AI chat interface that is not integrated into any part of the application.
    -   `client/src/components/Map.tsx`: A Google Maps integration that has no relevance to the family tree visualization.
    -   `client/src/pages/ComponentShowcase.tsx`: A page for demonstrating UI components, which is not linked in the main application.

-   **Unused Backend Services**:
    -   `server/_core/llm.ts`, `imageGeneration.ts`, `voiceTranscription.ts`, `map.ts`: A suite of backend helper scripts for proxying requests to AI and Google Maps services. None of these are used.
    -   `server/index.ts`: A secondary, simplified server entry point that is completely redundant, as `server/_core/index.ts` handles all server logic.

-   **Legacy Files**:
    -   `pnpm-lock.yaml`: This project uses `npm`, so this lockfile is not used.
    -   `todo.md`: Contains historical project notes and is not relevant to the current state of the code.

---

## Available Scripts

-   `npm run dev`: Starts the development server with hot-reloading.
-   `npm run build`: Compiles the frontend and backend into a `dist` folder for production.
-   `npm run start`: Starts the production server from the `dist` folder.
-   `npm run check`: Runs the TypeScript compiler to check for type errors.
-   `npm run test`: Runs the test suite using Vitest.
-   `npm run db:push`: Generates and applies database migrations using Drizzle Kit.
