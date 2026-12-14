# Contributing

Thanks for helping out!

## Setup

Requires Node `^20.19`, `^22.12` or `>=24` (see `.nvmrc`).

```bash
npm install
npm run demo     # http://localhost:4200, libraries compiled from source with live reload
```

## Project layout

| Path | What |
|---|---|
| `projects/coachmark` | `@ngxlume/coachmark` |
| `projects/spotlight` | `@ngxlume/spotlight` |
| `projects/demo` | Demo app with a settings panel for every option |

## Before opening a pull request

```bash
npm test            # unit tests for both libraries (Vitest)
npm run build:libs  # build both packages into dist/
npm run build:demo
```

The live demo (https://rajatbyte.github.io/ngx-lume/) is rebuilt and deployed automatically on every push to `main`.

- Keep the libraries free of app-specific code (no hard-coded icon fonts, brand colours or Ionic components). New look-and-feel settings should be CSS variables; new behaviour should be a config option with a sensible default.
- Keep Angular `>=20` compatibility.
- Document new options and CSS variables in `DOCUMENTATION.md` and the package README, show them in the demo, and add a line to `CHANGELOG.md`.

## Commit messages

Short, imperative: `coachmark: add closeOnBackdropClick option`.
