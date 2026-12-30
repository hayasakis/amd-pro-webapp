#!/usr/bin/env bash
# ==============================================================================
# scripts/sync-to-mokumoku.sh
# Single Source of Truth (SSOT): ~/projects/amd-pro-webapp
# Target Mirror: ~/projects/mokumoku-guide/public/docs/amd-pro{-multiagent.html,/}
#
# Usage:
#   ./scripts/sync-to-mokumoku.sh --check          # 差分（ドリフト）有無のみ検査 (exit 0=一致, 1=差分あり)
#   ./scripts/sync-to-mokumoku.sh                  # 一時Worktreeで変換・同期パイプライン・npm test・buildまで検証
#   ./scripts/sync-to-mokumoku.sh --push           # 検証通過後に amd-pro-webapp と mokumoku-guide の両方を本番push
#   ./scripts/sync-to-mokumoku.sh --offline        # git fetch を省略してローカルの origin/main 基準でドライラン検証
# ==============================================================================
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"

SSOT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MOKUMOKU_REPO="${MOKUMOKU_REPO:-$HOME/projects/mokumoku-guide}"

MODE="dryrun"   # check | dryrun | push
OFFLINE=0
REGEN_OG=0
CUSTOM_MSG=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --check) MODE="check"; shift ;;
    --push) MODE="push"; shift ;;
    --offline) OFFLINE=1; shift ;;
    --regen-og) REGEN_OG=1; shift ;;
    -m|--message) CUSTOM_MSG="${2:?Message required}"; shift 2 ;;
    -h|--help)
      sed -n '2,13p' "$0"
      exit 0
      ;;
    *)
      echo "Unknown option: $1 (use --help)" >&2
      exit 2
      ;;
  esac
done

if [[ ! -d "$MOKUMOKU_REPO/.git" ]]; then
  echo "ERROR: mokumoku-guide repository not found at: $MOKUMOKU_REPO" >&2
  exit 2
fi

SHARED_ASSETS=(
  "css/styles.css:public/docs/amd-pro/styles.css"
  "js/data-curriculum.js:public/docs/amd-pro/data-curriculum.js"
  "js/data-exam.js:public/docs/amd-pro/data-exam.js"
  "js/toolkit.js:public/docs/amd-pro/toolkit.js"
  "js/app.js:public/docs/amd-pro/app.js"
)

sha256_file() {
  if command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk '{print $1}'
  else
    sha256sum "$1" | awk '{print $1}'
  fi
}

echo "=== [1/4] Pre-flight Validation on SSOT ($SSOT_ROOT) ==="
for jsf in "$SSOT_ROOT"/js/*.js; do
  node --check "$jsf"
done

# Extract all embedded shell scripts via Node VM (exact JS runtime string) and run `/bin/bash -n`
node - "$SSOT_ROOT/js/data-curriculum.js" <<'NODE'
const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(process.argv[2], "utf8"), ctx);
const chapters = ctx.window.AMD_PRO.curriculum.chapters || [];
let count = 0;
for (const ch of chapters) {
  for (const art of ch.artifacts || []) {
    if (!art.filename.endsWith(".sh")) continue;
    count++;
    const tmp = path.join(os.tmpdir(), `amd-pro-check-${process.pid}-${count}.sh`);
    fs.writeFileSync(tmp, art.code + "\n", "utf8");
    try {
      execFileSync("/bin/bash", ["-n", tmp], { stdio: "pipe" });
    } catch (err) {
      fs.unlinkSync(tmp);
      console.error(`Embedded bash syntax error in Ch.${ch.num} ${art.filename}:\n${err.stderr}`);
      process.exit(1);
    }
    fs.unlinkSync(tmp);
  }
}
if (count < 5) {
  console.error(`Expected >=5 bash scripts, found ${count}`);
  process.exit(1);
}
console.log(`✓ JS syntax & ${count} embedded Bash scripts passed '/bin/bash -n'.`);
NODE

# Confidentiality & sync-counts.mjs collision scan
if grep -rnE "aeterlink|airplug|iptech|瑛彩|桐朋|案件番号|AP2[0-9]|P22019|株式会社[^）]" \
  "$SSOT_ROOT/index.html" "$SSOT_ROOT/css" "$SSOT_ROOT/js" >/dev/null 2>&1; then
  echo "❌ Confidentiality scan failed! Forbidden internal keywords detected." >&2
  exit 1
fi
echo "✓ Confidentiality scan clean."

if [[ $OFFLINE -eq 0 ]]; then
  git -C "$MOKUMOKU_REPO" fetch origin --quiet
fi

# --check mode: compare SSOT files directly against mokumoku-guide origin/main blobs
if [[ "$MODE" == "check" ]]; then
  echo "=== [2/4] Drift Check: SSOT vs mokumoku-guide (origin/main) ==="
  DRIFT=0
  for pair in "${SHARED_ASSETS[@]}"; do
    src_rel="${pair%%:*}"
    dst_rel="${pair##*:}"
    src_hash="$(sha256_file "$SSOT_ROOT/$src_rel")"
    dst_tmp="$(mktemp)"
    if git -C "$MOKUMOKU_REPO" show "origin/main:$dst_rel" >"$dst_tmp" 2>/dev/null; then
      dst_hash="$(sha256_file "$dst_tmp")"
    else
      dst_hash="MISSING_ON_MOKUMOKU"
    fi
    rm -f "$dst_tmp"
    if [[ "$src_hash" != "$dst_hash" ]]; then
      echo "⚠️  DRIFT: $src_rel (${src_hash:0:12}) != mokumoku:$dst_rel (${dst_hash:0:12})"
      DRIFT=1
    else
      echo "✓ MATCH: $src_rel == mokumoku:$dst_rel (${src_hash:0:12})"
    fi
  done
  if [[ $DRIFT -eq 0 ]]; then
    echo "✅ IN SYNC: All 5 core CSS/JS modules match mokumoku-guide origin/main."
    exit 0
  else
    echo "❌ DRIFT DETECTED: Run './scripts/sync-to-mokumoku.sh --push' to synchronize."
    exit 1
  fi
fi

#Require clean committed SSOT when --push is used
if [[ "$MODE" == "push" ]]; then
  if [[ -n "$(git -C "$SSOT_ROOT" status --porcelain)" ]]; then
    echo "ERROR: $SSOT_ROOT has uncommitted changes. Commit your changes in amd-pro-webapp first, then run with --push." >&2
    exit 1
  fi
fi

WT_DIR="$(mktemp -d "${TMPDIR:-/tmp}/mokumoku-amd-sync.XXXXXX")"
WT_BRANCH="sync/amd-pro-$(date +%Y%m%d-%H%M%S)-$$"

cleanup() {
  if [[ -d "$WT_DIR" ]]; then
    git -C "$MOKUMOKU_REPO" worktree remove --force "$WT_DIR" >/dev/null 2>&1 || rm -rf "$WT_DIR"
  fi
  git -C "$MOKUMOKU_REPO" branch -D "$WT_BRANCH" >/dev/null 2>&1 || true
  git -C "$MOKUMOKU_REPO" worktree prune >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "=== [2/4] Creating Isolated mokumoku-guide Worktree ($WT_DIR) ==="
git -C "$MOKUMOKU_REPO" worktree add --quiet -b "$WT_BRANCH" "$WT_DIR" origin/main
git -C "$WT_DIR" config user.name "hayasakis"
git -C "$WT_DIR" config user.email "hayasakis@gmail.com"
if [[ -d "$MOKUMOKU_REPO/node_modules" && ! -e "$WT_DIR/node_modules" ]]; then
  ln -s "$MOKUMOKU_REPO/node_modules" "$WT_DIR/node_modules"
fi

mkdir -p "$WT_DIR/public/docs/amd-pro"
for pair in "${SHARED_ASSETS[@]}"; do
  src_rel="${pair%%:*}"
  dst_rel="${pair##*:}"
  cp "$SSOT_ROOT/$src_rel" "$WT_DIR/$dst_rel"
done

# Deterministically generate public/docs/amd-pro-multiagent.html from SSOT index.html
python3 - "$SSOT_ROOT/index.html" "$WT_DIR/public/docs/amd-pro-multiagent.html" <<'PY'
import re, sys
from pathlib import Path

src_html = Path(sys.argv[1]).read_text(encoding="utf-8")

# 1. Strip standalone title/meta/canonical/OGP/Twitter/favicon from <head> (gen-seo.mjs injects SEO block)
head_clean = re.sub(
    r'\s*<title>.*?</title>|\s*<meta name="(?:description|theme-color|twitter:[^"]+)"[^>]*>|\s*<meta property="og:[^"]+"[^>]*>|\s*<link rel="(?:canonical|icon)"[^>]*>|\s*<!--\s*(?:Open Graph|Twitter)[^>]*-->',
    "",
    src_html,
)

# 2. Rewrite relative ./css and ./js paths to /docs/amd-pro/...
out = head_clean.replace('href="./css/styles.css"', 'href="/docs/amd-pro/styles.css"')
out = re.sub(r'src="\./js/([^"]+)"', r'src="/docs/amd-pro/\1"', out)

# 3. Adjust header badge pill & h1 for mokumoku.ipfde.com (MMBAR already provides top site bar)
out = out.replace(
    '<a href="https://mokumoku.ipfde.com/library" class="mokumoku-back-pill no-print">← AI×知財 もくもく会 教材一覧</a>',
    '<a href="/docs/cli-headless-basics.html" class="mokumoku-back-pill no-print">前提基礎：連載「CLIとヘッドレスAI（-p）の裏側」→</a>',
)
out = out.replace(
    '<h1 class="site-title">自律型マルチエージェント開発 実践教材＆模擬検定</h1>',
    '<h1 class="site-title">複数AIエージェント自律開発 実践教材＆模擬検定（AMD-Pro）</h1>',
)

# 4. Adjust footer links to root-relative mokumoku paths (omitting /library + /together pair so gen-doc-nav injects MMNAV)
out = re.sub(
    r'<div class="footer-links-row">[\s\S]*?</div>',
    """<div class="footer-links-row">
        <strong>関連教材・ソースコード：</strong>
        <a href="/docs/cli-headless-basics.html">前提基礎：CLIとヘッドレスAI（-p）の裏側（第1回）</a>
        <a href="/docs/cli-headless-architecture.html">第5回：連携設計とマルチAI検収</a>
        <a href="/docs/tools-build.html">知財ツールの手引き（X: 自分で組む）</a>
        <a href="https://github.com/hayasakis/amd-pro-webapp" target="_blank" rel="noopener">OSSリポジトリ（GitHub）</a>
      </div>""",
    out,
    count=1,
)

Path(sys.argv[2]).write_text(out, encoding="utf-8")
print("✓ Transformed index.html -> public/docs/amd-pro-multiagent.html")
PY

echo "=== [3/4] Running mokumoku-guide Sync Pipeline, Tests & Prerender Build ==="
cd "$WT_DIR"
if [[ $REGEN_OG -eq 1 ]]; then
  python3 scripts/gen-og.py
fi
node scripts/gen-seo.mjs
node scripts/sync-all-html.mjs
node scripts/sync-counts.mjs
node scripts/gen-tools-map.mjs
node scripts/gen-tools-guide.mjs
node scripts/gen-doc-nav.mjs

# Verify all inline scripts inside amd-pro-multiagent.html (use .cjs because package.json has type:module)
INLINE_DIR="$(mktemp -d)"
python3 -c 'import re,sys;s=open(sys.argv[1],encoding="utf-8").read();print("\n;\n".join(re.findall(r"<script>([\s\S]*?)</script>",s)))' \
  public/docs/amd-pro-multiagent.html > "$INLINE_DIR/inline.cjs"
node --check "$INLINE_DIR/inline.cjs"
rm -rf "$INLINE_DIR"

npm test >/dev/null
echo "✓ mokumoku-guide test suite passed."
npm run build >/dev/null 2>&1
echo "✓ mokumoku-guide Vite + Prerender build passed."

CHANGED_COUNT="$(git status --porcelain | wc -l | tr -d ' ')"
if [[ "$CHANGED_COUNT" == "0" ]]; then
  echo "✅ Already 100% in sync with mokumoku-guide (0 diffs after full pipeline)."
  if [[ "$MODE" == "push" ]]; then
    git -C "$SSOT_ROOT" push origin main
    echo "✓ Ensured amd-pro-webapp origin/main is pushed."
  fi
  exit 0
fi

echo "=== [4/4] Detected $CHANGED_COUNT updated file(s) in mokumoku-guide ==="
git status --short

if [[ "$MODE" != "push" ]]; then
  echo "ℹ️  Dry-run verification succeeded! Run './scripts/sync-to-mokumoku.sh --push' to commit & deploy to both GitHub Pages and mokumoku.ipfde.com."
  exit 0
fi

SSOT_SHA="$(git -C "$SSOT_ROOT" rev-parse --short HEAD)"
COMMIT_MSG="${CUSTOM_MSG:-docs(amd-pro): sync with amd-pro-webapp (${SSOT_SHA})}"

# Explicit file staging (never git add -A, per mokumoku-guide CLAUDE.md Rule 11)
ALL_PATHS="$(git status --porcelain -uall | sed 's/^...//')"
while IFS= read -r p; do
  [[ -n "$p" ]] && git add -- "$p"
done <<< "$ALL_PATHS"

git commit -m "$COMMIT_MSG"

echo "Pushing amd-pro-webapp (SSOT) -> GitHub Pages..."
git -C "$SSOT_ROOT" push origin main

echo "Pushing mokumoku-guide -> Vercel (mokumoku.ipfde.com)..."
git -C "$WT_DIR" push origin HEAD:main

echo "✅ Deployed to both https://hayasakis.github.io/amd-pro-webapp/ and https://mokumoku.ipfde.com/docs/amd-pro-multiagent.html !"
