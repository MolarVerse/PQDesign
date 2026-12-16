# <img src="docs/_static/pq-logo.png" width="48" alt="PQ logo"> PQDesign

Shared tokens, React controls and terminal presentation for the PQ tools.

![Released PQDesign controls in a React example: labelled fields with units, choice, toggles, grouped conditions and dialog action.](docs/_static/components.png)

The screenshot was taken with release 0.1.2 in light mode. Fields carry labels
and units; the application owns state, validation and layout.

```bash
npm install "https://github.com/MolarVerse/PQDesign/releases/download/v0.5.0/molarverse-pq-design-0.5.0.tgz"
```

```tsx
import "@molarverse/pq-design/styles.css";
import { Field, Toggle, Modal } from "@molarverse/pq-design";
```

| Import | Use |
| --- | --- |
| `styles.css` | Shared controls and page defaults |
| `app-header.css` | Standalone header layout for apps with custom page styles |
| `search-trigger.css` | Standalone search-button styles, for apps that do not import the full control set |
| `tokens.css` | Own controls or documentation theme |
| `tokens.json` | Design values as data |
| `terminal.py` | Shared Python wordmarks, help and event logs |
| `remote.py` | Remote web startup instructions for Python apps |

Use `AppHeader` for the shared logo, title, search and actions layout. Keep mode
switchers and health checks in each app. Use `HeaderStatus` for its check list,
`HelpButton` and `HelpPanels` for help and keyboard shortcuts, and
`AutoRefreshButton` next to the data it controls, or in the header with a
`label` when it covers the whole page.

Dark mode: put `ThemeToggle` in the header actions. It cycles System, Light
and Dark and stores the choice in the browser. See
[Dark mode](https://molarverse.github.io/PQDesign/reference.html#dark-mode).

Use `SearchTrigger` for a desktop search bar that becomes a 44 px magnifier on
phones. The app supplies the name, shortcut hint, open state, and popup. Use
`mobile="bar"` when the mobile layout has a dedicated search row.

Node.js 20+; React and React DOM 19+; Lucide React 0.400+. Commit the archive
URL and lockfile. Use the [visual guide](https://molarverse.github.io/PQDesign/getting-started.html)
and [reference](https://molarverse.github.io/PQDesign/reference.html) for
control properties, tokens and documentation styling.

Python applications vendor `python/pq_terminal.py` unchanged and require Rich
13+ and rich-argparse 1.7+. See the [terminal guide](https://molarverse.github.io/PQDesign/terminal.html).

[Source](https://github.com/MolarVerse/PQDesign) | [Releases](https://github.com/MolarVerse/PQDesign/releases) | [MIT license](LICENSE)

### Responsive header check

Keep the shared header grid: its actions column reserves enough width for the
actual controls. An equal-width column can let actions spill into Search.
App CI can use the composite action in `.github/actions/check-header` after
installing the app. It measures the visible controls in Chromium at 29 viewport
sizes and reports the control names and viewport for each collision.
