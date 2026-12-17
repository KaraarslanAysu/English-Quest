# Typography

Geist is loaded through `next/font` in the root layout and inherited by normal UI text. Game-specific font exceptions, including decorative handwriting and alphabet artwork, remain local.

Shared weights in `styles/tokens.css`: regular 400, medium 500, semibold and heading 600, bold 700, decorative art 800/900. The legacy Tailwind bold/extrabold/black utilities map to the shared 600-weight UI standard; use the explicit art tokens for intentional decorative emphasis.

## Practice pages

Use Alphabet Practice as the reference for UI text across Explore and Listen & Find. Inherit Geist from the root layout and use regular weight for body copy. Use the shared heading weight for page, banner and section headings, and semibold for labels, buttons, filters, quiz prompts and scores. Large learning glyphs can use stronger weights for recognition, as in Alphabet's letter artwork and Numbers' digit panels.

The homepage card title uses 20 px on desktop and 18 px on small screens at the default root size. Card descriptions use the shared 14 px token, regular weight and 1.5 line height. Category tags use 12 px and metadata uses 13 px on desktop. Navigation, primary actions and filter controls use the shared 16 px scale with compact mobile variants. Game text sizes remain independent of homepage adjustments.

Use tokens or existing Tailwind utilities rather than redefining fonts or common sizes in each game. Verify text wrapping and readability on narrow screens after changing a shared token.
