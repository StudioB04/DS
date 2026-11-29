# @studio_b04/ds

**StudioB04 Design System** — A React component library and CSS token system for building consistent, accessible user interfaces across StudioB04 platforms.

[![npm](https://img.shields.io/npm/v/@studio_b04/ds)](https://www.npmjs.com/package/@studio_b04/ds)
[![license](https://img.shields.io/github/license/StudioB04/DS)](./LICENSE)
[![storybook](https://img.shields.io/badge/storybook-live-ff4785)](https://studiob04.github.io/DS)

---

## Table of Contents

- [Requirements](#requirements)
- [Installation](#installation)
- [What's included](#whats-included)
- [CSS Tokens](#css-tokens)
  - [Design tokens](#design-tokens)
  - [Theming](#theming)
  - [Reset](#reset)
  - [Tailwind 4 theme](#tailwind-4-theme)
- [Components](#components)
- [Provider](#provider)
- [Utils](#utils)
- [Development](#development)
- [Release](#release)

---

## Requirements

| Peer dependency | Version   |
| --------------- | --------- |
| React           | `^19.0.0` |
| React DOM       | `^19.0.0` |

---

## Installation

```bash
npm install @studio_b04/ds
```

---

## What's included

| Export     | Path in package                        | Description                                      |
| ---------- | -------------------------------------- | ------------------------------------------------ |
| Components | `@studio_b04/ds/uikit`                 | React UI components                              |
| Layout     | `@studio_b04/ds/layout`                | Layout components (`Masonry`)                    |
| Provider   | `@studio_b04/ds`                       | `StudioB04Provider` and its hooks                |
| Utils      | `@studio_b04/ds/utils`                 | Helpers for strings, numbers, arrays and the DOM |
| CSS tokens | `@studio_b04/ds/styles/tokens`         | Design tokens (variables + themes)               |
| CSS reset  | `@studio_b04/ds/styles/reset`          | Opinionated browser reset                        |
| Tailwind   | `@studio_b04/ds/styles/tailwind-theme` | Tailwind 4 `@theme` mapping of the tokens        |

---

## CSS Tokens

### Design tokens

Import the full token sheet to get all CSS custom properties on `:root`:

```css
/* In your global CSS */
@import "@studio_b04/ds/styles/tokens";
```

This single import includes all token categories:

| Category      | Custom property prefix | Example                                      |
| ------------- | ---------------------- | -------------------------------------------- |
| Colors        | `--ds-color-*`         | `--ds-color-gray-500`, `--ds-color-teal-400` |
| Spacing       | `--ds-spacing-*`       | `--ds-spacing-4`                             |
| Sizing        | `--ds-size-*`          | `--ds-size-icon-md`                          |
| Border radius | `--ds-radius-*`        | `--ds-radius-md`                             |
| Borders       | `--ds-border-*`        | `--ds-border-primary-default`                |
| Shadows       | `--ds-shadow-*`        | `--ds-shadow-md`                             |
| Typography    | `--ds-font-*`          | `--ds-font-sans`, `--ds-font-lg`             |
| Transitions   | `--ds-transition-*`    | `--ds-transition-regular`                    |

**Color palettes available:** Gray · Teal · Fuschia · Green · Orange · Blue · Red · Purple

### Theming

The design system ships with a **light** and **dark** theme using semantic tokens. Each token is defined once with `light-dark()`, in `src/styles/themes/theme.css`. By default the theme follows the operating system (`prefers-color-scheme`).

**Semantic token categories:**

| Category   | Prefix          | Example                   |
| ---------- | --------------- | ------------------------- |
| Text       | `--ds-text-*`   | `--ds-text-primary`       |
| Background | `--ds-bg-*`     | `--ds-bg-secondary`       |
| Border     | `--ds-border-*` | `--ds-border-primary-1px` |

**Forcing a theme** is handled via a `data-ds-theme` attribute on a parent element (typically `<html>`), which sets `color-scheme` and always wins over the operating system:

```html
<!-- Follows the operating system (no attribute, SSR-safe) -->
<html></html>

<!-- Light -->
<html data-ds-theme="light"></html>

<!-- Dark -->
<html data-ds-theme="dark"></html>
```

```tsx
document.documentElement.dataset.dsTheme = "dark";
```

### Reset

An opinionated CSS reset that normalises browser defaults and applies base typographic tokens:

```css
@import "@studio_b04/ds/styles/reset" layer(theme);
```

### Tailwind 4 theme

The package ships a `tailwind-theme.css` inside `dist/` that maps all design tokens into a Tailwind 4 `@theme {}` block. To use it in a consumer project:

```css
/* tailwind.css */
@layer tailwind, theme, project;

@import "tailwindcss/theme.css" layer(tailwind);
@import "tailwindcss/preflight.css" layer(tailwind);
@import "@studio_b04/ds/styles/tailwind-theme" layer(tailwind); /* Tailwind overrides */
@import "tailwindcss/utilities.css" layer(project);

@import "@studio_b04/ds/styles/reset" layer(theme);
@import "@studio_b04/ds/styles/tokens" layer(theme); /* tokens on :root */
```

This gives you access to all token values as Tailwind utilities:

```html
<p class="text-gray-500 bg-brand-primary rounded-md shadow-sm duration-fast">…</p>
```

### Cascade layers

The design system uses three cascade layers, always in this order (later layers win):

| Layer      | Content                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------- |
| `tailwind` | Tailwind's theme and preflight, and the DS `tailwind-theme` (only when the project uses Tailwind) |
| `theme`    | The design system: reset, tokens, fonts and the component styles                                  |
| `project`  | The styles of the project that uses the design system, and Tailwind's utilities                   |

Declare the order once, at the top of your global stylesheet, and load that stylesheet before any DS component (otherwise a component can end up before `tailwind`):

```css
@layer tailwind, theme, project;
```

With this order, a utility such as `p-8` or a rule of your own overrides the matching component rule. Without Tailwind, keep the same statement and put your styles in `project`.

Sizing: `w-*`, `min-w-*`, `max-w-*` and `@container` queries share one scale (`2xs` … `5xl`), and `inline-*` / `max-inline-*` accept `page`, `prose` and `wide`.

---

## Fonts

By default, DS come with standard font for sans, serif and mono. But they can be overwritten in CSS, example :

```css
@import url("https://fonts.googleapis.com/css2?family=Red+Hat+Display:ital,wght@0,300..900;1,300..900&display=swap");
@import url("https://fonts.googleapis.com/css2?family=Red+Hat+Mono:wght@400..600&display=swap");
@import url("https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,100..900;1,100..900&display=swap");

:root {
  --ds-font-family-sans: "Red Hat Display", sans-serif;
  --ds-font-family-mono: "Red Hat Mono", monospace;
  --ds-font-family-serif: "Noto Serif", serif;
}
```

---

## Components

> 📖 **All components are documented and interactive in [Storybook](https://studiob04.github.io/DS).**

Components are exported from the UIKit sub-path:

```ts
import { Button } from "@studio_b04/ds/uikit";
```

All components:

- Are React 19 functional components
- Are marked `"use client"` for Next.js / RSC compatibility
- Extend the relevant HTML element's props (`HTMLAttributes<…>`)
- Use `clsx` for class composition and accept a `className` prop
- Are accessibility-tested with `vitest-axe`

---

## Provider

Some features (opening a dialog from code with `useDialog`, and the services to come) need `StudioB04Provider`. It is not a UI kit component: it is exported from the root of the package, and **must be added once at the root of your application**.

```tsx
// main.tsx (Vite) or the root layout (Next.js)
import { StudioB04Provider } from "@studio_b04/ds";

createRoot(document.getElementById("root")!).render(
  <StudioB04Provider>
    <App />
  </StudioB04Provider>,
);
```

Then, anywhere below it:

```tsx
import { useDialog } from "@studio_b04/ds";

const { showDialog, hideDialog } = useDialog();

showDialog({
  title: "Delete this item?",
  children: <p>This cannot be undone.</p>,
  footer: <Button label="Cancel" onClick={hideDialog} />,
});
```

- `showDialog(options)` takes the props of the `Dialog` component, except `ref`.
- Only one dialog is mounted at a time, and only while it is displayed. Showing a dialog while another one is open replaces it.
- When the dialog closes, the focus goes back to the element that opened it.
- `useDialog()` throws if it is used outside of a `StudioB04Provider`.

The provider is already added in Storybook and in the sandbox.

### Dialog without the provider

The `Dialog` is built on the native `<dialog>` and the Popover API: the browser keeps its open state, so there is no `open` prop and nothing to synchronise in your components. Give it an `id`, and open it with any button that targets it:

```tsx
import { Button, Dialog } from "@studio_b04/ds/uikit";

<Button label="Open" popoverTarget="my-dialog" />

<Dialog id="my-dialog" title="Dialog title" footer={<Button label="Close" popoverTarget="my-dialog" popoverTargetAction="hide" />}>
  …
</Dialog>
```

You can also open it from code with a `ref` (`ref.current?.open()` and `ref.current?.close()`). `Escape` and a click outside close it, unless it is `persistent`.

---

## Utils

Small framework-agnostic helpers, exported from `@studio_b04/ds/utils`. Each one is documented, with an interactive demo, under **Utils** in [Storybook](https://studiob04.github.io/DS).

| Module | Functions                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------- |
| String | `slugify`, `camelCase`, `pascalCase`, `snakeCase`, `kebabCase`, `humanize`, `capitalize`, `getInitials` |
| Number | `shorten`, `shortenFileSize`                                                                            |
| Date   | `formatDate`                                                                                            |
| Array  | `sortBy`                                                                                                |
| Timing | `debounce`, `throttle`                                                                                  |
| DOM    | `setHTMLCustomProp`                                                                                     |

```ts
import { slugify, shorten, debounce } from "@studio_b04/ds/utils";

slugify("Crème Brûlée"); // "creme-brulee"
shorten(1550000); // "1.55M"
```

---

## Development

```bash
# Install dependencies
npm install

# Start Storybook (component explorer)
npm start          # → http://localhost:6006

# Build the library
npm run build

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint
npm run lint
npm run lint:fix

# Format
npm run prettier
npm run prettier:fix
```

**Tech stack:**

| Tool                         | Role                                       |
| ---------------------------- | ------------------------------------------ |
| Vite + `vite-plugin-dts`     | Library build + type declarations          |
| `vite-plugin-lib-inject-css` | Per-component CSS injection                |
| Storybook 10                 | Component documentation                    |
| Vitest + Testing Library     | Unit & accessibility tests                 |
| ESLint + typescript-eslint   | Linting                                    |
| Prettier                     | Formatting                                 |
| Husky                        | Pre-commit hooks (lint → prettier → tests) |

---

## Release

Releases are published to npm manually via the **GitHub Actions** workflow.

Before the first release, configure an npm automation token with publish access as the `NPM_TOKEN` secret in the repository's `npm` environment.

1. Go to **Actions** → **Release** → **Run workflow**
2. Choose a version bump (`patch` / `minor` / `major`) or enter an exact version
3. Optionally check **Dry run** to test the full pipeline without publishing

The workflow always checks out `main`, runs lint → type check → tests → build → `npm publish`, then commits the new version, creates its tag, and creates a GitHub Release with auto-generated notes.
