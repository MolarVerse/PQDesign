# Reference

![Tokens generate CSS; applications import CSS and React controls separately.](_static/design-flow.svg)

## Package exports

| Import | Contents |
| --- | --- |
| `@molarverse/pq-design` | React controls, their exported types, `rankCommands` and `SearchableCommand` |
| `@molarverse/pq-design/styles.css` | Token stylesheet, base rules and component CSS |
| `@molarverse/pq-design/app-header.css` | Header layout alone, for apps with their own page styles |
| `@molarverse/pq-design/search-trigger.css` | Search-button styles alone |
| `@molarverse/pq-design/tokens.css` | Generated CSS custom properties, light and dark |
| `@molarverse/pq-design/tokens.json` | Source design values |
| `@molarverse/pq-design/terminal.py` | Python terminal renderer, see [Terminal](terminal.md) |
| `@molarverse/pq-design/remote.py` | Python remote web startup helper |

## Controls

| Export | Required properties | Use |
| --- | --- | --- |
| `Field` | `label`, one control element as `children` | Labelled input; optional `unit`, `info`, `controlId`, `wide` |
| `Choice` | `label`, `value`, `options`, `onChange` | Select control; options contain `value` and `label`; optional `info`, `wide` |
| `Toggle` | `label`, `checked`, `onChange` | Boolean control; optional `detail`, `info`, `disabled`, `className` |
| `Group` | `title`, `children` | Section of related fields; optional `info` |
| `ConditionRow` | `icon`, `title` | Lucide icon and heading; optional fields, `hint`, `info`, `toggle`, `action`, `className` |
| `Modal` | `open`, `title`, `onClose`, `children` | Native dialog; optional `subtitle` and `size`: `md`, `lg`, `full`, `input` |
| `Info` | `text` | Supplementary text shown on hover, focus or click |
| `CommandPalette` | `open`, `commands`, `groupOrder`, `onClose` | Searchable dialog; optional `placeholder` |
| `AppHeader` | `name`, `logo`, `search` | Logo, title, search and actions; optional `context`, `files`, `actions`, `status`, `modes`, `mobileSearch`: `inline`, `row` |
| `SearchTrigger` | `label`, `shortcut`, `open`, `onOpen` | Search bar that becomes an icon on phones; optional `accessibleName`, `disabled`, `mobile`: `icon`, `bar` |
| `HeaderStatus` | `checks` | Status button with a dialog listing each check as `pass`, `fail`, `pending` or `skipped` |
| `AutoRefreshButton` | `active`, `onToggle` | Pause or resume auto-refresh; optional `disabled`, and `label` for a text label beside the icon |
| `ThemeToggle` | none | Cycles System, Light and Dark; optional `disabled`, `className` |
| `HelpButton` | `open`, `onClick` | Header help button; optional `disabled` |
| `HelpPanels` | `page`, `onPage`, `docs`, `intro`, `groups` | Help and keyboard-shortcut dialog; optional `shortcutOptions` |
| `DialogHeading` | `title`, `onClose` | Dialog title with a close button; optional `subtitle`, `closeLabel` |

Controlled values are returned through `onChange`. The consumer updates
state. Closing a dialog calls `onClose`; the consumer sets `open` to `false`.

Type exports are `FieldProps`, `ChoiceOption`, `ChoiceProps`, `ToggleProps`,
`GroupProps`, `ConditionRowProps`, `Command`, `CommandPaletteProps`,
`SearchableCommand`, `SearchTriggerProps`, `AppHeaderProps`,
`HeaderStatusProps`, `HealthCheck`, `HelpPage`, `ThemeToggleProps`,
`ThemePreference` and `ResolvedScheme`.

`useHealthProbe(url, accepts)` fetches a JSON health URL every 30 s with a 5 s
timeout and returns `pending`, `pass` (with the data) or `fail`. Pass its
state to `HeaderStatus`.

### Command search

Commands require `id`, `group`, `label` and a `run` callback. Optional
`detail`, `hint` and `keywords` provide searchable text. `featured` includes
a command in the empty-query list; `current` marks the active choice;
`disabledReason` prevents execution and supplies the displayed reason.

```ts
import { rankCommands, type SearchableCommand } from "@molarverse/pq-design";

const commands: SearchableCommand[] = [
  { id: "temperature", group: "Analysis", label: "Temperature", featured: true },
  { id: "energy", group: "Analysis", label: "Energy", keywords: ["potential"] },
];

const matches = rankCommands(commands, "potential", ["Analysis"]);
// matches[0].id === "energy"
```

Search normalizes case and accents, then matches words in labels and search
text. Every query word must match. `rankCommands` returns the original
objects ordered by score, group order and original position. The palette
displays those results in groups; groups absent from `groupOrder` come last.
Arrow keys move selection, Enter executes, and Escape closes the palette.

## Tokens

Edit `tokens.json`, then regenerate `src/styles/tokens.css`. JSON sections
map to CSS variables as follows:

| JSON section | CSS naming | Example |
| --- | --- | --- |
| `font` | `--mono` | Font stack |
| `color`, `color-dark` | `--<name>`; `focus` becomes `--focus-color` | `--accent: #0f62fe` |
| `shape`, `space` | `--<name>` | `--radius: 0`, `--control: 32px` |
| `type` | `--type-<name>` | `--type-base-size: 14px` |
| `code`, `code-dark` | `--code-<name>` | `--code-number: #6929c4` |

Use semantic roles such as `--ink`, `--muted`, `--surface`, `--border`,
`--accent`, `--focus-color`, `--selected`, `--success`, `--warning` and
`--danger`. Three roles set the text colour on a fill:

| Text token | On fill |
| --- | --- |
| `--on-accent` | `--accent` |
| `--on-accent-soft` | `--accent-soft` |
| `--on-selected` | `--selected` |

The dark theme is blue-gray: `--background: #111417`, `--surface: #20252b`,
`--accent: #5b9bff`. The token stylesheet sets `color-scheme: light` on
`:root` and switches to `color-scheme: dark` under `:root[data-theme="dark"]`
or `@media (prefers-color-scheme: dark)` when `data-theme="light"` is not set.
The base stylesheet supplies a two-pixel keyboard focus outline and default
typography.

## Dark mode

Tokens follow the system `prefers-color-scheme`. A `data-theme="light"` or
`data-theme="dark"` attribute on `<html>` overrides it. The choice is stored
under the `localStorage` key `pq-theme`, so PQ apps on the same origin share
it, and open tabs update through the `storage` event.

1. Apply the stored preference before first paint. Call `applyStoredTheme()` in
   `main.tsx` before rendering, or inline `themeBootScript` in `index.html`
   `<head>` to avoid a flash:

```ts
import { applyStoredTheme } from "@molarverse/pq-design";

applyStoredTheme();
```

2. Place `<ThemeToggle />` in the `actions` slot of `AppHeader`. Each click
   moves to the next of System, Light and Dark. System removes the stored
   choice.
3. Read `useResolvedScheme()` (`"light" | "dark"`) for surfaces CSS cannot
   reach, such as 3D canvases and charts. It follows the stored choice and
   system changes. `useThemePreference()` returns the stored
   `"system" | "light" | "dark"` value and a setter.
4. Use the CSS variables in application stylesheets, not fixed colours.

## Change and release

From the repository root:

```bash
npm ci
npm run tokens
npm test
npm run build
npm pack
node scripts/verify-package.mjs molarverse-pq-design-0.5.0.tgz
```

Commit regenerated CSS with token changes. When exports, token values or
public component classes change, update `package.json` and the lockfile
version. Use that version in the archive verification command. The docs
workflow fails unless `docs/_static/pq-tokens.css` equals
`src/styles/tokens.css`.

The release workflow checks that a `v<version>` tag matches `package.json`
and points to a commit on `main`. It verifies the standalone archive, then
publishes the `.tgz` and `SHA256SUMS` to GitHub Releases. Consumers update
their archive URL and lockfile together. PQDesign versions are independent
of the Python application versions.

## Documentation styling

The PQ manuals use Furo with two shared files from this repository. Copy
them, the versioned `tokens.css` and `pq-logo.png` into the manual's static
assets, and record their source and checksum.

```python
html_logo = "_static/pq-logo.png"
html_favicon = "_static/pq-logo.png"
html_css_files = ["pq-tokens.css", "pq-docs.css"]
html_js_files = ["pq-docs.js"]
```

Load the tokens first. Light and dark both use the token colours.

| File | What it does |
| --- | --- |
| `pq-docs.css` | Maps Furo's variables on `body` to the tokens; styles text, code, tables, notes and collapsible `<details>` |
| `pq-docs.js` | Copies Furo's light or dark choice to `<html data-theme>` so the tokens follow it; links unlinked figures to their full size |

Body text uses the reader's system sans-serif font; headings and code use the
token mono stack. No webfont is loaded.

### Start page and cards

Two container classes build a start page:

````markdown
```{container} pq-hero
One sentence that says what the tool does.

![The main view](assets/screenshots/main-light.png)
```

```{container} pq-cards
- [**First task**](getting-started.md)
  One line about it.
```
````

`pq-hero` sets a lead sentence above one wide screenshot and widens that
page. `pq-cards` shows a list as a row of cards; each item starts with a
link, and the whole card is clickable.

To follow the theme, add each screenshot twice: the light one with the class
`only-light`, the dark one with `only-dark`.

`styles.css` includes global selectors such as `body`, `.notice` and
`.command-palette`, so a manual loads `tokens.css` instead. Application
layouts and font files stay with the consumer.

## Reproduce the gallery

Copy [the gallery files](https://github.com/MolarVerse/PQDesign/tree/main/docs/examples)
into an empty directory, then run:

```bash
npm install react@19 react-dom@19 lucide-react@0.468 \
  "https://github.com/MolarVerse/PQDesign/releases/download/v0.5.0/molarverse-pq-design-0.5.0.tgz"
npm install --save-dev esbuild@0.25.12
npx esbuild gallery.tsx --bundle --format=esm --jsx=automatic --outdir=dist
cp gallery.html dist/index.html
python3 -m http.server 9348 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:9348>. The figures in this manual were captured with
release 0.5.0, light and dark, at 1120 × 550 (phone: 390 × 844): the initial
state; Target changed to 310 K with its dialog open; and command search open.
Capture details are in [the image manifest](_static/components.source.json).
