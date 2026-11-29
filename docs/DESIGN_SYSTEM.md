# VSP 2.0 Design System

## Visual direction

A calm, welcoming study workspace: violet for primary actions, cool neutral surfaces, generous spacing, and a dark focus panel with a fresh green call to action. Use clear hierarchy and useful empty states. Keep example data visibly separate from personal data.

## Color tokens (`src/app/globals.css`)

| Token | Light | Dark |
| --- | --- | --- |
| Primary | `#6952D9` | `#A899FF` |
| Primary foreground | `#FFFFFF` | `#171226` |
| Primary hover | `#604FD9` | `#9084F4` |
| Background | `#F7F8FC` | `#0B0D14` |
| Surface | `#FFFFFF` | `#121622` |
| Muted surface | `#F0F0F8` | `#1A2032` |
| Border | `#E7E7F0` | `#232A3E` |
| Foreground | `#242338` | `#F4F6FB` |
| Muted foreground | `#68677F` | `#8F99B2` |
| Success | `#16A34A` | `#22C55E` |
| Warning | `#D97706` | `#F59E0B` |
| Error | `#DC2626` | `#EF4444` |

Focus panel: `#28243F`, supporting text `#CCC5DF`, action `#D8F3B0` with `#26351C` text. Preserve these contrast pairs in both themes.

## Typography and layout

- Inter for interface text; JetBrains Mono for timers and code.
- Body copy: 16px; regular labels: 14px; secondary metadata: 12px.
- Landing hero: 48-72px with tight tracking. Workspace headings: 24-30px.
- Shared buttons and inputs: 44px high; compact buttons: 36px; large actions: 48px.
- Cards use 16px corners; prominent sections use 24px corners.
- App sidebar: 240-256px expanded, 80px collapsed, independently scrollable within the viewport.
- Workspace content is bounded at 1440px; dashboard columns stack below 1280px.
- Use `buttonVariants` for navigation styled as buttons to avoid nested interactive elements. Custom classes are merged with `cn`.

## Motion and accessibility

- Keep existing MotionConfig reduced-motion support and the global reduced-motion CSS rule.
- Drawers and page entrances use short opacity/transform transitions.
- All links and controls receive visible keyboard focus. Include a skip-to-content link.
- Mobile navigation and command search trap focus, dismiss with Escape, and return focus to the trigger.
- Use `aria-current` for active navigation, `aria-pressed` for task/filter state, and named progress bars for progress.
- Interactive previews identify their example content and do not persist it to the user's workspace.

## Validation

Phase 12: desktop/mobile screenshots inspected; 10 Playwright tests cover responsive layouts, dark mode, keyboard navigation, and task persistence. See `docs/phases/phase-12.md` for evidence and limits.
