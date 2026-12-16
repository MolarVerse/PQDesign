# PQDesign

`````{container} pq-hero
One look for the PQ tools: design tokens, React controls and a terminal
renderer that PQSetup, PQViewer and PQEnalyzer share.

```{image} _static/components-light.png
:class: only-light
:alt: React example with labelled fields and units, a select, toggles and grouped conditions
```

```{image} _static/components-dark.png
:class: only-dark
:alt: React example with labelled fields and units, a select, toggles and grouped conditions, dark theme
```
`````

```bash
npm install react@19 react-dom@19 lucide-react@0.468 \
  "https://github.com/MolarVerse/PQDesign/releases/download/v0.5.0/molarverse-pq-design-0.5.0.tgz"
```

```tsx
import { Field, Toggle, Modal } from "@molarverse/pq-design";
import "@molarverse/pq-design/styles.css";
```

Node.js 20 or newer. The picture is the
[example in this repository](https://github.com/MolarVerse/PQDesign/blob/main/docs/examples/gallery.tsx),
built with release 0.5.0.

```{container} pq-cards
- [**Get started**](getting-started.md)
  Install, render one control, open a dialog and search.
- [**Controls**](reference.md#controls)
  Every React export and the properties it needs.
- [**Tokens and dark mode**](reference.md#tokens)
  Colours, fonts and spacing as CSS variables.
- [**Terminal**](terminal.md)
  Wordmarks, help and event logs for Python tools.
```

Reference: [package exports](reference.md#package-exports) ·
[manual styling](reference.md#documentation-styling) ·
[release steps](reference.md#change-and-release)

```{toctree}
:hidden:

getting-started
reference
terminal
```
