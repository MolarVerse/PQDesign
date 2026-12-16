# PQDesign

Shared tokens, React controls and terminal presentation for scientific interfaces.

![PQDesign 0.1.2 controls in a React example: units beside field labels, select, toggles and grouped conditions.](_static/components.png)

This is a [React component example](https://github.com/MolarVerse/PQDesign/blob/main/docs/examples/gallery.tsx)
captured with release 0.1.2 in light mode. `Field` associates a label and unit with a control;
`ConditionRow` groups related inputs; `Toggle` changes a boolean value.
The application owns state, validation and page layout.

| Import from `@molarverse/pq-design` | Use |
| --- | --- |
| `styles.css` and React exports | Shared controls, header, theme switch, typography and focus styles |
| `tokens.css` | Existing controls or documentation theme |
| `tokens.json` | Font, colour (light and dark), shape and spacing values |
| `terminal.py` | Python wordmarks, help and event logs |
| `remote.py` | Remote web startup instructions |

Start with the [visual guide](getting-started.md).
See [Reference](reference.md) for properties, tokens and release checks.

```{toctree}
:hidden:

getting-started
reference
terminal
```
