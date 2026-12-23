# Erno instructions

- Keep the existing vanilla JavaScript, HTML, and CSS architecture; do not add a framework.
- Keep cube rules in `src/cube/`, state mutations in `src/state.js`, and DOM rendering in `src/ui/`.
- Before changing UI state or subscriptions, read `src/state.js`. Preserve the module exports and subscriber/render pattern described in `README.md`.
- Use Node.js 24+ and npm. Run `npm ci` when dependencies need installing.
- After implementation changes, run `npm run build`. Do not edit `dist/` directly.
- Keep changes small and compatible with the existing browser UI.

When reviewing changes, do not edit files. Check cube move correctness, state/store consistency, UI rendering regressions, and build failures. Report only actionable findings, ordered by severity, with file and line references.
