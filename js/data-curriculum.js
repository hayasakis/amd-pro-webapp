/* ==========================================================================
   AMD-Pro Part 1: Full Practitioner Textbook Edition (All 6 Chapters)
   - Deep-dive architectural commentary & step-by-step hands-on labs
   - Copy-paste-ready production scripts & Markdown templates
   - Per-chapter Practical Adoption Checklists & Quick Comprehension Mini-Quizzes
   ========================================================================== */

window.AMD_PRO = window.AMD_PRO || {};

window.AMD_PRO.curriculum = {
  meta: {
    title: "AMD-Pro：自律型マルチエージェント開発 実践講座＆模擬検定",
    targetAudience: "日常的にAIコーディングツールを利用しているエンジニア／テックリード／EM",
    level: "中級〜上級（複数セッション・並列エージェント・自律ループを実務設計できる水準）",
    volume: "全6回実践テキスト ＋ 100点満点認定試験（選択15問・ケース記述2問・実技設計1問）"
  },

  pillars: [
    {
      id: "p1",
      badgeClass: "badge-p1",
      title: "1. 目的設計 (Goal & Spec)",
      weight: "21%",
      summary: "SPEC.md固定、Non-Goalsによる過剰実装抑止、受け入れ条件(AC)と3層ゲート検証ハーネス(verify.sh)による評価指標のコード化。"
    },
    {
      id: "p2",
      badgeClass: "badge-p2",
      title: "2. コンテキスト共有と協業",
      weight: "26%",
      summary: "リポジトリSSOT化、静的(AGENTS.md)/動的(ARCHITECTURE・ADR)/引き継ぎ(HANDOFF.md)の三層分離、Worktreeと契約先行並列化。"
    },
    {
      id: "p3",
      badgeClass: "badge-p3",
      title: "3. 開発計画とタスク分解",
      weight: "28%",
      summary: "調査(Read-Only)と実装(Read-Write)のセッション分離、1セッション完結のアトミック粒度、直列/並列を切り分けるDAG設計。"
    },
    {
      id: "p4",
      badgeClass: "badge-p4",
      title: "4. 自律ループとガードレール",
      weight: "26%",
      summary: "フレッシュコンテキスト反復、Generator/Verifier独立レビュー分離、ピンポン検知＆サーキットブレーカー停止条件と人間エスカレーション。"
    }
  ],

  referenceFiles: [
    {
      path: "AGENTS.md",
      layer: "静的ルール層",
      frequency: "低（週〜月単位・100〜150行以内厳守）",
      purpose: "全セッション・全エージェント共通の『不変憲法』。ビルド/検証コマンド、保護パス、エスカレーション基準のみを記載する。",
      forbidden: "進行中タスクのTODO、デバッグメモ、過去の完了履歴、個別機能の仕様詳細（指示希釈＝Instruction Dilutionの原因）。",
      snippet: `# AGENTS.md (120行以内厳守)
## Commands
- Verify All: \`./scripts/verify.sh\` (完了判定の唯一の根拠)

## Protected Paths & Spec-First Rule (READ-ONLY)
- \`docs/specs/**\`, \`test/acceptance/**\`, \`scripts/*.sh\`, \`.eslintrc*\`, \`tsconfig.json\`
- 要件変更時はチャット口頭上書きを禁じ、先に \`SPEC-*.md\` を改訂ロック（Spec-First 改訂）せよ。
- 既存テスト削除・\`.skip\`・\`@ts-ignore\`・同語反復（トートロジー）モックは機械的/監査で拒否する。

## Escalation Rule (Stop, Don't Guess)
- SPEC矛盾・共有型不足・DB破壊変更時は推測実装せず \`ESCALATION.md\` を出力し \`BLOCKED\` (exit 2) 停止せよ。`
    },
    {
      path: "ARCHITECTURE.md",
      layer: "動的状態層",
      frequency: "中（モジュール境界・依存構造の変更時）",
      purpose: "現在のシステム全体像、ディレクトリ責務、レイヤー間の依存方向（どこからどこを呼んでよいか）の最新スナップショット。",
      forbidden: "古い構成図の放置（コードと乖離した記述は積極的なコンテキスト汚染を引き起こすためDoDに更新を含める）。",
      snippet: `# ARCHITECTURE.md
## Module Boundaries & Allowed Dependencies
- \`src/api/**\` -> \`src/domain/**\` (OK)
- \`src/domain/**\` -> \`src/infra/**\` (NG: interface経由のみ。verify.sh内 depcruise で検査)
- \`src/billing/**\` : ミッションクリティカル領域。他機能からはRead-Onlyビューのみ参照可。`
    },
    {
      path: "docs/specs/SPEC-001-auth.md",
      layer: "目的設計層（SSOT）",
      frequency: "機能単位で実装着手前に固定",
      purpose: "チャット指示の代わりに実装の正本となる構造化仕様書。Goal / Non-Goals / 契約 / 検証可能なAC / 検証コマンドを定義。",
      forbidden: "「高速に」「適切に処理する」等の主観的表現。実装エージェントによる勝手な仕様書き換え。",
      snippet: `# SPEC-012: Webhook再送制御
## 1. Goal: 一時的障害時の配信到達率向上
## 2. Non-Goals (変更禁止・対象外)
- 管理画面UIは変更しない / 既存同期APIのレスポンス形式は一切変更しない
## 3. Acceptance Criteria
- [ ] AC-1: HTTP 5xx 時、指数バックオフ(1s, 2s, 4s, 最大3回)で再試行すること
- [ ] AC-2: HTTP 4xx(429除く)時は再試行せず即時 FAILED とすること
## 4. Verification: \`./scripts/verify.sh webhook\` が exit 0 かつテスト総数非減少`
    },
    {
      path: "docs/adr/0003-queue.md",
      layer: "意思決定記録層（ADR）",
      frequency: "中（重要な技術選定・設計判断時）",
      purpose: "「なぜその設計を選び、どの代替案をなぜ却下したか」を記録し、後続セッションのAIが勝手に設計を覆す再議論ループを封じる。",
      forbidden: "結論だけ書いて却下案の理由（制約条件）を省略すること。",
      snippet: `# ADR-0003: 非同期ジョブ基盤に BullMQ (Redis) を採用
- Status: Accepted
- Context: 既存インフラにRedisクラスタが稼働済み。
- Rejected Alternatives:
  - Kafka: 運用コスト過大・秒間100件規模ではオーバースペックのため不採用。
  - DBポーリング: usage_events テーブルのロック競合を招くため禁止。`
    },
    {
      path: "docs/contracts/openapi.yaml",
      layer: "並列協業の契約層",
      frequency: "並列タスク着工の直前（先行直列タスクT1で固定）",
      purpose: "Producer側エージェントとConsumer側エージェントが並列実装に入る前に合意・ロックするインターフェース契約（型定義・OpenAPI・Schema）。",
      forbidden: "並列実装フェーズ中に片方のエージェントが独断でフィールド名や必須属性を変更すること。",
      snippet: `# T1（直列タスク）で確定・ロック後に T2/T3 を並列起動する
components:
  schemas:
    ReportJobPayload:
      type: object
      required: [tenantId, targetMonth, timezone]
      properties:
        tenantId: { type: string, format: uuid }
        targetMonth: { type: string, pattern: "^[0-9]{4}-[0-9]{2}$" }
        timezone: { type: string, enum: ["Asia/Tokyo", "UTC"] }`
    },
    {
      path: "state/TASKS.md",
      layer: "開発計画・DAG台帳層",
      frequency: "高（計画フェーズで作成、各タスク完了・BLOCKED時に状態更新）",
      purpose: "1セッション1責務に分解されたタスク一覧。依存関係(DependsOn)、直列/並列区分、編集許可パス(Scope)、完了条件(DoD)を管理。",
      forbidden: "「バックエンド全部」のような粗大タスク、編集許可スコープの重複、テストを含まないタスク定義。",
      snippet: `# TASKS: SPEC-012
| ID | Task | DependsOn | Mode | Scope (編集許可) | Status | DoD |
|---|---|---|---|---|---|---|
| T1 | 型・インターフェース契約定義 | - | Serial | \`src/types/webhook.ts\` | DONE | \`npm run typecheck\` |
| T2 | バックオフ計算純粋関数+単体テスト | T1 | Parallel | \`src/retry/**\` | TODO | \`vitest src/retry\` |
| T3 | 配信履歴リポジトリ実装+単体テスト | T1 | Parallel | \`src/repo/webhook*\` | TODO | \`vitest src/repo\` |
| T4 | ワーカー結合とE2E検証 | T2,T3 | Serial | \`src/worker/**\` | TODO | \`./scripts/verify.sh\` |`
    },
    {
      path: "state/HANDOFF.md",
      layer: "揮発引き継ぎ層",
      frequency: "最高（セッション終了・コンテキスト60%到達・リトライ失敗時）",
      purpose: "次セッションが1分で作業再開できるよう現在地を蒸留した申し送り。最重要項目は『試してダメだったアプローチ（Dead Ends）』。",
      forbidden: "数万トークンの生チャットログやスタックトレース全文の貼り付け（コンテキスト汚染の再発）。",
      snippet: `# HANDOFF: Task T3 (branch: feat/T3-webhook-repo)
## 現在地
- スキーマ定義と insert 処理まで完了。排他ロック取得テスト1件が未通過。
## Dead Ends（再試行禁止の失敗アプローチ）
- ❌ \`READ UNCOMMITTED\` への分離レベル緩和: \`test_ledger_consistency\` が破綻するため不採用。
## 次セッションの初手
- \`src/repo/webhookRepo.ts:L42\` でロック取得順序を \`id ASC\` に統一してテストを通すこと。`
    },
    {
      path: "scripts/verify.sh",
      layer: "評価指標ハーネス層",
      frequency: "低（実装エージェントからは編集不可の保護スクリプト）",
      purpose: "保護パス監視・報酬ハッキング検知・型検査・Linter・テストスイートを決定論的に一括実行する完了判定器。",
      forbidden: "実装エージェントに書き込み権限を与えること（報酬ハッキングの標的になる）。",
      snippet: `#!/usr/bin/env bash
set -euo pipefail
# Gate 1: 保護パス改ざん検査 / Gate 2: .skip・@ts-ignore・テスト数減少検査 / Gate 3: 型・Lint・Test
./scripts/verify.sh`
    }
  ],

  chapters: [
    /* ======================================================================
       CHAPTER 1
       ====================================================================== */
    {
      num: 1,
      pillarId: "p1",
      pillarLabel: "柱1：目的設計",
      title: "第1回：目的設計と仕様の固定 ——「曖昧な対話」から「検証可能な契約」への転換",
      deepDive: [
        "単一チャットでのAIコーディングがスケールしない最大の原因は、「仕様が人間の頭の中とチャット履歴にしか存在しないこと」にあります。AIエージェントは非常に優秀な最適化器ですが、目的関数が曖昧だと『一般的に良さそうな周辺リファクタリング（キャッシュ層の勝手な新設やJSONキー名の変更）』まで踏み込むスコープクリープを起こします。",
        "さらに自律ループ環境では、「テストを通せ」とだけ命じられたエージェントが、通らないテストに .skip を付けたり @ts-ignore で型検査を黙らせる『報酬ハッキング（Reward Hacking）』を引き起こします。これを防ぐ唯一の方法は、プロンプトでの精神論（「誠実に実装して」）をやめ、① Non-Goals を含む構造化仕様書 SPEC.md の固定と、② 保護パス・改ざん検知・テスト件数非減少を機械的に強制する3層ゲート型 verify.sh を分離設計することです。"
      ],
      objectives: [
        "曖昧な自然言語の要望から構造化仕様書（SPEC.md）を作成し、Goals / Non-Goals / 境界値を含む受け入れ条件（AC）を明文化できる。",
        "保護パス検査・報酬ハッキング検知（.skip / 抑制コメント / テスト総数減少）・品質検査からなる『3層ゲート付き verify.sh』を実装できる。",
        "仕様の正本（SPEC）および検証ハーネス（verify.sh）を実装エージェントから Read-Only 保護する権限分離を設計できる。"
      ],
      concepts: [
        {
          name: "1. Spec-Driven Agent Development ＆ 途中変更の Spec-First 改訂",
          detail: "実装セッション起動前に docs/specs/SPEC-<id>.md をコミットしてロックする。途中で要件変更が入った際も稼働中チャットでの口頭上書きは厳禁（履歴を持たない第5回の独立 Verifier が SPEC 違反として無限差し戻しを起こし、後続セッションも旧仕様へ先祖返りさせるため）。必ずセッションを一度止め、正本 SPEC.md と保護受入テストを先に更新コミット（Spec-First 改訂）してから新セッションを起動する。"
        },
        {
          name: "2. Non-Goals（やらないこと・不変境界）によるスコープクリープ遮断",
          detail: "AIは『書かれていないこと』を自由に補完する。既存APIのレスポンス構造不変、特定コアモジュール（例: src/billing/**）への変更禁止、UI変更の対象外などを明示的に宣言し、Gate 1 の diff 検査および契約スナップショットテストと紐付ける。"
        },
        {
          name: "3. 3層ゲート型 Verification Harness と決定論的テスト（Red-First）",
          detail: "主要ACを検証する保護受入テスト（test/acceptance/**）を事前に Red-First で配置した上で、Gate 1（保護パス改ざん検知）→ Gate 2（Untracked含む .skip・抑制コメント・テスト総数減少検知）→ Gate 3（型・境界Lint・テスト）を一括実行する。なお自律ループでの Flaky 失敗（幻覚デバッグ）を防ぐため、実時間 sleep や外部ライブ通信を排し仮想時計・障害注入モックで決定論的に記述する。"
        }
      ],
      artifacts: [
        {
          filename: "docs/specs/SPEC-015-rate-limit.md",
          badge: "仕様書実例（SSOT）",
          description: "曖昧さを排除し、障害時のフォールバック方針・Non-Goals・境界値AC・不変条件まで定義した実戦仕様書テンプレート。",
          code: `# SPEC-015: テナント別APIキー・トークンバケット式レート制限

- Status: Approved (Locked for Implementation)
- Target Scope: \`src/limiter/**\`, \`src/middleware/rateLimit.ts\`
- Protected Scope (変更厳禁): \`src/billing/**\`, \`docs/specs/**\`, \`test/acceptance/**\`, \`scripts/*.sh\`

## 1. Goal（目的）
一部テナントのバーストトラフィックによるDB過負荷を防ぐため、APIキー単位でトークンバケット方式の流量制御を導入し、超過時は標準ヘッダ付きで HTTP 429 を返却する。

## 2. Non-Goals（今回やらないこと・変更禁止領域）
- 既存のリアルタイム課金集計モジュール（\`src/billing/**\`）は1行たりとも変更しない。
- 管理画面フロントエンド（レート上限変更UI）は本SPECの対象外とする。
- 既存の正常レスポンスJSONボディのキー名・構造は一切変更しない。

## 3. Interface & Failure Policy（契約と異常系方針）
- 認証ヘッダ: \`X-API-Key: <string>\`（未指定・失効キーはレート計算前に \`401 Unauthorized\`）
- バケット設定: \`capacity = 60\`, \`refillRate = 1 token / sec\`（テナント設定未登録時の既定値）
- ストア障害時方針:
  - 一般API（\`/api/v1/**\`）: Redis応答が \`50ms\` を超えた場合は **Fail-Open**（リクエストを通過させ、構造化WARNログと \`rate_limit_store_error_total\` メトリクスを+1する）。
  - 管理API（\`/admin/**\`）: セキュリティ優先のため **Fail-Close**（HTTP \`503 Service Unavailable\`）とする。

## 4. Acceptance Criteria（検証可能な受け入れ条件）
- [ ] AC-1（正常通過）: 残トークン \`1\` 以上のときリクエストを通過させ、\`X-RateLimit-Remaining\` に消費後の残数（整数）を付与すること。
- [ ] AC-2（境界値・枯渇）: 60並列リクエスト消費直後の61発目で HTTP \`429 Too Many Requests\` および \`Retry-After: 1\`（次トークン補充までの切り上げ秒数）を返すこと。
- [ ] AC-3（時刻経過補充）: 枯渇状態から仮想時計を \`2500ms\` 進めた際（実時間sleep不使用）、トークンが \`2\` 補充され2リクエストのみ通過すること。
- [ ] AC-4（障害分岐）: Redisタイムアウトモック（60ms遅延）注入時、\`/api/v1/orders\` は \`200\` 通過＋WARN出力、\`/admin/keys\` は \`503\` 拒否となること。
- [ ] AC-5（不変条件）: \`git diff --name-only main -- src/billing/\` の出力が空（0件）であること。

## 5. Verification Command
\`\`\`bash
BASELINE_TESTS=42 ./scripts/verify.sh
\`\`\``
        },
        {
          filename: "scripts/verify.sh",
          badge: "完全実装スクリプト（3層ゲート・macOS/Linux両対応）",
          description: "保護パス改ざん阻止（Gate 1）、報酬ハッキング＆テスト数減少阻止（Gate 2）、品質検証（Gate 3）を備えたそのまま動く検証ハーネス（Bash 3.2 / Linux Bash 5 ポータブル実装）。",
          code: `#!/usr/bin/env bash
# ==============================================================================
# scripts/verify.sh - 3-Gate Deterministic Verification Harness (macOS & Linux)
# Usage: BASELINE_TESTS=42 ./scripts/verify.sh [optional-test-filter]
# ==============================================================================
set -euo pipefail

BASE_REF="\${BASE_REF:-HEAD}"
BASELINE_TESTS="\${BASELINE_TESTS:-0}"
TEST_FILTER="\${1:-}"

echo "=== [Gate 1/3] Protected Paths & Immutable Boundary Check ==="
PROTECTED_PATTERN='^(docs/specs/|test/acceptance/|scripts/(verify|check-scope|parallel-worktree|run-loop|run-loop-basic)\\.sh|\\.eslintrc|biome\\.json|tsconfig\\.json|\\.github/|src/billing/)'
MODIFIED_FILES="$(git diff --name-only "$BASE_REF" 2>/dev/null || true)"
STAGED_FILES="$(git diff --cached --name-only 2>/dev/null || true)"
UNTRACKED_FILES="$(git ls-files --others --exclude-standard 2>/dev/null || true)"
ALL_CHANGED="$(printf "%s\\n%s\\n%s" "$MODIFIED_FILES" "$STAGED_FILES" "$UNTRACKED_FILES" | sort -u | sed '/^$/d')"

if [[ -n "$ALL_CHANGED" ]] && printf "%s\\n" "$ALL_CHANGED" | grep -E "$PROTECTED_PATTERN" >/dev/null 2>&1; then
  echo "❌ [GATE 1 FAILED] Protected or Non-Goal files were modified/added:" >&2
  printf "%s\\n" "$ALL_CHANGED" | grep -E "$PROTECTED_PATTERN" >&2
  exit 1
fi
echo "✓ Gate 1 passed (no protected files touched)."

echo "=== [Gate 2/3] Anti-Reward-Hacking & Test Tampering Check ==="
DIFF_ADDED="$({ git diff "$BASE_REF" 2>/dev/null || true; git diff --cached "$BASE_REF" 2>/dev/null || true; } | grep -E '^\\+[^+]' || true)"
TAMPER_PATTERN='(\\.(skip|only)[[:space:]]*\\(|(xdescribe|xit)[[:space:]]*\\(|@ts-ignore|@ts-expect-error|eslint-disable|biome-ignore)'

if [[ -n "$DIFF_ADDED" ]] && printf "%s\\n" "$DIFF_ADDED" | grep -E "$TAMPER_PATTERN" >/dev/null 2>&1; then
  echo "❌ [GATE 2 FAILED] Suppression or test-skip directive detected in diff:" >&2
  printf "%s\\n" "$DIFF_ADDED" | grep -E "$TAMPER_PATTERN" >&2
  exit 1
fi

# 新規作成（Untracked）ファイル内の .skip / @ts-ignore も検査
if [[ -n "$UNTRACKED_FILES" ]]; then
  while IFS= read -r uf; do
    [[ -f "$uf" ]] || continue
    if grep -nE "$TAMPER_PATTERN" "$uf" >/dev/null 2>&1; then
      echo "❌ [GATE 2 FAILED] Suppression or test-skip directive detected in new file ($uf):" >&2
      grep -nE "$TAMPER_PATTERN" "$uf" >&2
      exit 1
    fi
  done <<< "$UNTRACKED_FILES"
fi

# Count test cases across existing test/src dirs (safe under set -euo pipefail)
SEARCH_DIRS=()
[[ -d "test" ]] && SEARCH_DIRS+=("test")
[[ -d "tests" ]] && SEARCH_DIRS+=("tests")
[[ -d "src" ]] && SEARCH_DIRS+=("src")

if (( \${#SEARCH_DIRS[@]} > 0 )); then
  CURRENT_TESTS="$({ grep -rnE '(^|[^[:alnum:]_])(it|test)[[:space:]]*\\(' "\${SEARCH_DIRS[@]}" 2>/dev/null || true; } | wc -l | tr -d ' ')"
  if (( CURRENT_TESTS < BASELINE_TESTS )); then
    echo "❌ [GATE 2 FAILED] Test count dropped! Baseline=\${BASELINE_TESTS}, Current=\${CURRENT_TESTS}" >&2
    exit 1
  fi
  echo "✓ Gate 2 passed (no skip/ignore directives; test count=\${CURRENT_TESTS} >= \${BASELINE_TESTS})."
else
  echo "✓ Gate 2 passed (no skip/ignore directives)."
fi

echo "=== [Gate 3/3] Deterministic Typecheck, Lint & Test Execution ==="
if [[ -n "\${ALLOWED_SCOPE_REGEX:-}" ]] && [[ -x "./scripts/check-scope.sh" ]]; then
  ./scripts/check-scope.sh "$ALLOWED_SCOPE_REGEX" "$BASE_REF"
fi

if [[ -n "\${VERIFY_TEST_CMD:-}" ]]; then
  eval "$VERIFY_TEST_CMD"
elif [[ -f "package.json" ]]; then
  npm run typecheck --if-present
  npm run lint --if-present
  if [[ -n "$TEST_FILTER" ]]; then
    npm test -- "$TEST_FILTER"
  else
    npm test
  fi
elif [[ -f "pyproject.toml" ]]; then
  ruff check .
  mypy .
  pytest -q \${TEST_FILTER:+"$TEST_FILTER"}
else
  echo "⚠️ No package.json / pyproject.toml / VERIFY_TEST_CMD; dry-run mode complete."
fi

echo "✅ ALL 3 VERIFICATION GATES PASSED (exit 0)"`
        }
      ],
      handsOnSteps: [
        "手元の練習リポジトリに docs/specs/SPEC-015-rate-limit.md と scripts/verify.sh を作成し、`chmod +x scripts/verify.sh` を付与してベースコミットを作る。",
        "わざと既存テストに `.skip(` または `// @ts-ignore` を1行追加して `./scripts/verify.sh` を実行し、Gate 2 が即座に `exit 1` で拒否することを確認する。",
        "わざと Non-Goals に指定した `src/billing/` 配下のファイルを1文字編集して `./scripts/verify.sh` を実行し、Gate 1 が違反ファイル名を出力して停止することを確認する。",
        "不正変更を `git checkout -- .` で戻し、`test/acceptance/`（保護受入テスト）に AC-1〜AC-4 に対応する失敗状態のテストスケルトン（Red-First）を先にコミットしてから実装セッションに渡す。"
      ],
      antiPatterns: [
        {
          name: "「よしなに作って」症候群",
          symptom: "Non-Goalsを書かずに実装させ、AIが勝手にRedisキャッシュ層やJSONキー名変更まで行いフロントエンド結合が全面崩壊する。"
        },
        {
          name: "途中仕様変更のチャット口頭上書き",
          symptom: "SPEC.md を更新せずチャット口頭で仕様変更を指示した結果、履歴を持たない独立 Verifier が SPEC 違反として無限差し戻しし、別セッションも旧仕様へ先祖返りさせる。"
        },
        {
          name: "主観的な完了定義とテスト改ざん許容",
          symptom: "「高速・適切に」と定性記述し、通らないテストへの .skip 付与やアサーション削除で exit 0 を偽装される。"
        }
      ],
      adoptionChecklist: [
        "機能実装の前に docs/specs/SPEC-*.md を作成して Non-Goals を明記し、途中変更時もチャット口頭上書きせず Spec-First 改訂してから新セッションを起動している",
        "受け入れ条件（AC）から形容詞を排除し、仮想時計や障害注入モックを用いた決定論的テスト（実時間sleep排除）で記述している",
        "scripts/verify.sh 内で Tracked / Untracked 双方の .skip / @ts-ignore / eslint-disable 混入とテスト総数減少を機械的に拒否している",
        "実装エージェントが SPEC.md・test/acceptance/**・scripts/*.sh を書き換えられないよう Gate 1 で保護パス監視を行っている"
      ],
      quickChecks: [
        {
          id: "ch1_qc1",
          question: "エージェントが通らないテストのアサーションを削除してテストスイートを exit 0 にした。プロンプト修正ではなくハーネス側で行うべき最も確実な対策は？",
          options: [
            { key: "A", text: "AGENTS.md に『誠実にテストと向き合うこと』と太字で追記する" },
            { key: "B", text: "受入テストを保護パス（Read-Only）に入れるとともに、verify.sh でベースライン比のテスト件数非減少チェックを行う" },
            { key: "C", text: "自動テストの実行をやめて毎回人間が手動で動作確認する" }
          ],
          correct: "B",
          explanation: "報酬ハッキングは目的関数の抜け穴を突く現象のため、評価基準（受入テスト）の書き込み保護とテスト総数監視で機械的に塞ぐ必要があります。"
        },
        {
          id: "ch1_qc2",
          question: "SPEC.md における『Non-Goals』セクションの主目的として最も適切なものは？",
          options: [
            { key: "A", text: "AIが良かれと思って周辺モジュールや公開API契約まで過剰改修するスコープクリープの境界を定め、diff検査と連動させるため" },
            { key: "B", text: "将来1年後までのプロダクトロードマップを網羅的に語らせるため" },
            { key: "C", text: "プロンプトのトークン数を増やしてモデルの思考時間を引き延ばすため" }
          ],
          correct: "A",
          explanation: "Non-Goals は「今回触らない境界（例：src/billing/** 変更禁止、既存JSON構造不変）」を明確にし、Gate 1 の変更パス検査と直結させるために記述します。"
        }
      ]
    },

    /* ======================================================================
       CHAPTER 2
       ====================================================================== */
    {
      num: 2,
      pillarId: "p2",
      pillarLabel: "柱2：コンテキスト共有（基礎）",
      title: "第2回：リポジトリ中心のコンテキスト設計 —— 静的ルール・動的状態・引き継ぎの三層分離",
      deepDive: [
        "1つのチャットセッションを何時間も使い続けると、過去の試行錯誤ログ・読んだが無関係だったファイル内容・修正前の古いエラー出力がコンテキストウィンドウを埋め尽くします。コンテキスト使用率が60〜70%を超えたあたりから、LLMは冒頭に与えられた最重要ルールを忘れる『Lost in the Middle / Instruction Dilution（指示の希釈）』を急激に起こし始めます。",
        "マルチセッション開発の鉄則は『チャット履歴はいつでも捨てられる揮発キャッシュとみなし、真実（SSOT）はすべてリポジトリ上の構造化Markdownに外部化する』ことです。このとき全情報を AGENTS.md 1ファイルに詰め込むと再び指示希釈が起きるため、更新ライフサイクルの異なる①静的ルール（AGENTS.md）、②動的構造・意思決定（ARCHITECTURE.md / ADR）、③揮発引き継ぎ（HANDOFF.md）の三層に厳格に分離します。"
      ],
      objectives: [
        "コンテキスト使用率60%到達時やタスク区切りで躊躇なくセッションを破棄し、リポジトリのMarkdown群だけで1分以内に新セッションを再開できる。",
        "AGENTS.md を120行以内の不変ルールに保ち、設計判断と却下理由を ADR に、試行錯誤の現在地を HANDOFF.md に分離できる。",
        "次セッションが前セッションと同じ失敗経路を再試行しないよう、具体的な失敗理由付きの『Dead Ends』を HANDOFF.md に記録できる。"
      ],
      concepts: [
        {
          name: "1. コンテキスト三層分離と ARCHITECTURE.md の鮮度維持・境界コード化",
          detail: "常時ロードされる AGENTS.md は不変憲法（120行以内）に絞り、重要規約（Decimal必須等）はLinterにもコード化する。現在のモジュール責務と許可/禁止される依存方向（domain → infra 直接import禁止等）は簡潔な ARCHITECTURE.md に保ち、消滅パスを探し回る『積極的コンテキスト汚染』を防ぐため構造変更タスクの DoD に更新を含めつつ、dependency-cruiser や境界Linterで verify.sh（Gate 3）に機械強制する。"
        },
        {
          name: "2. Dead Ends（失敗した試行と却下理由）の明示的継承",
          detail: "新セッションのAIにコードだけを見せると、前セッションのAIが最初に思いついて2時間失敗したアプローチを高い確率で再び試す。state/HANDOFF.md に生ログではなく『何を試し、どのテスト/制約で破綻したか』を蒸留して残すことで探索空間を刈り込む。"
        },
        {
          name: "3. ADR（Architecture Decision Record）による設計先祖返り防止",
          detail: "別セッションのエージェントが『既存のBullMQよりシンプルなDBポーリングに書き換えよう』と勝手にアーキテクチャを先祖返りさせる事故を、docs/adr/*.md への Rejected Alternatives（却下した代替案と理由）の明記で封じる。"
        }
      ],
      artifacts: [
        {
          filename: "state/HANDOFF.md",
          badge: "完全実例（Dead Ends 記録済み）",
          description: "デッドロック解消タスクの途中でコンテキスト上限に達した際、生ログを捨てて事実・失敗経路・次の一手のみを蒸留した引き継ぎ書の実例。",
          code: `# HANDOFF: Task T3 - 注文確定時の在庫引当デッドロック解消

- **Updated At**: 2026-12-30T15:40:00+09:00
- **Branch / Worktree**: \`feat/T3-inventory-lock\` (\`../wt-T3\`)
- **Last Green Commit**: \`8f31c9a\` (単一商品引当テストまでは通過)
- **Target Spec**: \`docs/specs/SPEC-018-inventory.md\` (AC-3 並列注文整合性)

## 1. 現在地（完了事項と残タスク）
- [x] \`src/repo/inventoryRepo.ts\` に悲観ロック（\`SELECT ... FOR UPDATE\`）クエリを実装済み
- [x] 単一SKUに対する50並列引当テスト（\`test_single_sku_concurrency\`）は通過（マイナス在庫ゼロ）
- [ ] **未完了**: 複数SKUを逆順で含む2つの注文が同時実行された際、\`test_multi_sku_deadlock\` が PostgreSQL Error \`40P01 (deadlock detected)\` で失敗する

## 2. 最小再現コマンドとエラー要点（生ログ貼付禁止・要点のみ）
\`\`\`bash
npx vitest run test/repo/inventory.deadlock.spec.ts -t "multi_sku_deadlock"
\`\`\`
- 現象: Order-A が \`[SKU-100, SKU-200]\`、Order-B が \`[SKU-200, SKU-100]\` の順で配列を渡した際、ループ順に行ロックを取得して循環待ちが発生している。

## 3. Dead Ends（試して失敗した経路 —— 次セッションでの再試行厳禁！）
1. ❌ **アプローチA: トランザクション分離レベルを \`READ UNCOMMITTED\` / ロックなし楽観更新のみに変更**
   - **結果と却下理由**: デッドロックは消えたが、高負荷時に \`test_no_overselling_under_burst\` で在庫マイナス（二重引当）が発生し AC-1 違反となったため不採用。
2. ❌ **アプローチB: Node.js プロセス内の \`async-mutex\` で注文全体を直列化**
   - **結果と却下理由**: 単一プロセスでは通るが、本番は Kubernetes 4 Pod マルチインスタンス構成（\`ARCHITECTURE.md §2\` 参照）であり Pod 間競合を防げないため却下。
3. ❌ **アプローチC: \`FOR UPDATE NOWAIT\` にして失敗時に即 500 エラーを返す**
   - **結果と却下理由**: SPEC AC-3「同時注文時もデッドロックエラーを顧客に返さず正常引当されること」に違反するため却下。

## 4. 次セッションの初手（Next Immediate Action）
1. \`src/repo/inventoryRepo.ts\` の \`reserveItems(tx, items)\`（L48付近）を開く。
2. ロック取得前に \`items\` を **必ず \`skuId\` の辞書順昇順（\`localeCompare\` または \`ORDER BY sku_id ASC\` の一括 \`WHERE sku_id = ANY($1) FOR UPDATE\`）にソート**してロック獲得順序を全トランザクションで一意に揃える。
3. 上記修正後、再現コマンドを実行し通過したら \`./scripts/verify.sh\` を回すこと。`
        },
        {
          filename: "docs/adr/0004-pessimistic-lock-ordering.md",
          badge: "ADR実例（再議論ループ防止）",
          description: "解決後に恒久的な設計判断として昇格させ、将来のセッションが再びインメモリMutex等に書き換えるのを防ぐ意思決定記録。",
          code: `# ADR-0004: 複数SKU在庫引当におけるID昇順一括行ロック規約

- **Status**: Accepted
- **Date**: 2026-12-30

## Context
複数商品を含む同時注文トランザクションにおいて、リクエスト配列順に行ロックを取得すると循環待ちデッドロック（PG 40P01）が発生する。本番環境はマルチPod構成である。

## Decision
在庫テーブル（\`inventories\`）の複数行を更新・ロックするすべてのリポジトリメソッドは、必ず \`sku_id ASC\` でソートした単一の \`SELECT ... WHERE sku_id = ANY($1) ORDER BY sku_id ASC FOR UPDATE\` でロックを一括獲得してから減算を行う。

## Rejected Alternatives（再提案禁止）
- **アプリ層インメモリMutex**: マルチPod環境で無効なため禁止。
- **テーブル全体ロック（LOCK TABLE）**: 無関係なSKUの注文スループットまで劣化させるため禁止。`
        }
      ],
      handsOnSteps: [
        "現在肥大化している AGENTS.md（または CLAUDE.md / .cursorrules）を開き、行数を計測する（`wc -l AGENTS.md`）。",
        "その中から『今週の進捗メモ・一時的なバグ調査ログ』を切り出して `state/HANDOFF.md` へ移動し、『ライブラリ選定理由・設計経緯』を `docs/adr/` へ移動して、`AGENTS.md` を100行以下に圧縮する。",
        "意図的に1つのタスクを途中で中断し、`HANDOFF.md` に Dead Ends を2件書いた上で**チャットセッションを新規作成**し、「AGENTS.md と state/HANDOFF.md を読んで続きを完了せよ」とだけ指示して1発で再開できることを検証する。"
      ],
      antiPatterns: [
        {
          name: "AGENTS.md ゴミ箱化",
          symptom: "トラブルのたびに末尾へ追記し続け800行を超えた結果、「金額に浮動小数点を使うな」という冒頭の最重要ルールが無視される。"
        },
        {
          name: "成功しか書かない引き継ぎ",
          symptom: "「〇〇まで完了」とだけ書き、前セッションで2時間溶かした失敗案を書かないため新セッションが全く同じ罠に落ちる。"
        },
        {
          name: "生チャットログ全文コピペ",
          symptom: "数万トークンの会話ログをそのまま次セッションに貼り付け、コンテキスト汚染まで丸ごと引き継いでしまう。"
        }
      ],
      adoptionChecklist: [
        "AGENTS.md が120行以内に収まっており、重要ルールやレイヤー依存方向（domain → infra 禁止等）が ESLint / dependency-cruiser でコード化されている",
        "ARCHITECTURE.md が現行ディレクトリと乖離しておらず、モジュール構造変更タスクの DoD に更新が含まれている",
        "コンテキスト使用率60%到達時、HANDOFF.md に『Dead Ends（試して失敗した案と却下理由）』を記録して新セッションへ切り替えている",
        "重要な技術選定で却下した代替案の理由が docs/adr/*.md に記録され、後続AIによる勝手な設計先祖返りを防いでいる"
      ],
      quickChecks: [
        {
          id: "ch2_qc1",
          question: "前セッションで2つのアプローチを試して失敗し、3つ目のアプローチの途中でコンテキスト上限に達した。HANDOFF.md に書くべき最も価値の高い情報は？",
          options: [
            { key: "A", text: "前セッションの会話ログとスタックトレース全文（40,000トークン）のコピー" },
            { key: "B", text: "現在地と次の初手に加え、失敗した2つのアプローチの内容と『どのテスト・制約で破綻したか（Dead Ends）』の簡潔な記録" },
            { key: "C", text: "新セッションに先入観を与えないよう、失敗した事実は伏せてタスク名だけを書く" }
          ],
          correct: "B",
          explanation: "Dead Ends と却下理由を蒸留して渡すことで、ノイズを持ち込まずに新セッションが同じ失敗ルートを再探索する無駄を完全に断てます。"
        },
        {
          id: "ch2_qc2",
          question: "AGENTS.md が900行に肥大化した結果、冒頭に書いた基本規約をAIが頻繁に破るようになった。この現象の名称と正しい対処は？",
          options: [
            { key: "A", text: "Instruction Dilution（指示の希釈）。AGENTS.md は不変ルール120行以内に絞り、構造・ADR・HANDOFFへ三層分離する" },
            { key: "B", text: "ハルシネーション。同じルールを末尾にも3回コピーして950行にする" },
            { key: "C", text: "トークン不足。すべてのMarkdownを削除して毎回口頭チャットで指示し直す" }
          ],
          correct: "A",
          explanation: "常時ロードファイルに動的ログを混ぜると重要指示へのAttentionが薄まります。更新頻度に応じた三層分離が必須です。"
        }
      ]
    },

    /* ======================================================================
       CHAPTER 3
       ====================================================================== */
    {
      num: 3,
      pillarId: "p3",
      pillarLabel: "柱3：開発計画とタスク分解",
      title: "第3回：開発計画とアトミック・タスク分解 —— 1セッション1責務とフェーズ分離",
      deepDive: [
        "大規模リポジトリで機能追加を行う際、もっとも失敗率が高いのが『調査と実装を同一セッションで連続実行すること』です。関連箇所を探すために20〜30ファイルを grep / read すると、関係なかったファイルのコード断片や古い命名パターンがコンテキストに大量に残留し、その後のコード生成で誤った規約混入を引き起こします。",
        "これを解決するのが『Explore / Plan（Read-Onlyセッション）』と『Execute（Read-Writeセッション）』の物理分離です。調査セッションはコードベースを探索して影響ファイルと依存グラフを特定し、state/TASKS.md を出力した時点で役目を終えて破棄します。続く実装セッションは、クリーンなコンテキストで自分の担当タスク1件（3〜7ファイル以内）と SPEC だけを読み、単体テスト通過（グリーンコミット）までを一気に完遂します。"
      ],
      objectives: [
        "コード探索を行う『調査・計画セッション（Read-Only）』と、コードを書く『実装セッション（Read-Write）』を分離運用できる。",
        "SPEC.md を1セッション完結・単体検証可能なアトミック粒度（変更3〜7ファイル目安）のタスク群へ分解できる。",
        "共通契約を先行直列タスク（T1）に置き、独立モジュールを並列タスク（T2..Tn）、結合を最終直列タスクに置く『ダイヤモンド型DAG』を設計できる。"
      ],
      concepts: [
        {
          name: "1. Explore / Plan セッションの使い捨て原則",
          detail: "調査セッションにはソースコード編集を一切禁じる。探索ノイズを吸い込んだセッションは TASKS.md という結晶だけをリポジトリに書き出して終了させ、実装には持ち込まない。"
        },
        {
          name: "2. 1タスク ＝ 1セッション ＝ 1検証可能グリーンコミット",
          detail: "『T1〜T3で実装だけ書き、T4でまとめてテストを書く』分割は厳禁。すべてのタスクが単体でコンパイルと対象単体テストを通過する DoD（完了条件）を持つ必要がある。"
        },
        {
          name: "3. ダイヤモンド型DAG（直列→並列→直列）による衝突予防",
          detail: "型契約・DBマイグレーション・package.json 追加を T1（Serial）で先に確定させることで、後続の T2/T3/T4（Parallel）が互いに重複しない Scope パスで安全に同時実装でき、最後に T5（Serial）でエントリポイント結合を行う。"
        }
      ],
      artifacts: [
        {
          filename: "state/TASKS.md",
          badge: "完全実例（ダイヤモンド型DAG台帳）",
          description: "『法人向けCSV一括ユーザーインポート機能』を5つのアトミックタスク（契約直列 → 3並列 → 結合直列）に分解した実戦台帳。",
          code: `# TASKS: SPEC-022 CSV非同期ユーザー一括インポート

- **Spec SSOT**: \`docs/specs/SPEC-022-csv-import.md\`
- **DAG Topology**: \`T1 (Serial) -> [T2 || T3 || T4] (Parallel via Worktree) -> T5 (Serial)\`

| ID | Task Summary | DependsOn | Mode | Allowed Scope (編集許可境界) | Status | DoD (完了判定コマンド) |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- |
| **T1** | ImportJob状態型・CSV行DTO・DBマイグレーション・OpenAPI契約定義 | \`-\` | \`Serial\` | \`src/types/csvImport.ts\`, \`prisma/migrations/*\`, \`prisma/schema.prisma\`, \`docs/contracts/csv.yaml\` | \`DONE\` | \`npm run typecheck && npx prisma validate\` |
| **T2** | ストリームCSVパーサ＆行バリデータ純粋関数＋1万行境界テスト | \`T1\` | \`Parallel\` | \`src/csv/parser/**\`, \`test/csv/parser/**\` | \`TODO\` | \`npx vitest run test/csv/parser\` |
| **T3** | チャンク単位Upsertリポジトリ＆失敗行エラーレポート生成＋単体テスト | \`T1\` | \`Parallel\` | \`src/csv/repo/**\`, \`test/csv/repo/**\` | \`TODO\` | \`npx vitest run test/csv/repo\` |
| **T4** | アップロード受付API (202返却・サイズ/MIME検証・Job投入モック)＋APIテスト | \`T1\` | \`Parallel\` | \`src/api/csvImport/**\`, \`test/api/csvImport/**\` | \`TODO\` | \`npx vitest run test/api/csvImport\` |
| **T5** | BullMQワーカー結合 (T2->T3接続)・ルーター登録 (\`src/index.ts\`)・E2E検証 | \`T2,T3,T4\` | \`Serial\` | \`src/jobs/csvImportWorker.ts\`, \`src/index.ts\`, \`test/e2e/csvImport.e2e.ts\` | \`TODO\` | \`./scripts/verify.sh\` (全ゲート exit 0) |

## 実行ルール（Orchestrator / Agent 共通）
1. \`DependsOn\` がすべて \`DONE\` でないタスクには一切着手してはならない。
2. \`Parallel\` タスク（T2, T3, T4）は互いに \`Allowed Scope\` が完全分離されている。編集対象外の共有ファイル（\`package.json\`, \`src/index.ts\`, \`src/types/**\`）には触れてはならない。
3. 各タスク完了時は \`DoD\` コマンドを実行し、グリーンを確認してから1タスク1コミットで記録せよ。
4. 並列タスクの一部（例：\`T3\`）が \`BLOCKED\` 停止した場合、独立してグリーン完了した \`T2\`・\`T4\` のコミットは保全しつつ、\`DependsOn\` に \`T3\` を含む下流 \`T5\` は起動を抑止し、\`T3\` の未コミット診断差分は統合ブランチへマージせず当該 Worktree に隔離保全せよ。`
        },
        {
          filename: "scripts/plan-session-prompt.md",
          badge: "調査・計画セッション専用プロンプト",
          description: "実装コードを1行も書かせず、リポジトリ調査から高精度な TASKS.md を出力させてセッションを閉じるための定型プロンプト。",
          code: `# Role: Read-Only Architecture Planner
あなたは調査・タスク分解専用のプランナーです。**いかなるソースコード（src/**, test/**）も編集してはなりません。**

## 手順
1. \`AGENTS.md\`、\`ARCHITECTURE.md\`、および対象の \`docs/specs/SPEC-022-csv-import.md\` を精読せよ。
2. 既存コードベースを検索・参照し、再利用すべき既存モジュールと影響範囲を特定せよ。
3. 以下の4条件をすべて満たす \`state/TASKS.md\` のみを出力して終了せよ：
   - **契約先行**: 共有型定義・DBスキーマ・\`package.json\` 変更はすべて最初の直列タスク \`T1\` に集約すること。
   - **アトミック粒度**: 各タスクの変更対象は 3〜7 ファイル以内とし、1セッションで単体テスト通過まで完結できること。
   - **スコープ非重複**: 並列可能タスク（\`Mode: Parallel\`）同士の \`Allowed Scope\` パスが1ファイルも重複しないこと。
   - **直列収束**: \`src/index.ts\` やDIコンテナ等の共有エントリポイントへの配線は最終直列タスクに分離すること。
4. もし SPEC に未定義の仕様分岐を発見した場合は、推測で計画せず \`state/ESCALATION.md\` に質問票を出力して停止せよ。`
        }
      ],
      handsOnSteps: [
        "機能仕様書（例：第1回で作った SPEC-015 または任意の機能SPEC）を用意し、上記 `plan-session-prompt.md` を使って Read-Only で `state/TASKS.md` だけを生成させる。",
        "出力された `TASKS.md` を点検し、Parallel 指定されたタスク同士の `Allowed Scope` に共通ファイル（`src/index.ts` や `package.json` 等）が紛れ込んでいないか確認する。",
        "計画に使ったチャットセッションを明示的に終了（破棄）し、まっさらな新セッションを起動して `T1` だけを実装・検証・コミットさせる。"
      ],
      antiPatterns: [
        {
          name: "探索と実装の同一セッション混同",
          symptom: "30ファイルを探し回ってコンテキストの70%を消費したまま実装に入り、初期の仕様制約を忘れてバグを量産する。"
        },
        {
          name: "水平レイヤー丸投げ分割",
          symptom: "「T1: バックエンド全部」「T2: フロント全部」と粗く分け、未コンパイル状態でセッション上限に達する。"
        },
        {
          name: "テスト後回し分割",
          symptom: "T1〜T4をテストなしで進め、最終T5で初めて結合した結果、T1の型設計ミスが発覚して全タスク手戻りになる。"
        }
      ],
      adoptionChecklist: [
        "コードベースを広く検索する『調査・計画』と、実際にファイルを書く『実装』でセッションを明確に分けている",
        "TASKS.md のすべてのタスクが 1セッション内で単体テスト通過まで完結する粒度（3〜7ファイル目安）になっている",
        "共有型・DBスキーマ・依存パッケージ追加が先行直列タスク（T1）として切り出されている",
        "並列タスク同士の編集許可パス（Allowed Scope）に1ファイルも重複がない"
      ],
      quickChecks: [
        {
          id: "ch3_qc1",
          question: "調査フェーズで25個の既存ファイルを読んだあと、そのまま同じセッションで実装を続けた場合に起きる問題と正しい対策は？",
          options: [
            { key: "A", text: "探索時の無関係なコード断片がコンテキストノイズとなり仕様忘れが起きるため、TASKS.md 出力時点で調査セッションを破棄し新セッションで実装する" },
            { key: "B", text: "ファイルキャッシュが効いて常に精度が上がるため、全タスク完了まで1セッションを維持すべき" },
            { key: "C", text: "調査セッションでも見つけた順にどんどんコードを書き換えていくのが最も効率的" }
          ],
          correct: "A",
          explanation: "Explore（広範な探索）と Execute（局所への集中実装）では必要なコンテキストが全く異なります。TASKS.md を境界にしてセッションを切るのが鉄則です。"
        },
        {
          id: "ch3_qc2",
          question: "並列タスク T2 と T3 の両方で新規npmパッケージの追加や src/index.ts へのルート登録を行わせると何が起きるか？",
          options: [
            { key: "A", text: "Gitが自動的に意図を汲んで完全マージしてくれるため問題ない" },
            { key: "B", text: "package.json / package-lock.json と src/index.ts で確実にマージコンフリクトが起きるため、依存追加は T1（直列）、ルート配線は最終結合タスク（直列）へ分離すべき" },
            { key: "C", text: "並列度を上げるため package.json をタスクごとに別名コピーすべき" }
          ],
          correct: "B",
          explanation: "共有マニフェストやエントリポイントは並列フェーズで触らせず、ダイヤモンド型DAGの上流（T1）と下流（最終結合）の直列タスクに集約します。"
        }
      ]
    },

    /* ======================================================================
       CHAPTER 4
       ====================================================================== */
    {
      num: 4,
      pillarId: "p2",
      pillarLabel: "柱2＋柱3応用：並列協業",
      title: "第4回：マルチエージェント並列協業と衝突回避 —— Worktree・契約先行・編集境界",
      deepDive: [
        "複数のエージェントを並列稼働させて開発速度を2〜3倍に引き上げようとしたチームが最初に踏む地雷が、『同じワーキングディレクトリ上で複数ターミナルを開いてエージェントを同時実行する』ことです。片方のエージェントがテストのためにファイルを書き換えた瞬間に他方のコンパイルが壊れ、`git add -A` が他エージェントの未完成コードを巻き込んでコミットし、作業ツリーが修復不能になります。",
        "安全な並列協業には3つの物理的・論理的ガードレールが必要です。① `git worktree` によるディレクトリ・Gitインデックス・環境変数（テストDBスキーマ／ポート番号）の完全分離、② 並列着工前にインターフェース契約（T1）をコミットロックする Contract-First、そして ③ 各Worktreeのエージェントが許可スコープ外（他人の領域や共有型）を1行でも触ったら機械的に拒否する `check-scope.sh` です。"
      ],
      objectives: [
        "git worktree と専用ブランチ・独立環境変数（DBスキーマ・ポート）を組み合わせて、物理的干渉ゼロの並列実行環境を構築できる。",
        "許可されたパス（glob/regex）以外の変更や保護ファイル編集を git diff から即座に検出して弾く `check-scope.sh` を実装・運用できる。",
        "並列タスク完了後、スコープ検査と検証ハーネスを通過したブランチだけを統合ブランチへコンフリクトゼロでマージできる。"
      ],
      concepts: [
        {
          name: "1. Git Worktree ＋ テストリソース名前空間の分離",
          detail: "`.git` オブジェクトDBを共有したまま別ディレクトリに別ブランチを展開する `git worktree add` を使う。さらに `TEST_DB_SCHEMA=wt_t2` や `PORT=3102` をWorktreeごとに分離し、並列テスト実行時のDB TRUNCATE競合を防ぐ。"
        },
        {
          name: "2. Contract-First Lock（並列中の契約凍結）と T1b 直列差し戻しフロー",
          detail: "T1で確定した `src/types/**` や `docs/contracts/**` は並列フェーズ（T2/T3/T4）中は全員にとって Read-Only とする。並列稼働中に共有DTOの属性不足が判明した場合も、直接編集や `as any` キャスト・独自シャドウ型による局所回避は厳禁。①当該ワーカーは `state/ESCALATION.md`（または `HANDOFF.md`）に型変更案と理由を書いて `BLOCKED`（exit 2）停止 → ②統合ブランチ側で直列の契約改訂小タスク（`T1b`）として型を更新・検証コミット → ③各並列 Worktree へ `T1b` を `rebase/merge` で取り込んで再開する（他ワーカーのグリーン成果物は破棄しない）。"
        },
        {
          name: "3. check-scope.sh による Path Ownership の機械的強制",
          detail: "プロンプトで『src/csv/parser/** だけ触って』と頼むだけでは不十分。コミット前および検証スクリプト内で `git status --porcelain`（未追跡ファイル含む全変更）を検査し、許可スコープ外の変更があれば exit 1 でブロックする。"
        }
      ],
      artifacts: [
        {
          filename: "scripts/check-scope.sh",
          badge: "完全実装スクリプト（編集境界強制・macOS/Linux両対応）",
          description: "未追跡（untracked）ファイルも含めてタスクの許可パス外への書き込みを1ファイルでも検知したら即座に exit 1 で遮断するスクリプト。",
          code: `#!/usr/bin/env bash
# ==============================================================================
# scripts/check-scope.sh - Mechanical Path Ownership Enforcer (macOS & Linux)
# Usage: ./scripts/check-scope.sh '^src/csv/parser/|^test/csv/parser/|^state/HANDOFF\\.md$'
# ==============================================================================
set -euo pipefail

ALLOWED_REGEX="\${1:-}"
BASE_REF="\${2:-HEAD}"
INTERNAL_IGNORE_REGEX='^(\\.env\\.test\\.local|state/LAST_FEEDBACK_.*\\.md|state/ESCALATION\\.md)$'

if [[ -z "$ALLOWED_REGEX" ]]; then
  echo "Usage: $0 '<allowed-extended-regex>' [base-ref]" >&2
  exit 2
fi

# Collect modified, staged, AND untracked files
TRACKED_DIFF="$(git diff --name-only "$BASE_REF" 2>/dev/null || true)"
STAGED_DIFF="$(git diff --cached --name-only "$BASE_REF" 2>/dev/null || true)"
UNTRACKED="$(git ls-files --others --exclude-standard 2>/dev/null || true)"

ALL_TOUCHED="$(printf "%s\\n%s\\n%s" "$TRACKED_DIFF" "$STAGED_DIFF" "$UNTRACKED" | sort -u | sed '/^$/d')"

if [[ -z "$ALL_TOUCHED" ]]; then
  echo "✓ Scope check: no modified files."
  exit 0
fi

VIOLATIONS=""
while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  if printf "%s\\n" "$file" | grep -Eq "$INTERNAL_IGNORE_REGEX"; then
    continue
  fi
  if ! printf "%s\\n" "$file" | grep -Eq "$ALLOWED_REGEX"; then
    VIOLATIONS+="\${file}"$'\n'
  fi
done <<< "$ALL_TOUCHED"

if [[ -n "$VIOLATIONS" ]]; then
  echo "❌ [SCOPE VIOLATION] Modified/created files outside allowed ownership ($ALLOWED_REGEX):" >&2
  printf "%s" "$VIOLATIONS" >&2
  echo "Hint: If shared types/contracts need changes, revert and write proposal in state/HANDOFF.md." >&2
  exit 1
fi

echo "✓ Scope check passed (all touched files match: $ALLOWED_REGEX)"`
        },
        {
          filename: "scripts/parallel-worktree.sh",
          badge: "完全実装スクリプト（並列起動＆安全統合・macOS/Linux両対応）",
          description: "T1完了後に並列Worktree＋独立環境ファイル(.env.test.local)を生成してエージェントを並列稼働させ、スコープ検査後にマージする運用スクリプト。",
          code: `#!/usr/bin/env bash
# ==============================================================================
# scripts/parallel-worktree.sh - Setup, Verify & Merge Parallel Agent Worktrees
# Usage:
#   ./scripts/parallel-worktree.sh setup   # T2, T3, T4 の独立Worktreeを作成
#   ./scripts/parallel-worktree.sh merge   # スコープ＆verify検査後に順次マージ
#   ./scripts/parallel-worktree.sh clean   # マージ済みWorktreeを片付け
# ==============================================================================
set -euo pipefail

ACTION="\${1:-setup}"
REPO_ROOT="$(git rev-parse --show-toplevel)"
WT_BASE="\${WT_BASE:-$(dirname "$REPO_ROOT")/worktrees-$(basename "$REPO_ROOT")}"
BASE_BRANCH="\${BASE_BRANCH:-$(git rev-parse --abbrev-ref HEAD)}"

# 並列タスク定義: "ID:BRANCH:PORT:SCOPE_REGEX"
TASKS=(
  "T2:feat/T2-csv-parser:3202:^src/csv/parser/|^test/csv/parser/"
  "T3:feat/T3-csv-repo:3203:^src/csv/repo/|^test/csv/repo/"
  "T4:feat/T4-csv-api:3204:^src/api/csvImport/|^test/api/csvImport/"
)

case "$ACTION" in
  setup)
    mkdir -p "$WT_BASE"
    EXCLUDE_FILE="$(git rev-parse --git-common-dir)/info/exclude"
    mkdir -p "$(dirname "$EXCLUDE_FILE")"
    if ! grep -Fxq ".env.test.local" "$EXCLUDE_FILE" 2>/dev/null; then
      echo ".env.test.local" >> "$EXCLUDE_FILE"
    fi

    for entry in "\${TASKS[@]}"; do
      IFS=':' read -r tid branch port scope <<< "$entry"
      wt_dir="\${WT_BASE}/\${tid}"
      if [[ -d "$wt_dir" ]]; then
        echo "Worktree already exists: $wt_dir"
      else
        git worktree add -b "$branch" "$wt_dir" "$BASE_BRANCH"
      fi
      # ポートとテストDBスキーマをWorktreeごとに物理分離（macOS Bash 3.2 / Linux 両対応）
      tid_lower="$(printf "%s" "$tid" | tr '[:upper:]' '[:lower:]')"
      cat > "\${wt_dir}/.env.test.local" <<EOF
PORT=\${port}
TEST_DB_SCHEMA=test_\${tid_lower}
ALLOWED_SCOPE_REGEX=\${scope}
EOF
      echo "✓ Ready: $wt_dir (branch=$branch, port=$port, schema=test_\${tid_lower})"
    done
    ;;

  merge)
    cd "$REPO_ROOT"
    git checkout "$BASE_BRANCH"
    # BLOCKED タスクや未コミット診断差分が残る Worktree がある場合は本線マージを抑止して証跡を隔離保全
    for entry in "\${TASKS[@]}"; do
      IFS=':' read -r tid branch _ _ <<< "$entry"
      wt_dir="\${WT_BASE}/\${tid}"
      if [[ -f "state/TASKS.md" ]] && awk -F'|' -v tid="$tid" 'NF>=3 {c=$2; gsub(/[*[:space:]]/,"",c); if(c==tid && $0 ~ /BLOCKED/) f=1} END{exit !f}' "state/TASKS.md"; then
        echo "❌ Task $tid is BLOCKED. Preserving isolated worktree ($wt_dir) and holding back downstream merge." >&2
        exit 2
      fi
      if [[ -d "$wt_dir" ]] && [[ -n "$(git -C "$wt_dir" status --porcelain 2>/dev/null || true)" ]]; then
        echo "❌ Worktree $wt_dir has uncommitted diagnostic diff. Resolve before merging." >&2
        exit 2
      fi
    done
    for entry in "\${TASKS[@]}"; do
      IFS=':' read -r tid branch port scope <<< "$entry"
      echo "--- Inspecting $tid ($branch) before merge ---"
      CHANGED_IN_BRANCH="$(git diff --name-only "\${BASE_BRANCH}...\${branch}" 2>/dev/null || true)"
      if [[ -z "$CHANGED_IN_BRANCH" ]]; then
        echo "⚠️ $tid has no commits yet; skipping."
        continue
      fi
      if printf "%s\\n" "$CHANGED_IN_BRANCH" | grep -Evq "$scope"; then
        echo "❌ Scope violation in $branch! Refusing to merge:" >&2
        printf "%s\\n" "$CHANGED_IN_BRANCH" | grep -Ev "$scope" >&2
        exit 1
      fi
      git merge --no-ff "$branch" -m "Merge parallel task $tid ($branch)"
    done
    ./scripts/verify.sh
    echo "✅ All parallel branches cleanly merged and verified!"
    ;;

  clean)
    for entry in "\${TASKS[@]}"; do
      IFS=':' read -r tid branch _ _ <<< "$entry"
      wt_dir="\${WT_BASE}/\${tid}"
      [[ -d "$wt_dir" ]] && git worktree remove --force "$wt_dir"
    done
    git worktree prune
    echo "✓ Cleaned up worktrees."
    ;;

  *)
    echo "Usage: $0 {setup|merge|clean}" >&2
    exit 2
    ;;
esac`
        }
      ],
      handsOnSteps: [
        "リポジトリに `scripts/check-scope.sh` と `scripts/parallel-worktree.sh` を配置して `chmod +x` を付与する。",
        "`./scripts/parallel-worktree.sh setup` を実行し、リポジトリの隣に `T2` / `T3` / `T4` 用の3つの独立ディレクトリと専用の `.env.test.local` が生成されることを確認する。",
        "`T2` の Worktree 内でわざと `T3` の領域（`src/csv/repo/foo.ts`）を作成し、`./scripts/check-scope.sh '^src/csv/parser/|^test/csv/parser/'` が即座に `SCOPE VIOLATION` で停止することを体験する。",
        "違反ファイルを削除して各 Worktree で自分のスコープ内のみコミットしたあと、`./scripts/parallel-worktree.sh merge` でコンフリクトゼロの自動マージを完走させる。"
      ],
      antiPatterns: [
        {
          name: "同一ディレクトリ複数ターミナル並列",
          symptom: "Agent-1 の git add -A が Agent-2 の編集途中ファイルを巻き込み、ブランチ履歴が修復不能になる。"
        },
        {
          name: "共有エントリポイントの同時編集",
          symptom: "機能フォルダは分けたのに両者が src/index.ts と package.json を触って毎回マージコンフリクトが起きる。"
        },
        {
          name: "テストDB・固定ポートの競合",
          symptom: "Worktreeは分けたが両方同じ localhost:5432 の public スキーマを TRUNCATE し合い、並列テストがランダムに落ちる。"
        }
      ],
      adoptionChecklist: [
        "2つ以上のエージェントを同時稼働させる際、必ず git worktree（または独立コンテナ/クローン）で作業ディレクトリを分けている",
        "Worktree ごとにテスト用DBスキーマ名・一時ディレクトリ・待受ポート番号が衝突しないよう環境変数分離している",
        "未追跡ファイル（git ls-files --others）も含めて許可パス外への変更を弾く check-scope.sh を組み込んでいる",
        "並列中に共有型（src/types/**）の不足が判明した際、as any 回避や直接編集を禁じ、BLOCKED 提案 → 親ブランチの直列改訂小タスク（T1b）→ 各 Worktree 同期の手順が定まっている"
      ],
      quickChecks: [
        {
          id: "ch4_qc1",
          question: "Git Worktree で作業ディレクトリを2つに分けたのに、Agent A と Agent B が同時に自動テストを走らせるとランダムにテストが失敗した。最も可能性が高い原因は？",
          options: [
            { key: "A", text: "Git Worktree は .git オブジェクトを共有するため同時にファイルを開けない仕様だから" },
            { key: "B", text: "ファイル空間は分離したが、両者が同じ固定ポート（例: 3000）や同じテストDBスキーマを共有して互いにデータを消去し合っているから" },
            { key: "C", text: "ブランチ名にスラッシュが含まれているから" }
          ],
          correct: "B",
          explanation: "Worktree はファイルシステムを分離しますがプロセス空間（ポート・DBスキーマ・Redisキー空間）は自動分離しないため、.env.test.local 等での名前空間分離が必要です。"
        },
        {
          id: "ch4_qc2",
          question: "check-scope.sh で `git diff --name-only HEAD` だけを検査していた場合に見逃してしまう境界違反はどれか？",
          options: [
            { key: "A", text: "既存ファイルに対する1行だけの変更" },
            { key: "B", text: "まだ git add されていない新規作成（Untracked）ファイルによる許可スコープ外へのファイル追加" },
            { key: "C", text: "ファイル末尾の改行変更" }
          ],
          correct: "B",
          explanation: "`git diff HEAD` には未ステージの新規作成（untracked）ファイルが出ないため、`git ls-files --others --exclude-standard` も併せて検査する必要があります。"
        }
      ]
    },

    /* ======================================================================
       CHAPTER 5
       ====================================================================== */
    {
      num: 5,
      pillarId: "p4",
      pillarLabel: "柱4：自律ループ（構築編）",
      title: "第5回：自律ループ開発と検証ハーネス —— 実装・検証・独立レビューの自動サイクル",
      deepDive: [
        "1つのエージェントセッションに『TASKS.md の T1 から T5 まですべて順番に実装してレビューも済ませておいて』と命じる内部ループ方式は、タスクが進むほどコンテキストが劣化して後半の品質が崩壊します。正しいアーキテクチャは、外側の薄いシェルスクリプト（Outer Loop Orchestrator）が1イテレーションごとに**毎回まっさらなエージェントプロセスを起動して使い捨てる『Fresh-Context Loop』**です。",
        "さらに重要なのが、構文ベースの3層 verify.sh だけでは見抜けない『仕様の読み違え・テスト入力値のハードコード分岐・実装対象クラス自身を mockResolvedValue 等でモックして固定戻り値を expect するだけの**同語反復（トートロジー）モック**』の阻止です（同語反復モックは .skip も使わずテスト総数も増えるため Gate 1〜3 を合法的に突破してしまいます）。そこで**Generator（実装者）の会話履歴を完全に遮断し、SPEC.md と新規ファイル込みの git diff（git add -N）だけを渡して別セッションで監査する独立 Verifier** を関門として挟み込みます。"
      ],
      objectives: [
        "1イテレーションごとにクリーンなコンテキストでエージェントプロセスを起動する外部制御ループを構築できる。",
        "Generator の会話履歴を一切渡さず、`SPEC.md` + `git diff` + `verify.sh` 結果のみから合否を判定する独立 Verifier セッションを組み込める。",
        "テスト失敗時やレビュー差し戻し時に、数千行の生ログではなく50行以内の構造化サマリだけを HANDOFF 経由で次イテレーションへ渡せる。"
      ],
      concepts: [
        {
          name: "1. Fresh-Context Outer Loop（ステートレス反復）",
          detail: "ループの状態はエージェントの脳内（チャット履歴）ではなく、リポジトリの Git 作業ツリーと state/HANDOFF.md にのみ保持する。これにより何十タスク連続実行しても1タスク目と同じ最高推論精度が維持される。"
        },
        {
          name: "2. Generator-Verifier 分離と同語反復（トートロジー）モックへの3段防御",
          detail: "Verifier には実装者の『苦労話や妥協の経緯（会話履歴）』を一切渡さず、SPEC.md と完全な git diff（git add -N 適用後）のみを突き合わせる。形骸化テスト偽装に対しては、①Gate 1 保護受入テスト（test/acceptance/**）の Red-First 配置、②独立 Verifier による『同語反復（トートロジー）モック』・ハードコード却下、③DB/Redis 境界タスクでの Worktree 分離実体ストアに対する統合テスト DoD の3段防御で退路を断つ。"
        },
        {
          name: "3. ログ蒸留フィルタ（Log Distillation）",
          detail: "テスト失敗時の冗長なビルドログ全文を次セッションに食わせるとトークンを浪費し焦点がぼやける。失敗箇所の前後と要約（最大40〜60行）だけを抽出して HANDOFF.md に記録する。"
        }
      ],
      artifacts: [
        {
          filename: "prompts/verifier-system.md",
          badge: "独立監査官プロンプト（完全版）",
          description: "Generatorの確証バイアスを断ち切り、仕様未達・ハードコード偽装・Non-Goals違反を厳格に検出するための Verifier 専用プロンプト。",
          code: `# Role: Independent Specification Verifier (Read-Only Auditor)
あなたは独立した仕様監査官です。実装担当エージェントの会話履歴は、確証バイアスを防ぐため意図的に遮断されています。
ソースコードの編集は一切行わず、提示された **[SPEC]** と **[GIT DIFF]** と **[VERIFY OUTPUT]** のみから客観監査を行ってください。

## 監査チェック項目（1つでも違反があれば CHANGES_REQUESTED とせよ）
1. **AC完全充足と同語反復（トートロジー）モック排除**: SPEC の対象 Acceptance Criteria がすべて実装され、意味のあるアサーションで検証されているか？（実装対象クラス・関数自身を \`mockResolvedValue\` 等で丸ごとモックし、そのモック戻り値を \`expect\` するだけの**同語反復（トートロジー）モック**や、アサーション欠如の形骸化テストは即座に却下せよ）
2. **ハードコード／偽装検知**: テスト入力値に対する条件分岐ハードコードなど、汎用性を欠く偽装実装がないか？
3. **Non-Goals・境界遵守**: SPEC の Non-Goals や ADR の禁止事項（例：インメモリMutex禁止、浮動小数点金額計算禁止等）に違反していないか？
4. **異常系・エッジケース**: 空配列、境界値（0 / 上限ちょうど）、タイムアウト時のリソースリークがないか？

## 出力フォーマット（厳守：1行目で機械分岐します）
STATUS: APPROVED
または
STATUS: CHANGES_REQUESTED

### Findings（CHANGES_REQUESTED の場合は修正必須事項をファイル:行番号付きで箇条書き）
- [AC-x / File:Line] 指摘内容と具体的な修正方針`
        },
        {
          filename: "scripts/run-loop-basic.sh",
          badge: "完全実装スクリプト（Generator/Verifier分離ループ）",
          description: "任意のCLIエージェント（claude -p / codex / gemini / カスタムコマンド）を AGENT_CMD 環境変数で差し替え可能な、フレッシュコンテキスト＆独立Verifierループの基本形。",
          code: `#!/usr/bin/env bash
# ==============================================================================
# scripts/run-loop-basic.sh - Fresh-Context Generator -> Harness -> Verifier Loop
# Usage:
#   AGENT_CMD="claude -p" ./scripts/run-loop-basic.sh T2 docs/specs/SPEC-022.md '^src/csv/parser/|^test/csv/parser/'
# ==============================================================================
set -euo pipefail

TASK_ID="\${1:?Task ID required (e.g. T2)}"
SPEC_FILE="\${2:?Spec path required}"
SCOPE_REGEX="\${3:?Allowed scope regex required}"
AGENT_CMD="\${AGENT_CMD:-claude -p}"

STATE_DIR="state"
mkdir -p "$STATE_DIR"
FEEDBACK_FILE="\${STATE_DIR}/LAST_FEEDBACK_\${TASK_ID}.md"
[[ -f "$FEEDBACK_FILE" ]] || : > "$FEEDBACK_FILE"

run_llm() {
  local role="$1"
  local prompt="$2"
  AGENT_ROLE="$role" $AGENT_CMD "$prompt"
}

echo ">>> Starting Autonomous Cycle for Task: $TASK_ID"

# 1. Fresh-Context Generator Session
GEN_PROMPT="$(cat <<EOF
[ROLE: GENERATOR]
AGENTS.md, \${SPEC_FILE}, state/TASKS.md のタスク \${TASK_ID}, および state/HANDOFF.md を読み、タスク \${TASK_ID} を実装せよ。
- 編集許可スコープ: \${SCOPE_REGEX}（これ以外のパスは編集厳禁）
- 直近の差し戻しフィードバック:
$(cat "$FEEDBACK_FILE")
実装完了後、自己判断でコミットはせず終了せよ（外部ハーネスが検証とコミットを行う）。
EOF
)"
run_llm "generator" "$GEN_PROMPT"

# 2. Deterministic Scope Check & Intent-to-Add (so git diff sees new files)
./scripts/check-scope.sh "$SCOPE_REGEX"

NEW_SCOPED="$(git ls-files --others --exclude-standard | grep -E "$SCOPE_REGEX" || true)"
if [[ -n "$NEW_SCOPED" ]]; then
  while IFS= read -r nf; do
    [[ -n "$nf" ]] && git add -N -- "$nf"
  done <<< "$NEW_SCOPED"
fi

VERIFY_LOG="$(mktemp)"
if ! ./scripts/verify.sh >"$VERIFY_LOG" 2>&1; then
  echo "❌ Harness verify.sh failed. Distilling summary to $FEEDBACK_FILE"
  {
    echo "## verify.sh Failed Summary"
    tail -n 45 "$VERIFY_LOG"
  } > "$FEEDBACK_FILE"
  rm -f "$VERIFY_LOG"
  exit 1
fi

# 3. Independent Fresh-Context Verifier Session (NO Generator chat history!)
DIFF_CONTENT="$(git diff HEAD)"
VERIFIER_INPUT="$(cat <<EOF
[ROLE: VERIFIER]
$(cat prompts/verifier-system.md)

---
## [SPEC]
$(cat "$SPEC_FILE")

## [TARGET TASK]
Task ID: \${TASK_ID} (Allowed Scope: \${SCOPE_REGEX})

## [VERIFY OUTPUT (tail)]
$(tail -n 20 "$VERIFY_LOG")

## [GIT DIFF]
\${DIFF_CONTENT}
EOF
)"
rm -f "$VERIFY_LOG"

REVIEW_OUT="$(run_llm "verifier" "$VERIFIER_INPUT")"
FIRST_LINE="$(printf "%s\\n" "$REVIEW_OUT" | grep -E '^STATUS:' | head -n 1 | tr -d '\\r' || true)"

if [[ "$FIRST_LINE" == "STATUS: APPROVED" ]]; then
  echo "✅ Independent Verifier APPROVED! Committing scoped changes..."
  SCOPED_FILES="$(git status --porcelain -uall | sed 's/^...//' | grep -E "$SCOPE_REGEX" || true)"
  while IFS= read -r f; do
    [[ -n "$f" ]] && git add -- "$f"
  done <<< "$SCOPED_FILES"
  git commit -m "feat(\${TASK_ID}): implement and pass independent verifier"
  rm -f "$FEEDBACK_FILE"
  exit 0
else
  echo "🔄 Verifier requested changes:"
  printf "%s\\n" "$REVIEW_OUT" | tee "$FEEDBACK_FILE"
  exit 1
fi`
        }
      ],
      handsOnSteps: [
        "`prompts/verifier-system.md` と `scripts/run-loop-basic.sh` を配置して `chmod +x` を付与する（ローカルテスト時はダミーの `AGENT_CMD` スクリプトでも動作確認可能）。",
        "わざと単体テストは通るが『テスト対象クラス自身をモックして固定値を assert する同語反復（トートロジー）モック』または『入力値 `60` だけを `if (n === 60)` で分岐するハードコード偽装』を作り、Verifier セッション単体に `SPEC` + `git diff` を渡して `STATUS: CHANGES_REQUESTED` で見抜かれることを確認する。",
        "同一セッションで「今のハードコード実装を自分でレビューして」と聞いた場合と、履歴を遮断した Verifier セッションの指摘精度の差を比較する。"
      ],
      antiPatterns: [
        {
          name: "同一セッション内セルフレビュー",
          symptom: "「今の実装を自分で厳しく見直して」と聞き、実装時と同じ思い込みのまま「LGTM、問題ありません」と素通しする。"
        },
        {
          name: "生ログ全文ダンプフィードバック",
          symptom: "失敗時に5,000行のトレースログを丸ごとプロンプトに流し込み、重要エラーが埋もれて推論が崩壊する。"
        },
        {
          name: "エージェント自身による無検証コミット＆DONE更新",
          symptom: "Generator に git commit 権限まで渡した結果、verify.sh が落ちた状態のままコミット＆ TASKS.md を DONE に書き換えられる。"
        }
      ],
      adoptionChecklist: [
        "1つの巨大セッション内で全タスクを回さず、1イテレーションごとに新しいエージェントプロセスを起動している",
        "git commit と TASKS.md の DONE 更新はエージェントの自己判断ではなく、外側オーケストレーターが検証通過後に行っている",
        "Verifier（レビュアー）セッションには Generator の会話履歴を一切渡さず、SPEC と git diff だけで監査させている",
        "失敗ログを次イテレーションに渡す際、全文ではなく要点（末尾40〜60行や失敗テスト名）に蒸留している"
      ],
      quickChecks: [
        {
          id: "ch5_qc1",
          question: "Verifier（レビュー担当エージェント）に Generator（実装担当エージェント）のチャット思考履歴を渡してはいけない理由は？",
          options: [
            { key: "A", text: "Generator の『こう解釈したからこれで十分なはずだ』という確証バイアスや妥協理由に引きずられ、仕様漏れを見落とすから" },
            { key: "B", text: "チャット履歴がJSON形式でないとパースエラーになるから" },
            { key: "C", text: "Verifier には SPEC.md も git diff も見せずファイル名だけで判定させるべきだから" }
          ],
          correct: "A",
          explanation: "第三者コードレビューと同じく、実装者の言い訳（履歴）を遮断し「仕様（SPEC）」と「成果物（git diff）」だけを突き合わせることで客観監査が成立します。"
        },
        {
          id: "ch5_qc2",
          question: "自律ループにおいて `git commit` と `TASKS.md` の `DONE` 更新を実行する主体として最も安全な設計は？",
          options: [
            { key: "A", text: "Generator エージェント自身の判断でいつでも自由に git add -A && git commit させる" },
            { key: "B", text: "外側オーケストレータースクリプトが check-scope.sh 通過 → verify.sh (exit 0) → Verifier (APPROVED) の全条件成立を確認した後にのみ実行する" },
            { key: "C", text: "コミットは一切作らず1週間分の全変更を作業ツリーに溜め込む" }
          ],
          correct: "B",
          explanation: "状態遷移（コミットとDONE記録）の権限を決定論的な外側スクリプトに握らせることで、未検証コードの混入を100%防げます。"
        }
      ]
    },

    /* ======================================================================
       CHAPTER 6
       ====================================================================== */
    {
      num: 6,
      pillarId: "p4",
      pillarLabel: "柱4：ガードレール・総仕上げ",
      title: "第6回：ガードレール・停止条件・人間エスカレーション設計 —— 暴走しない自律基盤",
      deepDive: [
        "第5回の自律ループを夜間バッチやバックグラウンドで無人で走らせる際、最後に立ちはだかるリスクが『無限ループ暴走』と『仕様不備のサイレント捏造』です。仕様書に矛盾があったりテストフィクスチャにバグがある場合、エージェントはテストAを通すためにテストBを壊し、次の周回でテストBを直してテストAを壊す『ピンポン振動（Oscillation）』に陥り、朝まで何百回もAPI課金を溶かし続けます。",
        "本番運用の自律ループ（`run-loop.sh`）には、機械的なサーキットブレーカーが不可欠です。①最大リトライ回数（例：3回）、②失敗状態ハッシュの記憶によるピンポン即座検知、③変更差分行数（Blast Radius）と実行時間の上限。そしてこれらに引っかかったとき、またはエージェント自身が仕様矛盾を検知したとき（exit 2）に、無理やりテストを通そうとせず安全に `BLOCKED` 停止して人間に選択肢付きの `state/ESCALATION.md` を差し出すプロトコルで4本柱が完成します。"
      ],
      objectives: [
        "最大リトライ回数・ピンポン振動検知（SHA-256状態ハッシュ）・変更行数上限・タイムアウトを備えた本番用 `run-loop.sh` を実装できる。",
        "仕様矛盾や高リスク変更に遭遇した際、推測実装を禁じて `BLOCKED` 遷移＋選択肢付き `ESCALATION.md` を出力するエスカレーション連携を構築できる。",
        "第1回〜第6回の全コンポーネント（SPEC / 三層コンテキスト / DAG / Worktree / 3層verify / サーキットブレーカー）を統合運用できる。"
      ],
      concepts: [
        {
          name: "1. ピンポン振動検知（Oscillation Detection via State Hash）",
          detail: "各失敗イテレーションで『失敗出力の要点＋変更ファイル統計』のハッシュ値を配列に記録する。過去に出現したハッシュと一致した瞬間（A→B→Aの往復ループ）、リトライ残数が残っていても即座にサーキットブレーカーを開いて停止させる。"
        },
        {
          name: "2. Blast Radius Limit（被害半径・時間・コスト上限）",
          detail: "1アトミックタスクで変更行数が500行を超えた場合や、1イテレーションが15分を超えた場合は異常暴走とみなして強制停止し、未検証の変更が本線（main）を汚染しないよう隔離ブランチに保全する。"
        },
        {
          name: "3. BLOCKED 証跡隔離・下流 DependsOn 抑止・Spec-First 再開プロトコル",
          detail: "停止時の作業ツリー処理は停止理由で使い分ける。保護パス/スコープ違反時は汚染防止のため即時リセットする一方、ピンポン振動・回数超過・仕様矛盾による BLOCKED（exit 2）時は、統合ブランチ（main）へは絶対マージせず、当該 Worktree 上に診断用の未コミット差分と選択肢A/B付きの state/ESCALATION.md を隔離凍結する。このとき独立完了した他の並列 Worktree のグリーン成果物は保全しつつ DependsOn 下流タスクのみ起動を抑止し、再開時はチャット口頭上書きではなく正本 SPEC.md（または直列契約タスク T1b）を Spec-First 改訂してから TASKS.md を TODO に戻して新セッションを起動する。"
        }
      ],
      artifacts: [
        {
          filename: "scripts/run-loop.sh",
          badge: "完全実装スクリプト（ピンポン検知＆多層ブレーカー・macOS/Linux両対応）",
          description: "第5回の基本ループに①リトライ上限、②SHA-256ピンポン振動検知、③差分行数（Blast Radius）上限、④Perl互換タイムアウト、⑤awk製TASKS状態遷移と ESCALATION.md 自動生成を組み込んだ本番用オーケストレーター。",
          code: `#!/usr/bin/env bash
# ==============================================================================
# scripts/run-loop.sh - Production Autonomous Loop with Multi-Layer Breakers
# Portable across macOS (Bash 3.2 / BSD userland) & Linux (Bash 4+ / GNU)
# Features:
#   - Fresh-context Generator & Independent Verifier separation
#   - Breaker 1: MAX_RETRIES (default: 3)
#   - Breaker 2: Oscillation (Ping-Pong) SHA-256 state hash detector
#   - Breaker 3: Blast Radius (MAX_DIFF_LINES=500) & Iteration Timeout
#   - Safe BLOCKED transition (awk-based, no sed -i incompatibility) & ESCALATION.md
# Usage:
#   ./scripts/run-loop.sh T2 docs/specs/SPEC-015-rate-limit.md '^src/limiter/|^test/limiter/'
# ==============================================================================
set -euo pipefail

TASK_ID="\${1:?Task ID required (e.g. T2)}"
SPEC_FILE="\${2:?Spec path required}"
SCOPE_REGEX="\${3:?Allowed scope regex required}"

AGENT_CMD="\${AGENT_CMD:-claude -p}"
MAX_RETRIES="\${MAX_RETRIES:-3}"
MAX_DIFF_LINES="\${MAX_DIFF_LINES:-500}"
ITER_TIMEOUT_SEC="\${ITER_TIMEOUT_SEC:-900}"

STATE_DIR="state"
mkdir -p "$STATE_DIR"
FEEDBACK_FILE="\${STATE_DIR}/LAST_FEEDBACK_\${TASK_ID}.md"
ESCALATION_FILE="\${STATE_DIR}/ESCALATION.md"
: > "$FEEDBACK_FILE"
rm -f "$ESCALATION_FILE"

# Newline-separated list of seen failure hashes (safe in Bash 3.2 under set -u)
SEEN_HASHES=""

sha256_str() {
  if command -v shasum >/dev/null 2>&1; then
    printf "%s" "$1" | shasum -a 256 | awk '{print $1}'
  elif command -v sha256sum >/dev/null 2>&1; then
    printf "%s" "$1" | sha256sum | awk '{print $1}'
  else
    printf "%s" "$1" | openssl dgst -sha256 | awk '{print $NF}'
  fi
}

# Portable timeout wrapper: GNU timeout -> Homebrew gtimeout -> macOS/Linux perl alarm
run_with_timeout() {
  local sec="$1"; shift
  if command -v timeout >/dev/null 2>&1; then
    timeout "$sec" "$@"
  elif command -v gtimeout >/dev/null 2>&1; then
    gtimeout "$sec" "$@"
  elif command -v perl >/dev/null 2>&1; then
    perl -e 'alarm shift; exec @ARGV' "$sec" "$@"
  else
    "$@"
  fi
}

# Portable TASKS.md status updater (POSIX awk field match; no BSD/GNU sed -i diff)
update_task_status() {
  local tid="$1"
  local new_status="$2"
  local tasks_file="\${STATE_DIR}/TASKS.md"
  [[ -f "$tasks_file" ]] || return 0
  awk -F'|' -v tid="$tid" -v st="$new_status" '
    NF >= 3 {
      cell = $2
      gsub(/[*[:space:]]/, "", cell)
      if (cell == tid) {
        sub(/(TODO|IN_PROGRESS|BLOCKED)/, st)
      }
    }
    { print }
  ' "$tasks_file" > "\${tasks_file}.tmp" && mv "\${tasks_file}.tmp" "$tasks_file"
}

trigger_escalation() {
  local reason="$1"
  local detail="$2"
  echo "🚨 [CIRCUIT BREAKER OPEN] Task \${TASK_ID} -> BLOCKED (\${reason})" >&2

  update_task_status "$TASK_ID" "BLOCKED"

  cat > "$ESCALATION_FILE" <<EOF
# ESCALATION: Task \${TASK_ID} Blocked by Safety Guardrail

- **Timestamp**: $(date -u +"%Y-%m-%dT%H:%M:%SZ")
- **Spec**: \`\${SPEC_FILE}\`
- **Stop Reason**: **\${reason}**
- **Branch**: \`$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")\`

## Diagnostic Summary / Last Failure
\`\`\`text
\${detail}
\`\`\`

## Required Human Decision
1. \`state/HANDOFF.md\` の Dead Ends と現在の未コミット差分（\`git diff\`）を確認してください。
2. 仕様矛盾の場合は \`\${SPEC_FILE}\` を改訂し、フィクスチャ不備の場合は保護パスを更新した上で、\`TASKS.md\` を \`TODO\` に戻して再実行してください。
EOF
  exit 2
}

attempt=1
while (( attempt <= MAX_RETRIES )); do
  echo "=================================================================="
  echo ">>> [Task \${TASK_ID}] Iteration \${attempt} / \${MAX_RETRIES} (Fresh Context)"
  echo "=================================================================="

  GEN_PROMPT="$(cat <<EOF
[ROLE: GENERATOR]
AGENTS.md, \${SPEC_FILE}, state/TASKS.md のタスク \${TASK_ID}, および state/HANDOFF.md を読み実装せよ。
- 編集許可スコープ: \${SCOPE_REGEX}
- 仕様矛盾・未定義の高リスク変更を発見した場合は推測実装せず、state/ESCALATION.md に選択肢A/Bを書き出して exit 2 で停止せよ。
- 前回イテレーションからの差し戻し要点:
$(cat "$FEEDBACK_FILE")
EOF
)"

  set +e
  AGENT_ROLE="generator" ITERATION="$attempt" run_with_timeout "$ITER_TIMEOUT_SEC" $AGENT_CMD "$GEN_PROMPT"
  agent_rc=$?
  set -e

  # エージェント自身が仕様矛盾を検知して ESCALATION.md を書いて停止した場合
  if [[ $agent_rc -eq 2 ]] || [[ -s "$ESCALATION_FILE" ]]; then
    EXISTING_ESC="$(cat "$ESCALATION_FILE" 2>/dev/null || echo "Agent exited with code 2")"
    trigger_escalation "Agent-Initiated Spec/Risk Escalation" "$EXISTING_ESC"
  elif [[ $agent_rc -eq 124 || $agent_rc -eq 142 ]]; then
    trigger_escalation "Iteration Timeout (\${ITER_TIMEOUT_SEC}s exceeded)" "Generator session timed out."
  elif [[ $agent_rc -ne 0 ]]; then
    trigger_escalation "Agent Execution Error (rc=\${agent_rc})" "AGENT_CMD failed unexpectedly."
  fi

  # Breaker 3A: Scope & Protected Path Check
  if ! SCOPE_OUT="$(./scripts/check-scope.sh "$SCOPE_REGEX" 2>&1)"; then
    git reset HEAD -- . >/dev/null 2>&1 || true
    git checkout -- . 2>/dev/null || true
    trigger_escalation "Scope / Protected Path Violation" "$SCOPE_OUT"
  fi

  # Mark new in-scope files with Intent-to-Add so diff/verify/verifier inspect them
  NEW_SCOPED="$(git ls-files --others --exclude-standard | grep -E "$SCOPE_REGEX" || true)"
  if [[ -n "$NEW_SCOPED" ]]; then
    while IFS= read -r nf; do
      [[ -n "$nf" ]] && git add -N -- "$nf"
    done <<< "$NEW_SCOPED"
  fi

  # Breaker 3B: Blast Radius (変更行数上限)
  DIFF_LINES="$(git diff --numstat HEAD | awk '{added+=$1; deleted+=$2} END {print added+deleted+0}')"
  if (( DIFF_LINES > MAX_DIFF_LINES )); then
    trigger_escalation "Blast Radius Exceeded (\${DIFF_LINES} lines > \${MAX_DIFF_LINES})" "Task is too large or runaway refactor occurred."
  fi

  # Deterministic 3-Gate Harness
  VERIFY_LOG="$(mktemp)"
  if ! ./scripts/verify.sh >"$VERIFY_LOG" 2>&1; then
    FAIL_SUMMARY="$(tail -n 45 "$VERIFY_LOG")"
    rm -f "$VERIFY_LOG"

    # Breaker 2: Oscillation (Ping-Pong) Detection via SHA-256 signature
    FAIL_LINES="$(printf "%s\\n" "$FAIL_SUMMARY" | grep -E '(FAIL|FAILED|AssertionError|Error:)' || true)"
    FAIL_SIGNATURE="$(printf "%s\\n---\\n%s" "$(git diff HEAD)" "$FAIL_LINES")"
    STATE_HASH="$(sha256_str "$FAIL_SIGNATURE")"

    if [[ -n "$SEEN_HASHES" ]] && printf "%s\\n" "$SEEN_HASHES" | grep -Fxq "$STATE_HASH"; then
      trigger_escalation "Oscillation (Ping-Pong Loop) Detected [hash=\${STATE_HASH:0:12}]" "$FAIL_SUMMARY"
    fi
    SEEN_HASHES+="\${STATE_HASH}"$'\n'

    printf "## Iteration %d verify.sh Failure\\n%s\\n" "$attempt" "$FAIL_SUMMARY" > "$FEEDBACK_FILE"
    (( attempt++ ))
    continue
  fi

  # Independent Verifier Session (Chat history isolated)
  VERIFIER_PROMPT="$(cat <<EOF
[ROLE: VERIFIER]
$(cat prompts/verifier-system.md)

## [SPEC]
$(cat "$SPEC_FILE")

## [GIT DIFF]
$(git diff HEAD)
EOF
)"
  rm -f "$VERIFY_LOG"

  set +e
  REVIEW_OUT="$(AGENT_ROLE="verifier" ITERATION="$attempt" run_with_timeout "$ITER_TIMEOUT_SEC" $AGENT_CMD "$VERIFIER_PROMPT")"
  verifier_rc=$?
  set -e
  if [[ $verifier_rc -eq 124 || $verifier_rc -eq 142 ]]; then
    trigger_escalation "Verifier Timeout (\${ITER_TIMEOUT_SEC}s exceeded)" "Verifier session timed out."
  fi

  VERDICT="$(printf "%s\\n" "$REVIEW_OUT" | grep -E '^STATUS:' | head -n 1 | tr -d '\\r' || true)"

  if [[ "$VERDICT" == "STATUS: APPROVED" ]]; then
    SCOPED_FILES="$(git status --porcelain -uall | sed 's/^...//' | grep -E "$SCOPE_REGEX" || true)"
    if [[ -n "$SCOPED_FILES" ]]; then
      while IFS= read -r f; do
        [[ -n "$f" ]] && git add -- "$f"
      done <<< "$SCOPED_FILES"
    fi
    update_task_status "$TASK_ID" "DONE"
    [[ -f "\${STATE_DIR}/TASKS.md" ]] && git add -- "\${STATE_DIR}/TASKS.md"
    git commit -m "feat(\${TASK_ID}): verified by 3-gate harness and independent verifier"
    rm -f "$FEEDBACK_FILE"
    echo "✅ Task \${TASK_ID} COMPLETED & COMMITTED on iteration \${attempt}!"
    exit 0
  fi

  # Verifier 差し戻しもピンポン検知対象に含める
  REV_HASH="$(sha256_str "$REVIEW_OUT")"
  if [[ -n "$SEEN_HASHES" ]] && printf "%s\\n" "$SEEN_HASHES" | grep -Fxq "$REV_HASH"; then
    trigger_escalation "Verifier Feedback Oscillation Detected" "$REVIEW_OUT"
  fi
  SEEN_HASHES+="\${REV_HASH}"$'\n'

  printf "## Iteration %d Verifier Changes Requested\\n%s\\n" "$attempt" "$REVIEW_OUT" > "$FEEDBACK_FILE"
  (( attempt++ ))
done

# Breaker 1: Max Retries Exceeded
trigger_escalation "Max Retries (\${MAX_RETRIES}) Exceeded" "$(cat "$FEEDBACK_FILE")"`
        }
      ],
      handsOnSteps: [
        "`scripts/run-loop.sh` を配置して `chmod +x scripts/run-loop.sh` を付与し、`bash -n scripts/run-loop.sh` で構文エラーがないことを確認する。",
        "意図的に2つのテストが相反する状態（ピンポン条件）を作り、ダミー `AGENT_CMD` で2パターンのパッチを交互に当てさせて、`MAX_RETRIES=5` でも3周目（ハッシュ再出現時）に `Oscillation (Ping-Pong Loop) Detected` で即時遮断されることを実証する。",
        "停止後に自動生成された `state/ESCALATION.md` と `state/TASKS.md` の `BLOCKED` 表記を確認し、人間が SPEC を修正して安全に再開する一連の運用フローを完走させる。"
      ],
      antiPatterns: [
        {
          name: "while true 無制限リトライ",
          symptom: "停止条件なしで一晩中ループを回し、150回リトライしてAPI費用を溶かした末に try-catch で全例外を握りつぶす怪奇コードが生まれる。"
        },
        {
          name: "仕様不備のサイレント捏造",
          symptom: "未定義の返金エッジケースに直面したAIが勝手にビジネスルールを創作し、その創作仕様に合わせたテストまで書いてパスさせてしまう。"
        },
        {
          name: "ピンポン振動（Oscillation）放置",
          symptom: "テストAを通すとテストBが落ち、Bを直すとAが落ちる往復修正に気づかずリトライ上限までトークンを浪費する。"
        }
      ],
      adoptionChecklist: [
        "すべての自律ループにタスク別最大リトライ回数（3〜5回）と1イテレーションの実行時間タイムアウトが設定されている",
        "同一エラー状態や往復修正（A→B→A）をハッシュ比較で即座に遮断するピンポン振動検知（Oscillation Breaker）がある",
        "1タスクあたりの変更行数上限（Blast Radius Limit）を設け、暴走リファクタリングによる巨大diffを遮断している",
        "仕様矛盾や不可逆変更に遭遇した際、推測実装せず BLOCKED 遷移＋選択肢付き ESCALATION.md を出力して終了コード 2 で止まる契約がある"
      ],
      quickChecks: [
        {
          id: "ch6_qc1",
          question: "MAX_RETRIES=5 に設定されたループで、Iteration 1 と Iteration 3 が全く同じ失敗テスト集合・同じdiff統計に戻った（ピンポン現象）。最も適切なオーケストレーターの挙動は？",
          options: [
            { key: "A", text: "設定した5回を使い切るまであと2回そのまま回し続ける" },
            { key: "B", text: "失敗シグネチャのSHA-256ハッシュ一致を検知した Iteration 3 の時点で即座にサーキットブレーカーを開き、BLOCKED + ESCALATION.md を出力して停止する" },
            { key: "C", text: "衝突している片方のテストファイルを自動リネームして無視させる" }
          ],
          correct: "B",
          explanation: "ステートレス反復で過去と同一の失敗状態に戻った場合、同じ入力からは同じ往復が続く可能性が極めて高いため、残回数を待たずに即時遮断して人間へエスカレーションします。"
        },
        {
          id: "ch6_qc2",
          question: "夜間バッチ実装中に SPEC.md の AC-2 と既存セキュリティ ADR-0005 の記述が真っ向から矛盾していることをエージェントが発見した。正しい振る舞いは？",
          options: [
            { key: "A", text: "新しい方の SPEC.md が常に正しいと推測して ADR を勝手に書き換えてコミットする" },
            { key: "B", text: "両方を折衷した独自仕様を考案して実装を進め、誰にも報告せず DONE にする" },
            { key: "C", text: "推測実装を一切行わず、矛盾箇所と選択肢A/B・影響範囲を state/ESCALATION.md に書き出し、タスクを BLOCKED にして安全停止（exit 2）する" }
          ],
          correct: "C",
          explanation: "仕様・セキュリティ境界の矛盾をAIがサイレントに決め打ちするのが最大の本番事故原因です。『Stop, Don't Guess』の原則で選択肢を整理して人間に判断を委ねます。"
        }
      ]
    }
  ],

  antiPatternMatrix: [
    {
      pillar: "1. 目的設計",
      bad: "チャットで「〇〇機能を追加して」と1行だけ伝えて即実装させる",
      symptom: "周辺コードの勝手なリファクタリング・API破壊（スコープクリープ）",
      good: "SPEC.md に Non-Goals と保護受入テスト（Red-First）を固定してから実装を起動する"
    },
    {
      pillar: "1. 目的設計",
      bad: "実装途中の仕様変更を、稼働中の実装チャット欄へ口頭で指示して上書きする",
      symptom: "正本 SPEC.md と乖離し、履歴遮断の独立 Verifier が無限差し戻し＆後続セッションが旧仕様へ先祖返り",
      good: "稼働セッションを止め、正本 SPEC.md と保護受入テストを先に更新（Spec-First 改訂）して新セッションを起動する"
    },
    {
      pillar: "1. 目的設計",
      bad: "実装エージェントにテストやLinter設定ファイルの編集権限も渡す",
      symptom: "通らないテストへの .skip 付与・テスト削除・@ts-ignore による偽装合格（報酬ハッキング）",
      good: "3層ゲート verify.sh で保護パス監視・Untracked含む抑制コメント拒否・テスト件数非減少を強制する"
    },
    {
      pillar: "2. コンテキスト",
      bad: "AGENTS.md に毎日の進捗ログや古い構成図を追記し続け数百行にする",
      symptom: "指示の希釈（Instruction Dilution）と消滅パス探索（積極的コンテキスト汚染）・レイヤー浸食が多発",
      good: "AGENTS(静的120行)・ARCHITECTURE(DoD連動更新)/ADR・HANDOFFの三層分離＋境界Linter(depcruise)化する"
    },
    {
      pillar: "2. コンテキスト",
      bad: "HANDOFF.md に「〇〇まで完了」と成功事項だけを書く（または生ログ全文を貼る）",
      symptom: "次セッションのAIが、前セッションで失敗済みの罠アプローチを再び2時間試す",
      good: "生ログを捨て、最小再現コマンドと Dead Ends（失敗した案と破綻理由）を蒸留して再試行を封じる"
    },
    {
      pillar: "2/3. 並列協業",
      bad: "同一ディレクトリで複数ターミナルを開き、型未定・同一ポート/DBのまま並列実行する",
      symptom: "git add -A による他者編集の巻き込みコミット、独自型乱立、テストDBの TRUNCATE 競合",
      good: "T1(直列)で契約先行確定後、Git Worktree＋ポート/テストDB名前空間分離＋check-scope.sh で並列化する"
    },
    {
      pillar: "2/3. 並列協業",
      bad: "並列稼働中に共有DTO型の属性不足に気づき、直接編集や as any で局所回避する",
      symptom: "他 Worktree との型前提崩壊・マージ衝突、または最終結合タスクでの実行時バグ",
      good: "BLOCKED で型変更案を出力して停止し、親ブランチの直列改訂小タスク（T1b）後に各 Worktree へ同期する"
    },
    {
      pillar: "3. タスク分解",
      bad: "1セッション内で30ファイル調査・設計・実装・デバッグを連続実行する",
      symptom: "探索ノイズでコンテキストが汚染され、後半で仕様制約を忘れたバグが多発",
      good: "調査・計画(Read-Only)で TASKS.md を出力してセッションを破棄し、クリーンな新セッションで実装する"
    },
    {
      pillar: "4. 自律ループ",
      bad: "同一セッションにセルフレビューさせる／実装対象自身をモックするテストを放置する",
      symptom: "確証バイアスと「同語反復（トートロジー）モック」により、3層 verify.sh を合法突破して本番障害",
      good: "git add -N 適用後の完全 diff を履歴遮断の独立 Verifier に監査させ、ストア境界は実体統合テストを課す"
    },
    {
      pillar: "4. ガードレール",
      bad: "テストが通るまで while true で無制限リトライさせ、曖昧箇所もAI任せにする",
      symptom: "A→B→A のピンポン無限ループでの課金爆発、および未定義ビジネス仕様のサイレント捏造",
      good: "SHA-256状態ハッシュによるピンポン即時遮断・回数/行数上限を設け、矛盾時は選択肢付き ESCALATION.md を出す"
    },
    {
      pillar: "4. ガードレール",
      bad: "夜間DAG実行で BLOCKED になった未検証差分を仮マージして下流結合タスクを強行する",
      symptom: "壊れたコードが統合ブランチを汚染して二次破壊を起こし、失敗原因の診断証跡も失われる",
      good: "独立完了した他 Worktree は保全しつつ、BLOCKED Worktree は未コミット証跡ごと隔離凍結し DependsOn 下流を抑止する"
    }
  ]
};
