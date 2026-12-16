# Design System

This design system defines a cohesive, premium visual language and UI toolkit for the product. It is built to feel minimal yet distinctive, with high readability, strong accessibility, and polished interaction patterns across devices.

## Color Palette

- Primary: Indigo 600 (oklch 0.62 0.19 272)
- Secondary: Neutral surface tint (oklch 0.97 0.003 95)
- Accent: Warm subtle accent (oklch 0.97 0.02 25)
- Background: Off‑white (oklch 0.98 0.003 95)
- Foreground: Deep slate (oklch 0.28 0.015 265)
- Card/Popover: Same as background with subtle elevation
- Border/Input: Neutral line (oklch 0.93 0.004 95)
- Ring: Accessible focus ring (oklch 0.63 0.21 260)
- Charts: Indigo tonal scale for visual consistency
- Success: Green (oklch 0.62 0.17 150)
- Warning: Amber (oklch 0.85 0.14 70)
- Error: Red (oklch 0.58 0.23 25)

Dark mode mirrors the palette with balanced contrast and calm neutrals. Contrast ratios meet or exceed WCAG guidance for text and UI controls.

## Typography

- Font family: ui‑sans‑serif, system‑ui, -apple‑system, Segoe UI, Roboto, Helvetica Neue, Arial, Noto Sans
- Heading scale:
  - H1: 32–36 px, semibold, tight tracking
  - H2: 24–28 px, semibold
  - H3: 20–22 px, medium
  - H4: 18 px, medium
- Body scale:
  - Base: 16 px, 1.6 line height
  - Small: 14 px for captions and metadata
- Rhythm:
  - Vertical spacing follows a 4/8 px rhythm (8, 12, 16, 20, 24, 32, 40)
  - Text blocks aim for 60–80 character line lengths

Typography emphasizes hierarchy with clear headings, calm body copy, and consistent spacing to improve scanability.

## Layout System

- Container: Responsive centered container with adaptive padding
- Grid: 12‑column layout at large breakpoints; stacked single column on mobile
- Sections: Use spatial grouping with cards, headings, and metadata to reduce cognitive load
- Max content width: 1280 px for main content, expanding for immersive visualizations as needed
- Elevation: Low‑contrast borders with subtle shadows for focus, avoiding heavy drop shadows

The layout is balanced, spacious, and visually calm, using modern CSS techniques and Tailwind utilities.

## Component Guidelines

- Buttons:
  - Primary: Solid indigo background, white text, prominent size
  - Secondary: Outline or subtle neutral background
  - States: Hover, active, disabled, and focus are all clearly defined with transitions
- Cards:
  - Calm surfaces with neutral borders, tight titles, and readable body content
  - Hover elevation is subtle and intentional
- Navigation:
  - Sticky top bar with product title, primary sections, search, and theme toggle
  - Clear active and hover states and keyboard navigation
- Forms:
  - Inputs with consistent padding, ring focus, and accessible labels
  - Inline validation with semantic colors
- Modals/Sheets:
  - Clear layering, focus management, and escape/close affordances
- Content Sections:
  - Use headings, descriptive subtext, and grouped actions in consistent patterns

Components inherit design tokens for color, spacing, and type, ensuring consistency across the UI.

## Interaction & Motion

- Hover: Soft color transitions and subtle elevation
- Focus: Highly visible ring and outline behavior across interactive controls
- Transitions: 150–200 ms ease transitions for color, background, and elevation
- Micro‑interactions: Lightweight feedback on search, filters, and navigation without distraction

Animations are smooth and intentional, prioritizing clarity and usability.

## Responsiveness

- Mobile: Single‑column flows with stacked content and clear tap targets
- Tablet: Two‑column grids for lists and details
- Desktop/Large: Multi‑column layouts with generous spacing and wide content containers

All layouts adapt gracefully using Tailwind utilities and the container system.

## Design Decisions

- OkLCH color space for predictable contrast and perceptual harmony
- System fonts for performance and native feel
- Calm neutrals with a distinctive indigo primary to create a premium identity
- Strong accessibility by default with clear focus, adequate contrast, and readable type
- Minimal visual noise to support evidence‑first content and exploration

## Implementation Notes

- Tokens are defined in client/src/index.css as CSS variables
- Tailwind v4 uses tokens via color‑mapped utilities like bg‑background, text‑foreground, border‑border
- The AppShell uses the container utility and introduces a theme toggle bound to the ThemeProvider
- Shadcn components follow the tokens and gain the refined visual language automatically

