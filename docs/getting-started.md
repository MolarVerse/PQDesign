# Get started

Install the package, render one control, then add a dialog and search.

## Install

```bash
npm install react@19 react-dom@19 lucide-react@0.468 \
  "https://github.com/MolarVerse/PQDesign/releases/download/v0.5.0/molarverse-pq-design-0.5.0.tgz"
```

You need Node.js 20 or newer and a React project that bundles CSS. Commit
`package.json` and `package-lock.json`; reinstall with `npm ci`.

## Render a control

Put `<div id="root"></div>` in the HTML and this in the client entry point:

```tsx
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Field } from "@molarverse/pq-design";
import "@molarverse/pq-design/styles.css";

function TemperatureControl() {
  const [temperature, setTemperature] = useState("300");

  return (
    <Field label="Target" unit="K">
      <input type="number" min="0" value={temperature}
        onChange={(event) => setTemperature(event.target.value)} />
    </Field>
  );
}

createRoot(document.getElementById("root")!).render(<TemperatureControl />);
```

`Field` ties the label and unit to the input. Your application keeps the
state and checks the number. Import your own CSS after `styles.css`.

## Dialog

`Modal` is a native dialog. Done, Escape or the close button ends it.

```{image} _static/dialog-light.png
:class: only-light
:alt: Dialog with a Target field in kelvin set to 310 and a Done button
```

```{image} _static/dialog-dark.png
:class: only-dark
:alt: Dialog with a Target field in kelvin set to 310 and a Done button, dark theme
```

## Search

`CommandPalette` filters your commands as you type. Arrow keys select, Enter
runs, Escape closes.

```{image} _static/command-palette-light.png
:class: only-light
:alt: Command search listing Temperature and Pressure under Conditions and Steps under Run
```

```{image} _static/command-palette-dark.png
:class: only-dark
:alt: Command search listing Temperature and Pressure under Conditions and Steps under Run, dark theme
```

<details>
<summary>What each control in the example does</summary>

| Action | Control | Behaviour |
| --- | --- | --- |
| Edit Target or Thermostat | `Field`, `Choice` | Change application state |
| Change Enabled, Periodic or Restart | `ConditionRow`, `Toggle` | Return a boolean through `onChange` |
| Hover or focus the information icon | `Info` | Show supplementary text |
| Open dialog | `Modal` | Edit Target; Done, Escape or Close ends the dialog |
| Search | `CommandPalette` | Filter commands; arrow keys select, Enter runs, Escape closes |

The source is
[gallery.tsx](https://github.com/MolarVerse/PQDesign/blob/main/docs/examples/gallery.tsx);
[Reference](reference.md#reproduce-the-gallery) shows how to run it.

</details>

## Dark mode

The tokens follow the system colour scheme. To let users choose, call
`applyStoredTheme()` before the first render and put `<ThemeToggle />` in the
header. The button cycles System, Light and Dark.
[More on dark mode](reference.md#dark-mode).

## Phones

Page layout is yours. The example stacks its fields with one media query in
`gallery.css`.

```{image} _static/phone-components-light.png
:class: only-light
:width: 280px
:alt: The same example on a phone, with fields stacked in one column
```

```{image} _static/phone-components-dark.png
:class: only-dark
:width: 280px
:alt: The same example on a phone, with fields stacked in one column, dark theme
```

<details>
<summary>Fonts, your own controls and manuals</summary>

Dialogs and tooltips use the browser DOM. IBM Plex Mono is the preferred
font; supply its font files when that exact face is required.

Import `tokens.css` for your own controls. It supplies the variables, light
and dark, without global component selectors.

For a Sphinx manual, load that token copy before `docs/_static/pq-docs.css`.
See [Documentation styling](reference.md#documentation-styling).

</details>
