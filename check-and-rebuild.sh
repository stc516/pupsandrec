#!/bin/bash

# ============================================
# 🐾 PackStride — Check .env + Native Rebuild
# ============================================

set -e

echo ""
echo "🐾 PackStride — Env Check + Native Rebuild"
echo "============================================"
echo ""

# ── 1. CHECK .env EXISTS ──────────────────────
if [ ! -f ".env" ]; then
  echo "❌ No .env file found."
  echo "   Run: cp .env.example .env"
  echo "   Then fill in your values and try again."
  exit 1
fi
echo "✅ .env file found"

# ── 2. CHECK FOR UNFILLED PLACEHOLDERS ───────
PLACEHOLDERS=$(grep -E "YOUR_|placeholder|CHANGEME|xxx" .env | grep -v "^#" || true)
if [ -n "$PLACEHOLDERS" ]; then
  echo ""
  echo "⚠️  Unfilled placeholders found in .env:"
  echo "$PLACEHOLDERS" | while read line; do
    echo "   → $line"
  done
  echo ""
  read -p "   These values are not set. Continue anyway? (y/n): " CONTINUE
  if [ "$CONTINUE" != "y" ]; then
    echo "   Stopped. Fill in your .env values and re-run."
    exit 1
  fi
fi

# ── 3. CHECK KEY VARIABLES ARE PRESENT ───────
echo ""
echo "⏳ Checking required env variables..."

MISSING=()

check_var() {
  local VAR_NAME=$1
  local VALUE=$(grep "^${VAR_NAME}=" .env | cut -d'=' -f2- | tr -d '"' | tr -d "'" | xargs)
  if [ -z "$VALUE" ] || [ "$VALUE" = "" ]; then
    MISSING+=("$VAR_NAME")
    echo "   ✗ $VAR_NAME — not set"
  else
    echo "   ✓ $VAR_NAME"
  fi
}

check_var "SUPABASE_URL"
check_var "SUPABASE_ANON_KEY"
check_var "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY"

echo ""

if [ ${#MISSING[@]} -gt 0 ]; then
  echo "⚠️  ${#MISSING[@]} variable(s) still empty:"
  for VAR in "${MISSING[@]}"; do
    echo "   → $VAR"
  done
  echo ""
  read -p "   Continue with rebuild anyway? (y/n): " CONTINUE
  if [ "$CONTINUE" != "y" ]; then
    echo "   Stopped. Fill in your .env and re-run."
    exit 1
  fi
else
  echo "✅ All required env variables are set"
fi

# ── 4. CLEAR METRO CACHE ──────────────────────
echo ""
echo "⏳ Step 1/3: Clearing Metro cache..."
rm -rf /tmp/metro-* 2>/dev/null || true
rm -rf $TMPDIR/metro-* 2>/dev/null || true
echo "✅ Metro cache cleared"

# ── 5. IOS — POD INSTALL ─────────────────────
echo ""
echo "⏳ Step 2/3: Installing iOS pods..."
echo "   (this takes 2-5 min the first time)"
echo ""
cd ios && pod install && cd ..
echo ""
echo "✅ iOS pods installed"

# ── 6. IOS — BUILD + LAUNCH ──────────────────
echo ""
echo "⏳ Step 3/3: Building iOS app..."
echo "   (this takes 3-8 min — grab a coffee ☕)"
echo ""
npx react-native run-ios
echo ""
echo "✅ iOS build complete — check your simulator"

# ── 7. ANDROID REMINDER ──────────────────────
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📱 Android rebuild (run separately):"
echo "   npx react-native run-android"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🏁 PackStride is running. Go build something."
echo ""
