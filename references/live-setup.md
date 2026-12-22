# First-time setup for live editing

Needed only when starting [live editing](live.md) answers `config_missing`, `config_invalid` or `configDrift`, or the page has a content security policy. The start command sets up a plain `index.html` by itself, but not other pages beside it, and does not report them: add those to `files`.

## The settings file

Write it to the `path` in the answer, normally `.impeccable/live/config.json`:

```json
{
  "files": ["index.html"],
  "insertBefore": "</body>",
  "commentSyntax": "html",
  "cspChecked": true
}
```

`files` lists the page shells the browser really loads, as paths or patterns from the project root. Add `exclude` for matches to skip, such as email templates.

| Project | `files` | `insertBefore` | `commentSyntax` |
|---|---|---|---|
| Plain HTML, Vite, React with one page | `index.html` | `</body>` | `html` |
| Several HTML pages | `public/**/*.html` | `</body>` | `html` |
| Next.js, App Router | `app/layout.tsx` | `</body>` | `jsx` |
| Next.js, Pages Router | `pages/_document.tsx` | `</body>` | `jsx` |
| Nuxt | `app.vue` | `</body>` | `html` |
| Svelte, SvelteKit | `src/app.html` | `</body>` | `html` |
| TanStack Start | `src/routes/__root.tsx` | `<Scripts` | `jsx` |
| Astro | the root layout `.astro` file | `</body>` | `html` |

- `config_invalid`: repair only the field it names and keep the rest.
- `configDrift`: some pages are not covered. Tell the user once and offer to add them. Do not change the list unasked.

Then run the start command again.

## Pages with a content security policy

A content security policy (CSP) can block the editing bar. Check once with `design-craft detect-csp`:

| `shape` | Do |
|---|---|
| `null` | Nothing is blocked. Set `cspChecked: true` |
| `append-arrays`, `append-string` | Propose the change below |
| `middleware` | Show the file and ask the user to allow `http://localhost:8400` for scripts and connections, in development only |
| `meta-tag` | Ask before you start: the start command adds the address by itself, whatever `cspChecked` says, and `live-server stop` restores the tag |

This edits a security setting, so show the exact change, say that it applies only in development, and wait for a yes. Never loosen the policy of a published site.

```ts
// Development only: lets the live editing bar load.
const liveEditing = process.env.NODE_ENV === "development" ? ["http://localhost:8400"] : [];
```

Add `...liveEditing` to both `script-src` and `connect-src`. `style-src` needs `'unsafe-inline'` in development too, or the versions lose their styles and look alike. In a `<meta>` tag add that after the start; stop removes it as well. Where the policy is one string, use `" http://localhost:8400"` or `""` and insert it into both. In a shared repository, change the app's own config, not the shared helper.

If the user says no, set `cspChecked: true` and explain that the bar will not load until they allow it; with a `<meta>` tag, do not start. If the start answer shows a `serverPort` other than 8400, use that number.
