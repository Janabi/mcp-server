# Python MCP Server (AXBV Quotes)

A minimal [Model Context Protocol](https://modelcontextprotocol.io) server built with [`FastMCP`](https://github.com/modelcontextprotocol/python-sdk) that exposes a few "quote" tools. This guide walks through initializing and running the server with [`uv`](https://docs.astral.sh/uv/).

## Prerequisites

- macOS / Linux / Windows
- Python `>=3.13` (managed automatically by `uv`)
- `uv` installed:

  ```bash
  # macOS / Linux
  curl -LsSf https://astral.sh/uv/install.sh | sh

  # or via Homebrew
  brew install uv
  ```

  Verify the install:

  ```bash
  uv --version
  ```

## 1. Initialize the project

The `python/` folder is already a `uv` project (it contains `pyproject.toml`, `uv.lock`, and `.python-version`), so you only need to sync dependencies.

From the repo root:

```bash
cd python
uv sync
```

This will:

- Install Python `3.13` if it isn't already available.
- Create a local `.venv/` in `python/`.
- Install all dependencies from `uv.lock` (notably `mcp[cli]`).

> Starting from scratch in a new folder? You can bootstrap an equivalent project with:
>
> ```bash
> uv init python
> cd python
> uv add "mcp[cli]"
> ```

## 2. Run the MCP server

From inside the `python/` directory:

```bash
uv run server.py
```

Or from the repo root, without `cd`:

```bash
uv run --directory ./python server.py
```

The server communicates over stdio and will wait for an MCP client to connect.

## 3. Connect it to Cursor

This repo already wires the server into `.cursor/mcp.json` at the project root:

```1:26:.cursor/mcp.json
{
    "mcpServers": {
        "mcp-compass": {
            "command": "npx",
            "args": [
                "-y",
                "@liuyoshio/mcp-compass"
            ]
        },
        "mcp-AXBV-server": {
            "command": "tsx",
            "args": [
                "./typescript/src/Server.ts"
            ]
        },
        "mcp-AXBV-server-python": {
            "command": "uv",
            "args": [
                "run",
                "--directory",
                "./python",
                "server.py"
            ]
        }
    }
}
```

Open Cursor's MCP settings and toggle `mcp-AXBV-server-python` on. Cursor will spawn the server using the `uv` command above.

## 4. Inspect / debug with the MCP Inspector (optional)

`mcp[cli]` ships with the official Inspector, which is great for testing tools manually:

```bash
uv run mcp dev server.py
```

This opens a local web UI where you can list and invoke the registered tools.

## Available tools

The server registers three tools in `server.py`:

| Tool name                       | Description                                  |
| ------------------------------- | -------------------------------------------- |
| `Get-AXBV-happy-quote`          | Returns a random happy quote.                |
| `Get-AXBV-sad-quote`            | Returns a random sad quote.                  |
| `Get_number_of_axbv_quotes`     | Returns `count` random quotes from the pool. |

## Project layout

```
python/
├── .python-version      # Pins Python 3.13 for uv
├── pyproject.toml       # Project metadata & dependencies
├── uv.lock              # Locked dependency versions
├── main.py              # Throwaway hello-world entrypoint
├── quotes.py            # Quote data + helpers
└── server.py            # FastMCP server (entrypoint for MCP)
```

## Common commands

```bash
uv sync                          # Install / update deps from uv.lock
uv add <package>                 # Add a new dependency
uv remove <package>              # Remove a dependency
uv run server.py                 # Run the MCP server
uv run mcp dev server.py         # Run with the MCP Inspector
uv run python -c "import mcp"    # Sanity-check the env
```

## Troubleshooting

- **`uv: command not found`** — re-open your shell after installing `uv`, or add `~/.local/bin` to your `PATH`.
- **Cursor can't start the server** — make sure `uv` is on the `PATH` that Cursor inherits (restart Cursor after installing `uv`).
- **`ModuleNotFoundError: mcp`** — run `uv sync` inside `python/` to (re)install dependencies.
