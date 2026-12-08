# Plan: Scaffold the extension and show English definitions (issue #1)

Goal: a Manifest V3 extension (WXT + React + TypeScript) where selecting one English word on any page shows its definition in an in-page bubble, backed by a swappable provider layer.

Project has no code yet, so `impact-mapper` was skipped. All paths below are planned, not found.

## Steps

- [x] 1. Install dependencies (user gate) and scaffold the project (accepted exception: unmet peer typescript for typescript-eslint 8.74.0 vs TypeScript 7.0.2, chosen by the user before install)
  - **What**: Show the exact package list and wait for the user's yes. Then `pnpm add <pkg>@latest` for each: runtime `react`, `react-dom`; dev `wxt`, `@wxt-dev/module-react`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `prettier`, `eslint-config-prettier`. Add `wxt.config.ts`, `tsconfig.json`, `.gitignore` (node_modules, .output, .wxt), `src/entrypoints/` skeleton. Stop and ask on any peer-dependency conflict; never downgrade.
  - **Done when**: `pnpm install` exits 0 with no peer-dependency errors, `pnpm-lock.yaml` exists, and `pnpm wxt build` produces `.output/chrome-mv3/manifest.json` with `manifest_version` 3.

- [x] 2. Quality scripts and configs (typescript aliased to @typescript/typescript6, @typescript/native keeps TS 7; optional peer notice from typescript-estree accepted pending user)
  - **What**: `package.json` scripts `typecheck` (`tsc --noEmit`), `lint` (`eslint .`), `format:check` (`prettier --check .`), `test` (`vitest run`). Add `eslint.config.js` (flat config, typescript-eslint, react-hooks, eslint-config-prettier last) and `.prettierrc`. There is no placeholder test, so `test` is `vitest run --passWithNoTests` until step 3 adds real tests; step 3 removes the flag.
  - **Done when**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm test` all exit 0.

- [x] 3. Provider interface and dictionaryapi.dev provider
  - **What**: `src/providers/types.ts`: `LookupResult` as a discriminated union (`found` with entries of word, part of speech, definitions; `not-found`; `error`) and a `DictionaryProvider` interface. `src/providers/dictionaryApi.ts`: `fetch` to `https://api.dictionaryapi.dev/api/v2/entries/en/<encoded word>` with no custom headers; maps 404 to `not-found`, other non-OK and thrown network errors to `error`, and a 200 body to `found`. `src/providers/dictionaryApi.test.ts` with a stubbed `fetch`.
  - **Done when**: `pnpm test` runs tests covering found, 404, 500 and network failure with 0 failing, and a test asserts the request is made with no `headers` option.

- [x] 4. Word-selection filter
  - **What**: `src/lib/selection.ts` exporting `extractLookupWord(selectionText)`: trims, returns the word or `null`. Accepts one token matching `/^[A-Za-z][A-Za-z'-]*$/` up to 40 characters; rejects multi-word, digits, empty. `src/lib/selection.test.ts`.
  - **Done when**: `pnpm test` shows the new cases passing (valid word, surrounding whitespace, two words, digits, empty, 41 characters) with 0 failing.

- [x] 5. Background lookup handler (host_permissions added here instead of step 6)
  - **What**: `src/entrypoints/background.ts` listens for a `lookup` runtime message, calls the dictionaryapi.dev provider and replies with a `LookupResult`. Message types live in `src/lib/messages.ts`. The provider is chosen in one place so issue #3 can swap in a chain.
  - **Done when**: `pnpm typecheck` and `pnpm lint` exit 0 and `pnpm wxt build` succeeds with the background entry in the manifest.

- [x] 6. Content script with in-page bubble (manual Chrome check passed, reported by the user)
  - **What**: `src/entrypoints/content/` with a WXT shadow-root UI hosting a React `Bubble` component. Listens to `mouseup` and `dblclick`, runs `extractLookupWord`, sends the `lookup` message, positions the bubble next to the selection. States: loading, found (word, part of speech, definitions), not-found, error. Closes on Esc and on click outside. Manifest `host_permissions` covers `https://api.dictionaryapi.dev/*`; content script matches `<all_urls>`.
  - **Done when**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check` exit 0 and `pnpm wxt build` succeeds. Manual check by the user, loading `.output/chrome-mv3` unpacked in Chrome: select "ephemeral" shows a definition; select "qwertyzz" shows not-found; with the network offline shows the error state; Esc closes the bubble.

- [x] 7. README and license note
  - **What**: `README.md` with what the extension does, how to build and load it, the scripts, and a note that the dictionaryapi.dev license is unverified and that the provider layer in `src/providers/` is the swap point.
  - **Done when**: grep of `README.md` finds "unverified" and "src/providers", 2 hits.

- [x] 8. Final checks and review
  - **What**: Run all checks, run the `review` skill on the pending changes, fix real findings. No files are committed here; the commit commands come from `/dev-kit:issue finish`.
  - **Done when**: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` exit 0; review reports no unresolved important findings; grep of `src/` for any email address or `User-Agent` returns 0 hits.

## Out of scope

Saving words, Vietnamese meanings, the IndexedDB cache, spaced repetition, export, browser or UI tests, a bundled dictionary, languages other than English.

## Decisions

- WXT 0.21.5 confirmed maintained and a good fit; no switch to Vite + CRXJS.
- Bubble is in-page (content script, shadow-root UI), not a toolbar popup.
- Fetch runs in the background service worker.
- Selection: `mouseup` and `dblclick`; one word matching `/^[A-Za-z][A-Za-z'-]*$/`, at most 40 characters; closes on Esc or outside click.
- ESLint flat config with typescript-eslint, plus Prettier (`format:check` script) with eslint-config-prettier.
- Layout: `src/providers/`, `src/lib/`, `src/entrypoints/`.
- No custom request headers to any provider.
- Every dependency at `@latest`; list approved by the user before install; `pnpm-lock.yaml` committed with the first install; peer conflicts stop the work.

## Open questions

- Whether `typescript@7` and `vitest@5` satisfy WXT's peer ranges; step 1 finds out and stops if not.
