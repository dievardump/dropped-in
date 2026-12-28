# drOpped-iN

Public repository: never commit real data, secrets, server details or the owner's personal details. The `LEGAL_*` variables hold the latter.

- Code runs only in containers: `bin/npm` (network), `bin/run` (no network, database available).
- Before a commit: `bin/run npm run check`, `bin/run npm run lint`, `bin/run npm test`.
- SvelteKit 3: settings are in `vite.config.ts`, `#lib/x.ts` replaces `$lib`, `$app/env/private` replaces `$env`.
- No experimental Svelte feature is enabled. No Tailwind, CSS by hand: the list, its filters and the introduction are new, the rest keeps the look of the original site.

## Layout

- `src/lib/server/`: database. `repository.ts` holds every query; `fb_users` and `fb_user_id` must never be read, and `fb_posts.facebook_id` never returned: it can contain the id of the person who posted.
- `src/lib/*.svelte.ts`: client state, shared through contexts (`context.ts`), never through modules.
- `src/lib/players/`: YouTube and SoundCloud, checked by hand. No mocks.
- `src/lib/**/*.ts` stays at 100 % coverage, players and wiring excepted.
- No account and no authentication: every page is public and read-only.

## Kept on purpose

- `date_before` excludes the chosen day.
- An unknown `facebook_page` filters nothing; an unknown `order` means `count`.
- Texts are those of the original site, typos included, except the introduction, the filters and the legal pages.
- Home loads no player: its play button is a link to the track page.

## Accessibility

- Target: WCAG 2.2 AA everywhere, AAA where possible. `e2e/a11y.e2e.ts` runs axe on every page and state: add new ones there.
- The player comes before the list in the page, on screen too: the list never ends, nothing after it can be reached with the keyboard.
- `goto` is only for the next track starting by itself: it does not move the focus, links do.
