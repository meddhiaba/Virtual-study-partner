# VSP 2.0 Design System (`docs/DESIGN_SYSTEM.md`)

## 1. Visual Direction
Inspired by Linear, Notion, and Todoist: high-craft, low-noise, keyboard-first productivity interface.

## 2. Color Tokens (`src/app/globals.css`)
- **Primary Accent:** `#7464E9` (Hover: `#6150DC` light / `#8678EE` dark)
- **Light Mode:** Background `#F8FAFC`, Surface `#FFFFFF`, Muted `#F1F5F9`, Border `#E2E8F0`, Foreground `#0F172A`, Muted Text `#64748B`
- **Dark Mode:** Background `#10131C`, Surface `#161B28`, Muted `#1E2436`, Border `#262E42`, Foreground `#F8FAFC`, Muted Text `#94A3B8`
- **Semantic:** Success `#22C55E`, Warning `#F59E0B`, Error `#EF4444`

## 3. Typography
- **UI Sans:** `Inter` (`--font-inter`)
- **Code / Mono:** `JetBrains Mono` (`--font-jetbrains-mono`)

## 4. Motion & Accessibility Rules
- Instant state transitions for frequent keyboard-initiated actions (e.g. `Ctrl+K` command palette — zero animation).
- Subtle GPU-composited (`transform`, `opacity`) transitions for drawers and panels.
- `MotionConfig reducedMotion="user"` + CSS `@media (prefers-reduced-motion: reduce)` enforced globally.
- Target WCAG 2.2 AA contrast, focus rings (`ring-2 ring-ring`), and semantic landmarks.
