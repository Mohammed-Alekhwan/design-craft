# Building it: React, Tailwind, shadcn and friends

Follow the versions already in the project. Version facts were checked in December 2026.

## The starter look

A page reads as untouched when several of these remain: gray 1 px borders around everything, 10 px radius everywhere, small muted descriptions, `Card` for every group, pill badges, an outline icon before each title, one font at two weights, the default blue or black button.

Before building screens, change the theme, not single components: color roles (`design-craft palette`), one radius idea, display and body faces, where lines are allowed, two shadow levels from one light, control height.

## Tailwind

**Version 4** keeps the theme in CSS:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));  /* without it, dark: follows the system only */

:root { --page: oklch(…); --action: oklch(…); } /* the roles that design-craft palette prints */
.dark { --page: oklch(…); --action: oklch(…); }        /* only if that theme is designed too */

@theme inline {                       /* inline, because these point at other variables */
  --color-page: var(--page);
  --color-action: var(--action);
  --font-display: var(--font-your-face), sans-serif;
}
@theme {
  --radius-control: 0.25rem;
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --text-display: clamp(2.75rem, 1.2rem + 6vw, 6rem);
  --text-display--line-height: 0.95;
}
```

Changed since version 3:

- A bare `border` takes the text color, buttons keep the arrow cursor, `ring` is 1 px, `outline-none` became `outline-hidden`.
- `hover:` does nothing on touch screens.
- `@apply` in a Vue or Svelte style block first needs `@reference "../app.css";`.
- It needs Safari 16.4, Chrome 111 or Firefox 128. Otherwise stay on 3.4.

**Version 3** does the same under `theme.extend`, with colors as `oklch(var(--action) / <alpha-value>)` and variables that hold only the numbers.

- `bg-blue-600` or `text-[13px]` in a component means a token is missing.
- Both directions: `ms-4`, `pe-2`, `text-start`, and `inset-s-0` (4.2 deprecated `start-0`).

## shadcn/ui

Since July 2026 new projects use Base UI (`init -b radix` for Radix): write `render={<Button />}`, not `asChild`. For a link, put `buttonVariants()` on an `<a>`: the Base UI button adds `role="button"`.

- Set its variables from your roles, in each theme you ship. They hold whole colors, `oklch(...)`. All corner sizes multiply `--radius`.
- Edit `button.tsx` first: heights, padding, weight, press state.
- `cssVariables` is fixed at setup. `npx shadcn@latest migrate base-color` changes the base color. `apply <preset>` changes the style, but overwrites your edited components, fonts and variables.
- **Right to left:** start with `--rtl`. Later, `migrate rtl`, then fix Calendar, Pagination and Sidebar by hand. Set `dir` on `<html>`, not on a wrapper, because popovers open in `<body>`. Wrap the app in `DirectionProvider` (`add direction`), or Radix menus stay left to right.

## Next.js and React

- **Fonts:** `Your_Face({ subsets: ['latin'], axes: ['wdth'], variable: '--font-your-face' })`, with the variable class on `<html>`. Without `axes` you get weight only. `subsets` decides what is preloaded, so an Arabic page needs `['arabic', 'latin']`. The automatic fallback is measured on English; for Arabic see [performance.md](performance.md#font-swap).
- **Images:** `next/image` with real `sizes`. Main picture: `loading="eager" fetchPriority="high"`. `priority` is deprecated since 16.
- **Theme before first paint:** a small inline script in `<head>`, plus `suppressHydrationWarning` on `<html>`. Read a theme cookie there too: `cookies()` in the root layout makes the server render every visit.
- **View transitions:** `<ViewTransition>` is stable in React 19.3 and needs no setup in the App Router from Next.js 16.3. Plain `setState` and the browser's Back button do not trigger it. Add your own reduced-motion rule. Clicks during the animation are lost unless you add both rules in [effects.md](effects.md).

## Vue, Svelte, Astro, plain HTML

The same roles as CSS variables, in one file loaded first. In Astro, load interactive parts with `client:visible`. Transitions between plain pages: [effects.md](effects.md#an-item-grows-into-its-detail).

## Order of work

Tokens and fonts on one test page, in each theme you ship. Then the first screen, complete. Then the rest, and a production build.
