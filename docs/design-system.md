# Design system

## Shared style entry point

`app/layout.tsx` loads `app/globals.css`, which imports Tailwind v4 and the shared styles. Reusable classes are defined in `@layer components`, allowing utilities and appropriately scoped local rules to override them. Keep game-specific styles within the relevant game and avoid broad selectors that unintentionally affect other routes.

| File | Responsibility |
| --- | --- |
| `styles/tokens.css` | Fonts, type scale, colours, spacing, radii, shadows and durations |
| `styles/base.css` | Global body defaults |
| `styles/typography.css` | `eq-heading`, `eq-subheading`, `eq-copy`, `eq-caption`, `eq-eyebrow` |
| `styles/buttons.css` | `eq-btn`, primary/secondary/outline variants, feedback states |
| `styles/cards.css` | `eq-card`, `eq-card--interactive`, `eq-tag` |
| `styles/forms.css` | `eq-field`, `eq-control`, `eq-chip`, focus styles |
| `styles/layout.css` | `eq-container`, `eq-stack`, `eq-row` |
| `styles/animations.css` | `eq-lift`, reduced-motion support |
| `styles/game-shell.css` | Shared paper-themed setup styles |

## Usage

```tsx
<section className="eq-container eq-stack">
  <h1 className="eq-heading">Game title</h1>
  <p className="eq-copy">Practice English.</p>
  <button type="button" className="eq-btn eq-btn--primary">Play</button>
</section>
```

Combine shared classes with a scoped game class when a local variant is necessary. Preserve game-specific colours, artwork, decorative typography and animations. Use semantic controls, visible keyboard focus, `aria-pressed` for selectable filters and genuine disabled states. Communicate answer feedback using text or icons as well as colour.

The homepage and catalogue use shared styles, and Hangman and Sentence Scramble share paper-themed setup styles. Other games retain their existing layouts and local visual identities; migration to shared components is incremental. See [typography](typography.md) for the current text scale.
