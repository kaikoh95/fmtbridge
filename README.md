# fmtbridge

**Format Bridge** — a CLI tool for converting between common data formats.

Supports: **JSON**, **YAML**, **TOML**, **.env**, **CSV**, **Markdown tables**

## Install

```bash
npm install -g .
# or use directly:
node cli.js convert ...
```

## Usage

```bash
fmtbridge convert <file> --to <format> [--from <format>]
```

Input format is auto-detected from file extension. Use `--from` when reading from stdin or to override.

### Examples

```bash
# JSON → YAML
fmtbridge convert config.json --to yaml

# YAML → TOML
fmtbridge convert config.yaml --to toml

# .env → JSON
fmtbridge convert .env --to json

# JSON → .env
fmtbridge convert settings.json --to env

# CSV → JSON
fmtbridge convert data.csv --to json

# JSON → CSV
fmtbridge convert data.json --to csv

# JSON → Markdown table
fmtbridge convert data.json --to md

# Markdown table → CSV
fmtbridge convert table.md --to csv

# Pipe from stdin
cat file.env | fmtbridge convert --from env --to json
echo '{"a":1}' | fmtbridge convert --from json --to yaml
```

## Supported Formats

| Format | ID     | Extensions        |
|--------|--------|-------------------|
| JSON   | `json` | `.json`           |
| YAML   | `yaml` | `.yaml`, `.yml`   |
| TOML   | `toml` | `.toml`           |
| dotenv | `env`  | `.env`            |
| CSV    | `csv`  | `.csv`            |
| Markdown table | `md` | `.md`, `.markdown` |

## License

MIT
