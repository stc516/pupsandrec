#!/usr/bin/env node
/**
 * Prints which env vars from .env are present (not their values).
 * Run from repo root: node scripts/check-env.mjs
 * Maps-only dev: node scripts/check-env.mjs --skip-required
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');

const skipRequired = process.argv.includes('--skip-required');

const REQUIRED = [
  { key: 'SUPABASE_URL', label: 'Supabase project URL' },
  { key: 'SUPABASE_ANON_KEY', label: 'Supabase anon key (client)' },
];

const OPTIONAL = [
  { key: 'GOOGLE_MAPS_API_KEY', label: 'Google Maps (server-style name)' },
  { key: 'EXPO_PUBLIC_GOOGLE_MAPS_API_KEY', label: 'Google Maps (bundled via babel dotenv)' },
  { key: 'VITE_GOOGLE_MAPS_API_KEY', label: 'Google Maps (Vite-style fallback)' },
];

function parseEnvFile(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[k] = v;
  }
  return out;
}

function defined(val) {
  return typeof val === 'string' && val.length > 0 && !val.includes('YOUR_') && !val.includes('PLACEHOLDER');
}

let fileVars = {};
if (fs.existsSync(envPath)) {
  fileVars = parseEnvFile(fs.readFileSync(envPath, 'utf8'));
} else {
  console.warn(`No .env file at ${envPath} (copy from .env.example)\n`);
}

const merged = { ...fileVars, ...process.env };

console.log('PackStride — environment check\n');

let fail = false;
if (skipRequired) {
  console.log('  (--skip-required: not checking Supabase keys)\n');
} else {
  for (const { key, label } of REQUIRED) {
    const ok = defined(merged[key]);
    console.log(`  ${ok ? '✓' : '✗'} ${key} — ${label}`);
    if (!ok) fail = true;
  }
}

console.log('\nOptional:\n');
for (const { key, label } of OPTIONAL) {
  const ok = defined(merged[key]);
  console.log(`  ${ok ? '✓' : '○'} ${key} — ${label}`);
}

const mapsOk = OPTIONAL.some(({ key }) => defined(merged[key]));
if (!mapsOk) {
  console.log('\n  (Explore screen needs at least one Google Maps API key variable set.)\n');
}

if (fail) {
  console.log('\nFix required keys, then rebuild the app.\n');
  process.exit(1);
}

console.log('\nRequired keys present. Rebuild after changing .env.\n');
process.exit(0);
