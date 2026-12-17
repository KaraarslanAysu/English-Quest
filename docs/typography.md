# Typography

Geist is loaded through `next/font` in the root layout and inherited by normal UI text. Game-specific font exceptions, including decorative handwriting and alphabet artwork, remain local.

Shared weights in `styles/tokens.css`: regular 400, medium 500, semibold and heading 600, bold 700, decorative art 800/900. The legacy Tailwind bold/extrabold/black utilities map to the shared 600-weight UI standard; use the explicit art tokens for intentional decorative emphasis.

## Practice pages

Alphabet Practice is the mandatory typography reference for Explore and Listen & Find. Reuse `learning/shared/practice-typography.css` for header, banner, section, filter, example and quiz text. It inherits the global Geist stack and uses Alphabet’s size, weight, tracking and line-height settings at the same breakpoints. Match the header and control heights and padding. Topic-specific labels can size their buttons to the text.

| Role | At 640 px and above | Below 640 px |
| --- | --- | --- |
| Header title | 20 px / 28 px, 600, tight tracking | Alphabet’s responsive 18–23 px title, same tight tracking |
| Header subtitle | 12 px / 16 px, 400 | Hidden |
| Header segmented buttons | 14 px / 20 px, 600, 36 px high | Alphabet’s responsive 11–14 px text and 44 px controls |
| Explore banner title and description | 36 px / 40 px, 600 and 14 px / 24 px, 400 | Banner hidden |
| Section heading and eyebrow | 24 px / 32 px and 12 px / 16 px, both 600 | 20 px / 28 px and 10 px with Alphabet’s line-height ratio |
| Example phrase | 12 px / 16 px, 600 | 12 px / 13.8 px, 600 |
| Quiz heading and listening prompt | 24 px / 32 px and 14 px / 20 px, both 600 | 20 px / 30 px and 16 px / 24 px, both 700 |

Compare computed styles at identical viewport dimensions and browser zoom. Keep artwork-specific type, including Alphabet glyphs and Numbers’ large digits, local.

The homepage card title uses 20 px on desktop and 18 px on small screens at the default root size. Card descriptions use the shared 14 px token, regular weight and 1.5 line height. Category tags use 12 px and metadata uses 13 px on desktop. Navigation, primary actions and filter controls use the shared 16 px scale with compact mobile variants. Game text sizes remain independent of homepage adjustments.

Use tokens or existing Tailwind utilities rather than redefining fonts or common sizes in each game. Verify text wrapping and readability on narrow screens after changing a shared token.
