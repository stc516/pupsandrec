#!/usr/bin/env node
/**
 * Live Supabase smoke: valid URL/key + PostgREST reachable + core tables exist in schema.
 * RLS may block anon reads — that is logged as non-fatal (table still "exists").
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');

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
}
const merged = { ...fileVars, ...process.env };

const url = merged.SUPABASE_URL ?? merged.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = merged.SUPABASE_ANON_KEY ?? merged.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

console.log('PackStride — backend smoke (Supabase)\n');

if (!defined(url) || !defined(key)) {
  console.error('  ✗ Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env (or env).\n');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const tables = [
  'pets',
  'activities',
  'journal_entries',
  'reminders',
  'feed_posts',
  'medical_records',
  'profiles',
];

function isMissingTableError(error) {
  const msg = error?.message ?? '';
  return /schema cache|does not exist|Could not find/i.test(msg);
}

async function main() {
  const { error: authErr } = await supabase.auth.getSession();
  if (authErr) {
    console.error(`  ✗ Auth endpoint: ${authErr.message}\n`);
    process.exit(1);
  }
  console.log('  ✓ Supabase auth/session endpoint reachable\n');

  let fatal = false;
  for (const name of tables) {
    const { error } = await supabase.from(name).select('id', { head: true, count: 'exact' });
    if (!error) {
      console.log(`  ✓ ${name} — OK (head request)`);
      continue;
    }
    if (isMissingTableError(error)) {
      console.error(`  ✗ ${name} — table missing or not exposed: ${error.message}`);
      fatal = true;
    } else {
      console.log(`  ○ ${name} — ${error.message} (often RLS without a user; not treated as fatal)`);
    }
  }

  if (fatal) {
    console.error('\n  Fix schema / PostgREST exposure for failed tables.\n');
    process.exit(1);
  }

  console.log('\n  Smoke completed.\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
