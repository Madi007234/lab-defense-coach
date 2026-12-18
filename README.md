# Lab Defense Coach

Enter the topics you need to defend and get questions with suggested times and a checklist for each answer. Use the browser to practice one question at a time, or print the whole sheet. The questions are for practice, not a substitute for course material.

Requires Node.js 22 or newer. No npm packages to install.

## Quick start

1. Install **Node.js 22 or later**. In a new PowerShell window, check `node --version` and `npm --version`.
2. On GitHub, open **Code** and select **Download ZIP**. Extract it, then open the extracted folder that contains `package.json`.
3. Double-click **START-WINDOWS.cmd**, or open PowerShell in that folder and run `npm start`. No `npm install` is required.
4. Leave the terminal running and open **http://127.0.0.1:3094**. Click **Load sample**, then **Run workflow**. Use **Export JSON** to download the report.
5. Stop the server with `Ctrl+C` in the terminal when finished.

Select a **Practice focus**: Mixed, Foundation, Demo or Challenge. A focus starts each topic in that category; 2-3 questions add the other categories as follow-ups. Each card shows a suggested time and a self-check checklist. Choose **Print practice sheet** to print or save as PDF.

### Run from Git or use the CLI

```bash
git clone https://github.com/Madi007234/lab-defense-coach.git
cd lab-defense-coach
npm start
```

In a separate terminal in the same folder, run a report or save it to disk. Edit a copy of `examples/input.json` to use your own data:

```powershell
npm run cli -- examples/input.json
node src/cli.js examples/input.json | Set-Content -Encoding utf8 report.json
npm test
```

### Troubleshooting

- **Node is not recognized**: install Node.js and reopen PowerShell, or check that `node` is on PATH.
- **PowerShell blocks npm.ps1**: use `npm.cmd start` or `node src/server.js`, do not change execution policy.
- **Port already in use**: stop the other process or in PowerShell run `$env:PORT='3190'; npm start` and visit **http://127.0.0.1:3190**.
- **Page will not open**: verify the server terminal is still running and open the HTTP loopback address, not the HTML file from Explorer.

**Коротко для Windows:** скачай и распакуй ZIP, открой папку проекта, запусти **START-WINDOWS.cmd**, открой **http://127.0.0.1:3094** и нажми **Load sample**, затем **Run workflow**.

## What the output looks like

The sample turns network topics into a short, repeatable defensive practice session. Open the [report walkthrough](docs/example-report.md) or compare the [sample input](examples/input.json) and [raw output](examples/report.json). From the browser, **Export JSON** saves the current result.

## Optional local AI explanation

The base report is deterministic and does not use a model. For a separate explanation, run Ollama locally, set `ATLAS_OLLAMA_MODEL` to a model you already installed, and restart the app. Then select **Explain with local Ollama** after running a report. The explanation is separate from the findings, verify suggestions before relying on them.

## Boundaries and data

Prompts are templates, not an official defense bank. The tool does not grade answers or conduct experiments. The Node server listens only on loopback. Reports are not automatically uploaded, labeled optional connectors are the exception and use only the inputs noted in the interface.

## Tests

Regression tests also check topic limits, Unicode deduplication, question timing, and CLI and API input validation.

```bash
npm test
npm run test:coverage
```

Tests cover the bundled report, invalid input, the CLI, browser assets, and the local API. Integration tests for optional providers use mocked responses, no credentials or outbound provider action are required. GitHub Actions runs on Windows and Linux with Node.js 22 and 24.

| Path | Purpose |
|:--|:--|
| `src/agents/coach.js` | Deterministic analysis engine |
| `src/server.js`, `static/` | Loopback-only web workbench |
| `src/cli.js` | Scriptable JSON report |
| `examples/` | Reproducible input and output |
| `tests/` | Workflow tests and integration checks |

[MIT license](LICENSE)
