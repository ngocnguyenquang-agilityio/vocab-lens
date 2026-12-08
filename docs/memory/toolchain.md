# Toolchain gotchas

## TypeScript 7 and typescript-eslint

- `typescript@latest` is 7.x, which ships no programmatic API. `typescript-eslint` 8.74 throws at import under TS 7.
- Fix in use (Microsoft's documented route): `typescript` is an alias for `npm:@typescript/typescript6`, and `@typescript/native` is an alias for `npm:typescript` so `tsc` stays TS 7.
- `pnpm peers check` still reports one unmet OPTIONAL peer, `@typescript/native` wanted at >=7.1 by `@typescript-eslint/typescript-estree`. The user accepted it. Do not add `peerDependencyRules` or overrides.
- Revisit when `typescript-eslint` supports TS >=7.1 (typescript-eslint issue 10940): drop the aliases and use plain `typescript`.

## Other

- `pnpm add <pkg>@latest` can resolve below the registry's newest version because of pnpm's `minimumReleaseAge`; check package.json for the real version.
- The rtk hook can shorten tool output; use `rtk proxy <cmd>` to see raw output.

## Dev-kit stop hook on Windows

- The stop hook runs vitest with a lower-case drive letter (`d:\...`) when `CLAUDE_PROJECT_DIR` is lower-case, and vitest then fails every suite with `TypeError: Cannot read properties of undefined (reading 'config')` at the first `describe`. The same tests pass with `D:\...`.
- Treat that error from the stop hook as a false alarm; confirm with `pnpm test` in a normal shell. Do not add retries or a vitest config for it. The fix belongs in the kit (normalize `projectDir`, for example with `fs.realpathSync.native`), not here.
