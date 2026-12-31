# CLAUDE.md — @studio_b04/ds

React 19 design system for StudioB04 websites, published to npm as `@studio_b04/ds`.
Storybook: https://studiob04.github.io/DS

## Commands

```bash
npm start                 # Storybook → http://localhost:6006
npm run sandbox:install   # once: installs .sandbox/ own deps (React, Vite, Tailwind)
npm run sandbox           # Local Vite + Tailwind playground (.sandbox/), imports src/ directly
npm run build             # Clean + vite build → dist/
npm test                  # Vitest (watch)
npm run test:coverage     # Single run + v8 coverage → coverage/
npx vitest run src/components/uikit/Button/Button.test.tsx   # one file
npm run lint / lint:fix   # ESLint (type-checked, sonarjs, jsx-a11y)
npm run prettier:fix      # Prettier (printWidth 120, double quotes, trailing commas)
npx tsc --project tsconfig.eslint.json --noEmit              # type check (as CI does)
```

Husky pre-commit runs: lockfile check (only registry.npmjs.org allowed in the staged lockfiles) → build → lint:fix → prettier:fix → test:coverage.
Release: GitHub Actions → "Release" workflow (manual, patch/minor/major, dry-run option). Never bump the version by hand.

## Layout

```
src/
  index.ts                     # "use client"; exports StudioB04Provider, useDialog and their types (package root ".")
  types.ts                     # shared types: Size ("sm"|"md"|"lg"), Variant (11 colors), ButtonOrLinkProps
  components/
    StudioB04Provider/         # NOT a uikit component: provider + context + useDialog (showDialog/hideDialog), exported from src/index.ts
  components/layout/           # layout components (Block, Masonry, PriceCard, Section), same anatomy as uikit; exported from "@studio_b04/ds/layout" (own Vite entry "layout")
    index.ts                   # "use client"; `export { default as X } from "./X/X"` + `export * from "./types"`
    types.ts                   # "use client"; `export * from "./X/X.types"`
  components/form/             # form components (InputText, InputPassword, InputTextarea, InputSelect, InputRadio, InputCheckbox, InputFile, InputRange, InputColor), same anatomy as uikit; exported from "@studio_b04/ds/form" (own Vite entry "form")
    index.ts                   # "use client"; `export { default as X } from "./X/X"` + `export * from "./types"`
    types.ts                   # "use client"; `export * from "./X/X.types"` (public types only)
    FormItem/                  # NOT exported: shared container of every form component, see "Form components" below
  components/uikit/
    index.ts                   # "use client"; `export { default as X } from "./X/X"` (alphabetical)
    types.ts                   # "use client"; `export * from "./X/X.types"` (alphabetical)
    <Component>/               # one folder per component (see below)
  utils/                       # pure helpers, one folder each (string, number, array, debounce, throttle, htmlCustomProp) + index.ts barrel
                               # each has <name>.test.ts and <name>.stories.tsx (title "Utils/<Name>", docs via autodocs, helpers in .storybook/UtilDemo.tsx)
  hooks/index.ts               # empty for now (built as entry, not in package exports)
  styles/
    themes/variables/*.css     # primitive tokens on :root (colors, spacing, size, radius, typography, shadows, borders, transitions)
    themes/theme.css           # semantic tokens (--ds-text-*, --ds-bg-*, --ds-border-*, focus ring), one `light-dark()` definition each
    themes/tokens.css          # aggregates variables + theme  → export "./styles/tokens"
    reset.css                  # → export "./styles/reset"
    base.css                   # body colors, focus-visible ring, print, [popover]
    styles.stories.tsx         # Storybook "Foundations/Colors" page (palette + semantic tokens, swatches read from the live CSS)
    tailwind-theme.css         # Tailwind 4 @theme mapping (var(--ds-*) references; only the container widths are literal rem values) → export "./styles/tailwind-theme"
.storybook/                    # Storybook 11; theme toolbar sets data-ds-theme on <html>; decorators wrap every story in StudioB04Provider
.sandbox/                      # self-contained dev playground with its OWN package.json/node_modules, never shipped
                               # excluded from root ESLint + tsconfig.eslint.json; `npm run typecheck` inside it
  vite.config.ts               # sandbox Vite config (root = .sandbox, aliases → ../src)
  build-theme.mjs              # inlines DS CSS into .sandbox/public/theme.css (outside Tailwind pipeline)
  App.tsx, main.tsx, index.html, index.css, tsconfig.json
```

Path aliases (tsconfig + vite): `$/*` → `src/*`, `$uikit` → `src/components/uikit`, `$layout` → `src/components/layout`, `$form` → `src/components/form`, `$utils` → `src/utils`.
Package exports: `.`, `./uikit`, `./layout`, `./form`, `./utils`, `./hooks`, `./styles/tokens`, `./styles/reset`, `./styles/tailwind-theme` (built to `dist/styles/*.css`; the sandbox resolves them to `src/styles` through aliases in `.sandbox/vite.config.ts`).
Build: Vite lib mode, ES only, `preserveModules`, `vite-plugin-lib-inject-css` (each component's CSS is imported by its JS), `vite-plugin-dts`. Externals: react, react-dom, react/jsx-runtime, clsx.

## Component anatomy

`src/components/uikit/<Name>/`:

| File                 | Content                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `<Name>.tsx`         | `export default function <Name>(…)`; imports `./<Name>.css`         |
| `<Name>.types.ts`    | `export interface <Name>Props extends <HTML attrs of root element>` |
| `<Name>.css`         | `.ds-<name>` block, BEM modifiers, local CSS vars                   |
| `<Name>.test.tsx`    | Vitest + Testing Library + axe                                      |
| `<Name>.stories.tsx` | `title: "Components/uikit/<Name>"`, `StoryObj<<Name>Props>`         |
| `<Name>.utils.ts`    | optional helpers (e.g. FocusTrap, `Icon.utils.ts`)                  |

Then register in `uikit/index.ts` and `uikit/types.ts`.

No `.mdx` pages: Storybook docs are generated by `autodocs` (`tags: ["autodocs"]` in `.storybook/preview.ts`). Don't create `.mdx` files. The only exception is the welcome page `.storybook/Introduction.mdx` (project overview, usage, contributing), illustrated by real components in `.storybook/IntroductionShowcase.tsx`; keep it up to date when the package API or the workflow changes.

Stories: declare `const defaultArgs: <Name>Props = { … }` with the component's default values (plus a sample value for required props and `false` for booleans), and start every story's `args` with `...defaultArgs`, overriding only what differs. This way every control has a value in Storybook.

### Form components

`src/components/form/<Name>/` (same files as a uikit component, story title `Components/form/<Name>`), registered in `form/index.ts` and `form/types.ts`. Every field is wrapped in `FormItem` (internal, never exported, so it has no story of its own: only tests; its `FormItem.stories.utils.ts` is not a story file but the helper shared by the field stories, see below), which owns the label, the icons, the help / error / success message and the box of the field (border, background, height, padding):

- Shared props live in `FormItem.types.ts`: `FormItemFieldProps` (`size`, `label`, `labelHelper`, `tooltip`, `invisibleLabel`, `helpMessage`, `error`, `errorMessage`, `success`, `successMessage`, `disabled`). A field's props extend `CustomInputType` (native input attributes without `children | type | size | disabled`, plus `FormItemFieldProps`) and narrow `type`; `InputTextarea` uses `CustomTextareaType` (native textarea attributes without `children | disabled`) and `InputSelect` uses `CustomSelectType` (native select attributes without `children | disabled | multiple | size`), and `InputRadio` uses `CustomRadioType` (native input attributes without `children | type | size | disabled | checked | defaultChecked`, with `value` / `defaultValue` as strings) plus `radios: { label, value }[]`. `iconStart` / `iconEnd` are only on `FormItemProps`: a field declares the ones it supports in its own props (`InputPassword` has no `iconEnd`, `InputTextarea` has none) and passes them explicitly to `FormItem`; they are not in `formItemKeys`, so `splitFormItemProps` leaves them with the field props.
- A field component takes `id` (falls back to `useId()`), then `const [formItemProps, inputProps] = splitFormItemProps(props)` (`FormItem.utils.ts`; `className` and `style` go to the `FormItem` root, everything else to the native control). It renders `<FormItem id={inputId} {...formItemProps}>` around the control, which gets `className="ds-<name>"`, `id`, `disabled`, `aria-invalid` (error and not disabled), `aria-label` (only when `invisibleLabel`, since the `<label>` is then not rendered) and `aria-describedby="{id}-message"` (the `id` of the message), then `{...inputProps}` last.
- Status priority is `disabled`, then `error`, then `success` (a disabled field shows neither). The state and size modifiers are on the `FormItem` root (`ds-form-item--size-*`, `--error`, `--success`, `--disabled`) and set `--ds-form-item-*` custom properties, inherited by the control. A field has no CSS file of its own unless it needs more than the box drawn by `FormItem.css`.
- Field stories import `formItemDefaultArgs`, `formItemArgTypes`, `formItemDecorators` and `formItemStories(defaultArgs, "<Name>")` from `$form/FormItem/FormItem.stories.utils` (the `.utils` suffix keeps it out of the Storybook, ESLint and coverage story globs, which all expect a default export) and spread them: `const defaultArgs = { ...formItemDefaultArgs, … }`, `argTypes: { ...formItemArgTypes, … }`. `formItemStories` builds the stories every field shares (`Default`, `Standalone`, `WithError`, `WithSuccess`, `Disabled`, `WithLabelHelper`, `WithTooltip`); each story file still re-exports them one by one (`export const Default = stories.Default;`, because Storybook indexes named exports statically) and writes its own specific stories by hand (e.g. `WithIconEnd`). `formItemStories` also writes each story's `parameters.docs.source.code` (the JSX shown by "Show code"): with `features.docgenServer` Storybook computes that snippet statically from the story file and cannot follow `stories.Default`, so the helper writes it itself from the `args`; the `children` of `defaultArgs` (e.g. the `<option>` elements of `InputSelect`) are serialized to JSX (elements, fragments, text; a custom component is named after its `displayName` or function name).
- Adding a prop shared by all fields: add it to `FormItemFieldProps`, to the `formItemKeys` list in `FormItem.utils.ts` (type-checked with `satisfies`), and handle it in `FormItem.tsx`.
- Group mode: `FormItem` takes `group` for a field made of several controls (`InputRadio`, `InputCheckbox`). The root stays a `<div>` (class `ds-form-item--group`; no `<fieldset>`, so a group can sit inside the consumer's own fieldsets), the label becomes a `<div id="${id}-label">` instead of a `<label htmlFor>` and the children go in `.ds-form-item__group` (a column) instead of the bordered `.ds-form-item__inner` box, so `iconStart` / `iconEnd` are ignored. The field itself puts `role="radiogroup"`, `aria-labelledby="${id}-label"` (or `aria-label` with `invisibleLabel`), `aria-invalid` and `aria-describedby` on the root (they reach it through `FormItem`'s rest props), and `disabled` / `name` / `required` / the other attributes on each native input; `id` is only the base of the message ids. `InputRadio` renders one `<label class="ds-input-radio">` per entry of `radios` (`{ label, value, id?, tooltip? }`: the optional `tooltip` adds an info icon after the text), wrapping the native `<input class="ds-input-radio__input">` and `.ds-input-radio__label`; `ds-input-radio` is therefore NOT on the `FormItem` root (`className` goes to the root as for the other fields), and the radio is drawn from the `--ds-form-item-*` custom properties set by the state modifiers (error, disabled). Each radio gets `id` = the option `id` or `${id}-${value}`, `name` = `name` or the base `id`; the group's `value` / `defaultValue` are compared with each option's `value` to set `checked` / `defaultChecked`. `InputCheckbox` follows the same structure (`.ds-input-checkbox`, `checkboxes: { label, value, id?, tooltip?, disabled?, indeterminate? }[]`, group `role="group"`), with `value` / `defaultValue` as `string[]`, a per-option `disabled` (the option then overrides `--ds-form-item-color` / `--ds-form-item-border-color` locally to look like a disabled group), `aria-invalid` on each checkbox (not on the group, since `aria-invalid` is not supported by `role="group"`), no `required` (it would apply to every box), and `indeterminate` set as a DOM property from a ref callback (it cannot be an attribute; the browser clears it when the user toggles the box, so the consumer updates it in `onChange`). The check and dash icons are CSS masks of the `::before` pseudo-element, fed by `IconDataUri` through inline custom properties.
- `InputFile`: a native `<input type="file">` (transparent, stretched over the clickable area, so the field keeps its label, its focus ring, its `aria-*` and its form submission) inside a normal `FormItem`. `size` is `"sm" | "md" | "lg" | "xl"` (`InputFileSize`, in `InputFile.types.ts`; `CustomFileType` omits `size` from `FormItemFieldProps`, and `formItemStories` accepts it): `xl` is passed to `FormItem` as `md` (so no text is larger than `text-md`) and draws a dashed drop zone (`.ds-input-file--size-xl`, styled from `.ds-form-item__inner:has(...)`: an icon from `icon`, `dropLabel` and `uploadLabel`), the other sizes draw a `.ds-input-file__button` (red in error) followed by the `placeholder` ("Select a file…", "Select files…" with `multiple`) and `icon` (none by default; the only icon prop of this field). The native `value` / `defaultValue` / `onChange` are replaced by a `File[]` (`value`, `defaultValue`, `onChange(files)`) and `input.files` is rewritten from it with `DataTransfer` (`setInputFiles`), so a form submission always matches the displayed list. Without `multiple` a new file replaces the previous one; with `multiple` new files are appended (`isSameFile` ignores duplicates). Drag and drop is handled on the root for every size (`matchesAccept` applies `accept` to the dropped files; `ds-input-file--dragging` is styled on the inner box); the handlers always cancel the browser default, so a file dropped on a disabled field is not opened by the browser. Once there are files, `sm` to `lg` show a `popovertarget` trigger (the file name, or `countLabel(count)`) that opens a `popover="auto"` list anchored to the field like `InputSelect`, and `xl` lists them in the zone as a bulleted list without borders (`bulleted`: no file icon), followed by a compact drop row; each row has the icon, the name (plain text, never Markdown), `formatFileSize` and a remove button named by `removeLabel(name)`. After a removal the focus goes to the next remove button, or to the input when the list is empty. All texts are props (`placeholder`, `uploadLabel`, `dropLabel`, `countLabel`, `removeLabel`). In the tests, stub `DataTransfer` and `HTMLInputElement.prototype.files` (jsdom has neither) and use `fireEvent.change(input, { target: { files } })`, since `userEvent.upload` defines a read-only `files`.
- `InputRange`: one component for a single value and, with `dual`, a `[min, max]` pair (`InputRangeProps` is the union of `InputRangeSingleProps` and `InputRangeDualProps`, discriminated by `dual`; `CustomRangeType` omits the native `value`, `defaultValue`, `onChange`, `min`, `max`, `step` and `placeholder`; `defaultValue` / `value` / `onChange` take a number, or a pair with `dual`; the field is controlled when `value` is set). Each thumb is a `.ds-input-range__thumb` element (the knob is drawn in CSS, never with `::-webkit-slider-thumb` / `::-moz-range-thumb`) that contains a native `<input type="range">`, transparent and with `pointer-events: none`, which keeps the keyboard (arrows, `PageUp`, `PageDown`, `Home`, `End`), the focus, the label, `aria-*` and the form submission (`name` and the other native attributes go to every input; the first input has the `id`, the second `${id}-max`, and with `dual` the inputs and text boxes are named `${label}, ${minLabel}` / `${label}, ${maxLabel}`). The pointer is handled on `.ds-input-range__track` (`onPointerDown` / `onPointerMove` / `onLostPointerCapture`, with pointer capture on the thumb): a click on the track moves the closest thumb (`getNearestThumb`), a press on a thumb keeps the grabbed point, `getPointerRatio` takes the thumb size and `direction: rtl` into account, and `touch-action: none` is on the track. `constrainValues` snaps to the `step` (`snapToStep`, always on the step grid from `min`), keeps the values in `[min, max]`, stops a thumb on the other one and applies `minGap` (`dual` only); `normalizeValues` does the same for the value given by the parent, and starts at the middle (a quarter and three quarters with `dual`). The text boxes (`showInput`, on by default, `RangeBox`) are `.ds-input-range__box` inputs as wide as three digits, and wider for longer bounds (`--ds-input-range-digits`); the text is validated on `Enter` (which never submits the form) or blur, `Escape` restores the value, `ArrowUp` / `ArrowDown` add or remove a `step`, and an unreadable text restores the previous value. Without text boxes the thumbs are wrapped in the `Tooltip` of the DS, showing their value when hovered, focused or dragged. `showBounds` shows `min` and `max` under the track. The focus ring is drawn on the knob and on the text box, never on the whole `.ds-form-item__inner` (the rules of `FormItem` are cancelled with `:has(.ds-input-range)`), and only for the keyboard: `ds-input-range--pointer` is set by a pointer press and removed by the next key or blur. The selectors of the text boxes start with `.ds-form-item .ds-form-item__inner` to win over the `input` rules of `FormItem`. In the tests, mock `getBoundingClientRect` (track and thumbs), `setPointerCapture` and `togglePopover`, and fire pointer events with `clientX`.
- `InputColor`: a color swatch followed by the value as text, in a normal `FormItem`. The swatch (`.ds-input-color__swatch`) is a square almost touching the edges of the box (`--ds-input-color-swatch-size` is the height of the field minus `2 * (--ds-input-color-inset + 1px)`, where the inset is `--ds-spacing-xs + 1px`, with the same inset on the left and a concentric radius); it is drawn over a checkerboard with `--ds-input-color-value` set on the root, and contains a native `<input type="color">` (transparent, stretched over it, `.ds-input-color__picker`), so a click, `Enter` or `Space` opens the picker of the browser, which is never styled; it is named `${label}, ${pickerLabel}` (`pickerLabel`, `Choose a color` by default). `iconEnd` (none by default, the only icon prop of this field) is passed to `FormItem`. The text input (`.ds-input-color__text`) gets the `id`, the `name` and the other native attributes, and is the one the label points at. `format` (`InputColorFormat`: `"hex"` by default, `"rgb"`, `"hsl"`, `"oklch"`) sets the text, `value`, `defaultValue` and what `onChange(value: string)` receives (`#be123c`, `rgb(190 18 60)`, `hsl(345 83% 41%)`, `oklch(0.514 0.198 17)`); `CustomColorType` omits the native `value`, `defaultValue`, `onChange`, `min`, `max`, `step` and `placeholder`. The picker of the browser always opens in its own format (HEX in Chrome): no web API changes it, and the alpha attribute of the native input is not supported by Chrome, so the color is always opaque (there is no `alpha` prop: an alpha channel in a given or typed value is read and ignored). `InputColor.utils.ts` holds the pure helpers: `parseColor` (hex with 3, 4, 6 or 8 digits with or without `#`, `rgb()`, `hsl()`, `oklch()`, `color(srgb …)`, comma or space syntax, optional `/ alpha`) returns an `Rgb` (integers 0 to 255) or `undefined`, and `formatColor` writes it back (`oklch` is clamped to the sRGB gamut on the way in). The displayed text is always `formatColor(color, format)`: a missing or unreadable value is black, a value in another format is converted. The color picked or typed by the user is kept in a `known` state next to its text, so a parent that echoes the value does not lose precision in a format that drops information (the hue of a grey in `hsl`, for example); the picker is given `toHex(color)`. The text keeps a `draft` while it is edited: `Enter` (never submits the form) or a blur validates, `Escape` cancels, an unreadable text restores the previous color, and the swatch changes only when the text is validated; a valid color in another format is accepted and rewritten in `format`. The focus ring is drawn on the swatch for the picker and, as for every field, on the whole `.ds-form-item__inner` for the text; the hover shadow of `FormItem` is cancelled while only the swatch is hovered or focused (`:has(.ds-input-color__picker:…):not(:has(.ds-input-color__text:…))`). In the tests, jsdom sanitizes a color input to `#rrggbb`, so fire `change` events on the picker with hex values.
- Character counter: `FormItem` takes a `counter` (`{ length, max }`) and renders it on the right of the message line (`ds-form-item__footer`), red above `max`. A free-text field (`InputText`, `InputTextarea`) gets it by extending `CharacterLimitProps` (`blockOverMax`; `maxLength` is the native prop) and calling `useCharacterCounter({ id, value, defaultValue, maxLength, blockOverMax, onChange })` from `FormItem.utils.ts`, which returns `counter` (for `FormItem`), `describedBy` (the control's `aria-describedby`) and `fieldProps` (`maxLength` and `onChange`, to spread on the control before the remaining props). The native `maxlength` is only set with `blockOverMax`, otherwise the text can exceed the limit.

### Comments

- Don't add comments (JSDoc, CSS or inline) unless the user asks. Keep the existing ones as they are.
- Comments are always written in English.

### TSX conventions

- Destructure props with defaults in the signature (`size = "md"`, `variant = "brand"` / `"neutral"`), pull out `className`, spread `...restProps` last on the root.
- Classes via `clsx`: `"ds-x"`, `` `ds-x--size-${size}` ``, `` `ds-x--variant-${variant}` ``, boolean modifiers `flag && "ds-x--flag"`, then `className`.
- Text labels go through `<Markdown allowTags={["strong","em","br"]} inline>` (label is a required `string`); `inline` renders a `<span>` wrapper instead of a `<div>`, which is required whenever the text sits inside a paragraph, a link or a button.
- Icons: `<Icon src="lucide-name" />` (lucide-static sprite; also accepts a sprite URL or inline `<svg>` string). Icon props are `iconStart` / `iconEnd` / `iconOnly`. To draw a Lucide icon from CSS (`mask` of a pseudo-element such as `::picker-icon`), do not write an inline SVG in the stylesheet: call `lucideDataUri("name")` (`$uikit/Icon/Icon.utils`) and pass the result to the CSS as a custom property in an inline `style` (see `InputSelect`).
- Button/Link polymorphism: `const C = (href ? "a" : "button") as ElementType`; `external` → `target="_blank"` + `rel="noopener noreferrer"` + external-link icon.
- Internal imports use aliases: `import Icon from "$uikit/Icon/Icon"`, `import type { Variant, Size } from "$/types"`.
- `import type` is mandatory (ESLint). No `any`.

### CSS conventions

- Root `.ds-<name>`, elements `.ds-<name>__<el>`, modifiers `.ds-<name>--<prop>-<value>`. Never style bare HTML selectors (the only exception: the native `option`, `optgroup` and `selectedcontent` elements of `InputSelect`, nested under `.ds-input-select`, which the consumer provides as `children`).
- Native CSS nesting (`&`). Section comments `/* ##### SIZE ##### */`, `SHAPE`, `TYPE`, `VARIANTS`.
- Pattern: modifiers only set component-local custom props (`--ds-<name>-color`, `--ds-<name>-background-color`, `…_hover`, `--ds-<name>-font-size`, `--ds-<name>-padding-inline`); the root rule consumes them.
- Use semantic tokens only (`--ds-text-*`, `--ds-bg-*`, `--ds-border-*`) + scale tokens (`--ds-spacing-*`, `--ds-size-Npx`, `--ds-radius-*`, `--ds-font-size-text-*`, `--ds-line-height-*`, `--ds-font-weight-*`, `--ds-transition-*`). Never the primitive `--ds-color-*` in components.
- Wrap a component's CSS in `@layer theme { … }`; `@property` and `@keyframes` stay outside the layer. The layers are `tailwind, theme, project` everywhere: `tailwind` holds Tailwind and `tailwind-theme` (sandbox only), `theme` holds the reset, tokens, fonts and components, `project` holds the app's own styles and Tailwind's utilities (`tailwindcss/utilities.css`). The order is declared once in the global styles (`.storybook/storybook.css`, `.sandbox/sandbox.css`), which must load before any component: Storybook loads it first through `previewAnnotations` in `.storybook/main.ts` (`.storybook/global.ts`), the sandbox through a `<link>` in `.sandbox/index.html` (the generated `public/theme.css` repeats the statement from `sandbox.css`). Never import these files after a component.
- Logical properties (`inline-size`, `block-size`, `padding-inline`, `margin-inline-start`).
- Every `Variant` needs a rule: neutral, inverse, brand, alt, green (alias success), red (alias error), orange (alias warning), blue (alias info), purple. Solid fills use `--ds-bg-<v>-solid` (+ `_hover`) with `--ds-text-inverse-primary`; tinted fills use `--ds-bg-<v>-primary` + `--ds-text-<v>-primary` + `--ds-border-<v>-primary` (or `-solid`).

### Tests

- `describe("<Name> component")`; first test is axe: `expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations()`.
- Then default classes, each modifier (`it.each` over variants), conditional elements (`.ds-x__icon--start`), a11y attributes.

## Theming

Semantic tokens live in `src/styles/themes/theme.css` as `light-dark(<light>, <dark>)` on `:root` with `color-scheme: light dark` (follows the OS). `:root[data-ds-theme="light|dark"]` only forces `color-scheme`, so an explicit attribute on `<html>` always wins. Tokens identical in both themes are plain `var()` references. Never duplicate a token in a second file.

## Known inconsistencies (to be aware of)

- `.github/copilot-instructions.md` is partly outdated (mentions `components.js`, `src/components/index.ts`, `styles.css`, `@` alias). This file reflects the actual code.
- `Button.types.ts` / `Link.types.ts` type icons as `IconProps["name"]` (= loose `string`); `Badge` uses `LucideIconName` (strict). Prefer `LucideIconName`.
- `Badge` / `Notification` props extend `HTMLAttributes<HTMLDivElement>` but render a `<span>`.
- `Loader.types.tsx` / `Notification.types.tsx` use `.tsx` instead of `.ts`.
- `FocusTrap` exists but is not exported from `uikit/index.ts`.
