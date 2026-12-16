# Terminal

One Python file gives PQSetup, PQViewer and PQEnalyzer the same start
screen, help and event log.

```text
      ____  ____   _____      __
     / __ \/ __ \ / ___/___  / /___  ______
    / /_/ / / / / \__ \/ _ \/ __/ / / / __ \
   / ____/ /_/ / ___/ /  __/ /_/ /_/ / /_/ /
  /_/    \___\_\/____/\___/\__/\__,_/ .___/
                                   /_/

  PQSetup  0.11.0  Web
────────────────────────────────────────────────

  Browser   http://127.0.0.1:8765
  Data      1 structure

  Ctrl+C to stop

10:07:58 INFO     Server ready
```

The slant wordmarks follow the PQAnalysis CLI. A narrow terminal shows the
app name instead. `NO_COLOR` and `TERM=dumb` turn ANSI off. Redirected output
is plain and compact:

```text
PQSetup  Web
Data   1 structure
Open   http://127.0.0.1:8765
Stop   Ctrl+C
```

## Use in a Python application

Copy the renderer and the tokens from the installed design archive:

```bash
cp node_modules/@molarverse/pq-design/python/pq_terminal.py my_app/_design_terminal.py
cp node_modules/@molarverse/pq-design/tokens.json my_app/design/tokens.json
```

Declare `rich>=13` and `rich-argparse>=1.7` as dependencies. Compare both
copies with the archive in CI; change the renderer here, not in the app.

```python
from ._design_terminal import Terminal

terminal = Terminal("PQSetup", app_version, tokens["color"])
parser = terminal.argument_parser(prog="pqsetup")
terminal.configure_logging("info")
```

Once the server answers:

```python
terminal.startup(url, details=[("Data", dataset_summary)])
terminal.log.info("Server ready")
```

Once a desktop window is built:

```python
terminal.desktop(details=[("Data", dataset_summary)])
terminal.log.info("Desktop ready")
```

Your application checks the URL, waits for readiness, shuts down and picks
the events. The renderer does not open browsers, bind ports, watch files or
configure global loggers.

## Logging

| Level | Use |
| --- | --- |
| `info` | Readiness, data changes, completed actions and shutdown |
| `warning` | Recoverable problems |
| `error` | Failed operations, with their reason |
| `debug` | Detailed diagnostics; applications may include HTTP requests |

Events go to stderr with the local server time. Log an action after it
succeeds.

<details>
<summary>What to keep out of info</summary>

Health checks, frame fetches, render previews, SSE heartbeats and repeated
unchanged refreshes.

</details>

<details>
<summary>The logger and repeated setup</summary>

`terminal.log` is a plain Python logger, independent of any logger class
installed by another package. Calling `configure_logging` again replaces its
handler rather than duplicating messages. Redirected logs stay plain, without
padding:

```text
15:16:55 INFO    Server ready
15:17:02 INFO    Dataset updated
```

</details>

<details>
<summary>Remote web startup</summary>

Vendor `python/pq_remote.py` unchanged and install `qrcode>=7.4`. Call
`private_route(port)` only when remote mode is requested, then pass its
result to `show_remote(port, link)`. The helper reads existing Serve settings
and does not change routing or authorize users.

</details>
