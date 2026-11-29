# VSP 4.0 Design System — VSP Alive: Gen Z × Gen Y (`docs/DESIGN_SYSTEM.md`)

## 1. Visual Direction (Section 8 Override)
VSP 4.0 is a lively, expressive **Gen Z × Gen Y** digital learning playground: part creative studio, part social learning space, part game-like personal workspace. Practical working surfaces (notes, PDFs, exams, calendar, task lists) remain crisp and readable while hero banners, Learning Studio, Study Campus, and onboarding use vivid gradients, luminous edges, and original geometric artwork.

## 2. Color Tokens (`src/app/globals.css`)

| Role | Light (`#F9F7FF` canvas) | Dark (`#17132B` canvas) |
|---|---|---|
| Ink / Foreground | `#201934` | `#F8F5FF` |
| Electric Violet (Primary) | `#7955FF` | `#8F72FF` |
| Hot Coral (Creative) | `#FF587C` | `#FF6B8B` |
| Acid Lime (Achievement) | `#D8FA55` (ink `#201934`) | `#D8FA55` (ink `#201934`) |
| Aqua (Discovery) | `#24D8D1` (ink `#201934`) | `#24D8D1` (ink `#201934`) |
| Warm Sun (Focus) | `#FFC65A` (ink `#201934`) | `#FFC65A` (ink `#201934`) |
| Sky Blue (Collab) | `#74A9FF` (ink `#201934`) | `#74A9FF` (ink `#201934`) |

## 3. Typography & RTL
- **Display:** `Space Grotesk` (`--font-display`)
- **Body:** `Plus Jakarta Sans` (`--font-sans`)
- **Monospace:** `JetBrains Mono` (`--font-mono`)
- **Arabic RTL:** `Noto Sans Arabic` (`--font-arabic`)

## 4. Original Visual World, Calm Mode & Component Gallery
- **Original Assets (`src/components/shared/vsp-visual-world.tsx`):** `VspCompanionAvatar` (`idle`, `thinking`, `celebrating`, `focus`), `VspStickerBadge`, and `VspCampusHeroArtwork`.
- **Calm / Focus Appearance:** Toggleable in `/settings` (`data-calm-mode="true"`), suppressing decorative artwork and transitions alongside `prefers-reduced-motion` and Low-Bandwidth Mode (`data-low-bandwidth="true"`).
- **Internal Component Gallery:** `/design-system` showcases tokens, companion states, buttons, inputs, toasts, and timer previews.
