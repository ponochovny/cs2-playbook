# CS2 Playbook Design System

This document is the visual source of truth for product UI. Read it before creating or restyling a page or component. Keep the existing product contract in `rebuild-spec/`; this guide governs presentation, not feature scope.

## Art direction

Build a polished tactical reference for Counter-Strike 2: focused, cinematic, precise, and information-dense without feeling like a generic dashboard. Use the supplied dark playbook references as the baseline.

- Use a near-black canvas with subtle atmospheric orange light and a very low-contrast technical grid.
- Use restrained surfaces, fine borders, layered gradients, and real map or lineup imagery. Avoid large blank expanses, default-looking cards, heavy glass effects, and decorative clutter.
- Use orange/amber for primary actions and Terrorist-side accents; use blue for Counter-Terrorist-side accents. Keep green for `Default`, gold for `Best`, violet for `Specific`, and coral for saved/practice states.
- Use bold, condensed uppercase display headings for page titles and section titles. Use the existing Geist family for readable interface copy; do not add a remote font dependency for visual polish alone.
- Keep all interface copy in English, consistent with the product specification.

## Tokens and surfaces

Use the CSS variables in `src/app/globals.css` rather than introducing page-specific near-duplicate colors:

- Canvas: `--background`; elevated card: `--card`; primary text: `--foreground`.
- Muted copy: `--muted-foreground`; separators: `--border`; primary accent: `--primary`.
- Terrorist orange: `#ff9f3f`; Counter-Terrorist blue: `#3b9eff`.
- Prefer a subtle 1px border, a slightly lifted surface, and a small gradient over a flat gray block.
- Keep secondary/metadata text legible. Never use opacity so low that functional copy becomes decorative.

Reusable visual classes already available: `.display-heading`, `.eyebrow`, `.surface`, `.map-card`, `.content-card`, `.label-badge`, `.side-badge`, and `.section-rule`. Prefer these and existing Tailwind patterns over one-off styling systems.

## Page composition

- **Global shell:** compact sticky top bar, crosshair wordmark, working navigation only, and a quiet footer with the Valve disclaimer. Keep the content centered with a readable maximum width.
- **Map selection:** lead with a clear product statement and map-selection heading. Show map art edge-to-edge with a readable lower gradient, strong map name, strategy/lineup counts, and separate T/CT quick actions. Avoid nesting interactive links.
- **Map playbook:** show breadcrumb, oversized map title, useful counts, and a clear T / CT / Both selector. Separate strategies and lineups into strong panels; group content by priority and keep labels visible on the cards.
- **Lineup details:** make video the primary element, with aim images and instructions nearby. Keep modal controls obvious and preserve direct-link behavior.
- **Empty, loading, and error states:** make them deliberate, useful, and visually consistent; do not replace failed or absent published content with fabricated examples.

## Interaction and motion

- Interactive cards lift only slightly; images may zoom gently. Buttons and navigation get clear hover, active, and keyboard-focus states.
- Use short transitions (roughly 160–280ms) for controls. Reserve entrance motion for page content; stagger only where it improves scanning.
- Avoid constant looping motion, large parallax, and animation that delays access to content.
- Every animation must respect `prefers-reduced-motion`. Hover is enhancement only; touch and keyboard users must retain the same functionality.
- Do not style a control as interactive unless it performs a real action. Do not invent routes, filters, search, or actions as decoration.

## Responsive behavior and accessibility

- Design from narrow screens upward. Keep map cards one column on phones and expand the grid only when content has room.
- Preserve readable text, visible focus, semantic headings, descriptive accessible names, and comfortable touch targets (about 44px for primary actions).
- Convey T/CT and priority with text as well as color. Keep contrast strong against dark surfaces.
- Use meaningful image alt text; use empty alt text for purely decorative images. Provide a deliberate fallback when media is missing.
- Preserve existing keyboard behavior, URL state, dialog focus management, and browser navigation.

## Implementation rules for agents

- Inspect the current route, data contract, and neighboring components before editing. Reuse existing icons, UI primitives, and data; do not fabricate content or counts.
- Prefer server components and existing server data functions. Add client-side state only for interactions that need it.
- Keep feature work in scope: a design pass must not imply that search, practice, filters, or map tools are implemented when they are not.
- Validate changed components with the repository's typecheck, lint, and relevant tests. For substantial visual changes, inspect both a narrow and desktop viewport when browser tooling is available.
