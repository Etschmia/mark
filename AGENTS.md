# AGENTS.md

This file is superseded by [CLAUDE.md](./CLAUDE.md), which contains all relevant project documentation for AI agents.

For detailed implementation information, refer to the source code directly.

## Cursor Cloud specific instructions

### Services

- **Vite Dev Server** (`npm run dev`): The only service to run. Pure client-side SPA on port 5173. No backend, database, or Docker required.

### Running & Testing

- Commands are documented in `CLAUDE.md`. Key ones: `npm run dev`, `npm run build:dev`, `npm run build`.
- There is **no ESLint** configured; no `npm run lint` script exists. Use `npm run typecheck` (`tsc --noEmit`) for type checking; it must stay error-free.
- `npm run build` runs the type check first and fails on type errors. `npm run build:dev` (used by Tauri) skips it; the release workflow runs `npm run typecheck` separately.
- There are no automated tests and no test runner configured.
- Tauri desktop build (`npm run tauri:dev`) requires a Rust toolchain and is **not needed** for web development.
