#!/usr/bin/env node
'use strict';

const { program } = require('commander');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const TOML = require('@iarna/toml');
const { parse: csvParse } = require('csv-parse/sync');
const { stringify: csvStringify } = require('csv-stringify/sync');

// ── Format detection ────────────────────────────────────────────────
const EXT_MAP = {
  '.json': 'json',
  '.yaml': 'yaml', '.yml': 'yaml',
  '.toml': 'toml',
  '.env': 'env',
  '.csv': 'csv',
  '.md': 'md', '.markdown': 'md',
};

function detectFormat(filePath) {
  if (!filePath) return null;
  const ext = path.extname(filePath).toLowerCase();
  // handle .env files like "prod.env" or just ".env"
  if (path.basename(filePath).endsWith('.env')) return 'env';
  return EXT_MAP[ext] || null;
}

// ── Parsers ─────────────────────────────────────────────────────────
function parseInput(raw, fmt) {
  switch (fmt) {
    case 'json': return JSON.parse(raw);
    case 'yaml': return yaml.load(raw);
    case 'toml': return TOML.parse(raw);
    case 'env':  return parseEnv(raw);
    case 'csv':  return parseCsv(raw);
    case 'md':   return parseMdTable(raw);
    default: throw new Error(`Unsupported input format: ${fmt}`);
  }
}

function parseEnv(raw) {
  const result = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    let key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    // strip surrounding quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'")))
      val = val.slice(1, -1);
    result[key] = val;
  }
  return result;
}

function parseCsv(raw) {
  return csvParse(raw, { columns: true, skip_empty_lines: true, trim: true });
}

function parseMdTable(raw) {
  const lines = raw.split('\n').map(l => l.trim()).filter(l => l.startsWith('|'));
  if (lines.length < 2) throw new Error('No valid Markdown table found');
  const parseRow = l => l.split('|').slice(1, -1).map(c => c.trim());
  const headers = parseRow(lines[0]);
  // skip separator line (line[1])
  return lines.slice(2).map(l => {
    const cols = parseRow(l);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = cols[i] ?? ''; });
    return obj;
  });
}

// ── Serializers ─────────────────────────────────────────────────────
function serialize(data, fmt) {
  switch (fmt) {
    case 'json': return JSON.stringify(data, null, 2);
    case 'yaml': return yaml.dump(data, { lineWidth: -1 });
    case 'toml':
      // TOML top-level must be object
      if (Array.isArray(data)) return TOML.stringify({ items: data });
      return TOML.stringify(data);
    case 'env':  return serializeEnv(data);
    case 'csv':  return serializeCsv(data);
    case 'md':   return serializeMdTable(data);
    default: throw new Error(`Unsupported output format: ${fmt}`);
  }
}

function serializeEnv(data) {
  if (typeof data !== 'object' || Array.isArray(data)) throw new Error('.env output requires a flat object');
  return Object.entries(data).map(([k, v]) => {
    const val = String(v);
    return val.includes(' ') || val.includes('"') ? `${k}="${val}"` : `${k}=${val}`;
  }).join('\n');
}

function serializeCsv(data) {
  if (!Array.isArray(data)) throw new Error('CSV output requires an array of objects');
  return csvStringify(data, { header: true });
}

function serializeMdTable(data) {
  if (!Array.isArray(data) || data.length === 0) throw new Error('Markdown table output requires a non-empty array of objects');
  const headers = Object.keys(data[0]);
  const sep = headers.map(() => '---');
  const rows = data.map(r => headers.map(h => String(r[h] ?? '')));
  const fmt = cols => '| ' + cols.join(' | ') + ' |';
  return [fmt(headers), fmt(sep), ...rows.map(fmt)].join('\n');
}

// ── CLI ─────────────────────────────────────────────────────────────
program
  .name('fmtbridge')
  .description('Format Bridge — convert between common data formats')
  .version('0.1.0');

program
  .command('convert [file]')
  .description('Convert between formats (JSON, YAML, TOML, env, CSV, Markdown table)')
  .requiredOption('--to <format>', 'Output format (json|yaml|toml|env|csv|md)')
  .option('--from <format>', 'Input format (auto-detected from extension if omitted)')
  .action(async (file, opts) => {
    try {
      let raw;
      let fromFmt = opts.from;

      if (file) {
        raw = fs.readFileSync(file, 'utf-8');
        if (!fromFmt) fromFmt = detectFormat(file);
      } else {
        // read stdin
        raw = fs.readFileSync(0, 'utf-8');
      }

      if (!fromFmt) {
        console.error('Error: Cannot detect input format. Use --from to specify.');
        process.exit(1);
      }

      const data = parseInput(raw, fromFmt);
      const output = serialize(data, opts.to);
      process.stdout.write(output);
      if (!output.endsWith('\n')) process.stdout.write('\n');
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
