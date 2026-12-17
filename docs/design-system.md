# Design system

## Approved visual direction

Keep the interface premium, modern and approachable for children and adults. Balance typography and spacing across mobile and desktop. Preserve approved layouts, artwork, animations and individual game themes. Obtain explicit approval before redesigning a page or game.

Use lavender and warm yellow as the primary brand accents. Choose the balance per page and draw on muted mint, warm neutrals, soft blue and dusty pink. Existing tokens include `--eq-color-lavender`, `--eq-color-brand` and `--eq-color-gold`. Inspect existing styles before adding variants and justify any token replacement. Keep semantic feedback colours meaningful and check accessible contrast.

Use Hangman and Sentence Scramble as references for selective paper and card details. Prefer professional typography, restrained decoration and age-inclusive imagery. Design Teacher Workspace around game creation and hosting. Treat palette explorations and conceptual mockups as references pending implementation design approval.

Preserve the mobile Hangman keyboard and revealed letters in `games/hangman/hangman-mobile.css`. Apple Chancery comes first. The Hangman layout in `app/games/hangman/layout.tsx` preloads Charm Bold at weight 700 with `display: "block"` and exposes it through `--hg-letter-font`. Keep preloading scoped to that route.

Check narrow and wide layouts, text wrapping, keyboard operation, visible focus and reduced motion. Review [shared game components](shared-game-components.md) before extracting a control.

## Practice layout

Alphabet Practice page is the canonical visual and structural reference for future Practice pages. All new Practice pages must reuse shared Practice layout and shared card styles. Compose `PracticePage`, `PracticeSectionHeading` and optional `PracticeFilters` with the shared banner, speaker and card components. The shell owns the header controls and gutters, and the topic supplies content, theme and callbacks. The shared Home link calls the topic’s playback cleanup before navigating to the homepage. Keep Alphabet’s approved appearance and behavior when changing a shared component. Topics with vocabulary cards and a listening quiz can configure `VocabularyPractice` with their own content, audio URLs and visual panels.

Match Alphabet’s 1280 px shell, 24 px desktop/tablet and 12 px mobile gutters, and 672 px quiz. The Explore banner uses its 32 px corners, translucent badge, decorative circles, audio illustration and 16 px rounded Start Game button. Below 640 px, the header opens the listening view directly. Match Alphabet’s compact quiz heading, joined counters and circular replay control on mobile.

Define each topic’s banner surface, border, decorative ring, heading, muted copy, accent text, action, selected state, restart and quiz surfaces as `--practice-*` tokens on its root. Use Alphabet’s blue and lavender as the tonal reference. Colors uses peach and terracotta, while Numbers uses mint and muted green. Check normal text contrast against its actual background, including white action labels and badges. Compare both modes against Alphabet at identical browser dimensions and zoom across desktop, tablet and mobile.

Use the exact Alphabet lavender tokens in the shared Practice stylesheet for the header topic icon, active Explore tab, accent and speed controls, section eyebrows and item counts. Topic themes leave these brand tokens alone and supply their own banner, primary action, category filter and learning element colors.

Every Practice topic uses `PracticeCard` for Explore and `PracticeChoiceCard` for quiz options. The shared card stylesheet owns the Alphabet surface, padding, radius, shadow, example separator, typography and 44 px audio targets. Compose the learning visual and optional title inside the card and keep pronunciation, selection and scoring in the topic. Quiz options contain answer visuals and labels. Numbers uses white digit panels and reveals the mint gradient on hover-capable pointers, with a 200 ms fade and a reduced-motion override.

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

## Approved Phase 1 screen references

These PNGs are the authoritative visual targets. Obtain explicit owner approval before redesigning these screens. Keep the references in documentation and production illustrations in the application asset directory.

- [Login](design-references/login.png)
- [Registration](design-references/registration.png)
- [Game Hub archive](design-references/game-hub.png) records the approved former standalone screen. The homepage catalogue is the active destination.
- [Player Profile](design-references/player-profile.png)
- [Teacher Profile](design-references/teacher-profile.png)
- [Account Settings](design-references/account-settings.png)
- [Avatar Selection](design-references/avatar-selection.png)

The avatar catalogue stores stable base IDs and groups the artwork by category. The renderer can compose future accessory, clothing, background and frame layers around a base ID without changing existing selections. See the [roadmap](ROADMAP.md) for Avatar Studio.
