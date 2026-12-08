# vocab-lens

A Manifest V3 Chrome extension that works as a vocabulary notebook for English words.

Today (issue #1) it shows an English definition in an in-page bubble when you select one word on any page. Saving words, Vietnamese meanings and spaced-repetition review are planned and not built yet.

## Requirements and setup

- Node 22 or newer
- pnpm

```bash
pnpm install
```

## Scripts

| Command             | What it does                   |
| ------------------- | ------------------------------ |
| `pnpm typecheck`    | Type-check with `tsc --noEmit` |
| `pnpm lint`         | Run ESLint                     |
| `pnpm format:check` | Check formatting with Prettier |
| `pnpm test`         | Run the unit tests with Vitest |
| `pnpm wxt build`    | Build the extension (WXT CLI)  |

`package.json` has no dev script. WXT also offers `pnpm wxt` for a dev server with reload.

## Load it in Chrome

1. Run `pnpm wxt build`.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click Load unpacked and pick `.output/chrome-mv3`.

## How it works

- The content script (`src/entrypoints/content`) reads the selection and shows the bubble.
- The background worker (`src/entrypoints/background.ts`) does the lookup, so the page's CORS rules do not apply.
- Dictionary providers live in `src/providers` behind the `DictionaryProvider` interface. This is the place to swap or add dictionary sources.

## Data sources and license

Definitions come from [dictionaryapi.dev](https://dictionaryapi.dev). Its license and terms are unverified, so check them before publishing or distributing the extension.

The request is a plain GET with the word in the URL and no custom headers. Nothing else about the user is sent.

## Known toolchain note

`typescript` is aliased to `@typescript/typescript6` so typescript-eslint works, and `tsc` is TypeScript 7 via `@typescript/native`. See `docs/memory/toolchain.md`.
