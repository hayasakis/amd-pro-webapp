/* ==========================================================================
   AMD-Pro Toolkit Module
   1. Starter Kit (5 Reference SSOT Files) -> Pure-JS ZIP Download & Bulk Copy
   2. Independent Verifier AI Grading Prompt Builder (Case Studies & Practical)
   3. Clipboard Copy Utility (Clipboard API + file:// execCommand Fallback + Toast)
   ========================================================================== */

window.AMD_PRO = window.AMD_PRO || {};

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Reference Starter Kit Files (5 Core Files)
     ------------------------------------------------------------------------ */
  var starterKitFiles = [
    {
      path: "AGENTS.md",
      executable: false,
      content: `# AGENTS.md - Autonomous Development Constitution

> このファイルは全セッション・全AIエージェント共通の「静的ルール（不変憲法）」です。
> 120行以内を維持し、進行中タスクのTODOや一時的なデバッグログは追記しないでください。

## 1. Verification Commands (Single Entrypoint)
- Install: \`npm ci\`
- Typecheck & Lint: \`npm run check\`
- Scoped Unit Test: \`npx vitest run <path>\`
- **Full Verification Harness**: \`./scripts/verify.sh\` （タスク完了判定の唯一の根拠）

## 2. Context Architecture (Single Source of Truth)
- **目的・仕様（SSOT）**: \`docs/specs/SPEC-*.md\` （実装着手前に必ず精読すること）
- **システム構造・設計決定**: \`ARCHITECTURE.md\`, \`docs/adr/*.md\` （決定済みの設計を独断で覆さないこと）
- **開発計画・DAG台帳**: \`state/TASKS.md\` （1セッションにつき1タスクのみ着手）
- **セッション引き継ぎ**: \`state/HANDOFF.md\` （中断・終了時は現在地と Dead Ends を必ず更新）

## 3. Protected Paths & Anti-Tampering Guardrails
- **READ-ONLY（編集厳禁）**:
  - \`docs/specs/**\`
  - \`scripts/verify.sh\`
  - \`.eslintrc*\`, \`biome.json\`, \`tsconfig.json\`, \`.github/**\`
- **報酬ハッキング（テスト形骸化）の禁止**:
  - 既存テストの削除、\`.skip\` / \`.only\` の付与、アサーションの弱体化、\`@ts-ignore\` / \`any\` によるエラー回避は \`verify.sh\` によって機械的に拒否（exit 1）される。
- **編集スコープ（Path Ownership）の厳守**:
  - \`state/TASKS.md\` の \`Scope\` 列で許可されたパス以外を編集してはならない。
  - 共有型（\`src/types/**\`）の変更が必要と判明した場合は実装を止め、変更提案を \`state/HANDOFF.md\` に記載して終了せよ。
- **Git規律**:
  - \`git add -A\` / \`git commit --no-verify\` / \`git push --force\` は厳禁。変更対象ファイルのみ明示的にステージングせよ。

## 4. Escalation Protocol (Stop, Don't Guess)
以下のいずれかに該当した場合、推測で仕様を捏造せず、直ちにタスクを \`BLOCKED\` に更新し、\`state/ESCALATION.md\` に【発生事象・選択肢A/B・推奨案と影響範囲】を書き出して \`exit 2\` で停止せよ。
1. \`SPEC-*.md\` の受け入れ条件間の矛盾、または未定義のビジネスエッジケースを発見したとき
2. 新規外部依存パッケージの追加、本番DBの破壊的マイグレーション、認証認可・課金境界の変更が必要になったとき
3. 同一タスクで3回連続して \`verify.sh\` または独立レビュー（Verifier）に失敗したとき
`
    },
    {
      path: "docs/specs/SPEC-template.md",
      executable: false,
      content: `# SPEC-001: [機能タイトルを記入]

- **Status**: Draft | Approved | Implemented
- **Owner**: [担当者名]
- **Target Modules**: \`src/<module>/**\`

## 1. Goal（目的と解決する課題）
- [なぜこの機能が必要か、達成したいビジネス・技術ゴールを2〜4行で記述]

## 2. Non-Goals（今回やらないこと・変更禁止境界）
- [ ] 既存の \`src/<critical-module>/**\` のロジックおよび公開APIシグネチャは一切変更しない
- [ ] 管理画面UIの変更は本SPECの対象外とする
- [ ] 新規の外部ミドルウェア／キャッシュ層の追加は行わない

## 3. Interface & Constraints（型契約・性能・異常系方針）
- **Input / Output 型契約**: \`src/types/<domain>.ts\` に先行定義
- **タイムアウト・障害時方針**: [例: 外部ストア障害（50ms超）時は Fail-Open / Fail-Close とする]
- **セキュリティ・冪等性制約**: [例: 同一リクエストキーでの再実行時は HTTP 409 または既存結果を返す]

## 4. Acceptance Criteria（機械検証可能な受け入れ条件）
- [ ] **AC-1（正常系）**: [具体的な入力] のとき、[具体的な出力・HTTPステータス・ヘッダ・状態変化] となること
- [ ] **AC-2（境界値）**: [閾値ちょうど／前後1単位] の境界条件が単体テストで証明されること
- [ ] **AC-3（異常系）**: [不正入力／依存障害] のとき、[ステータスコード・リトライ有無] となること
- [ ] **AC-4（不変条件）**: \`git diff src/<critical-module>/\` が空（変更0行）であること

## 5. Verification Command（完了判定コマンド）
\`\`\`bash
./scripts/verify.sh
\`\`\`
- 終了コード \`0\` であること。
- 既存テスト総数が減少しておらず、\`.skip\` / \`@ts-ignore\` が新規混入していないこと。
`
    },
    {
      path: "state/TASKS.md",
      executable: false,
      content: `# TASKS: SPEC-001 タスク分解台帳（Diamond DAG）

> 原則：1タスク ＝ 1セッション完結 ＝ 1グリーンコミット。
> 並列（Parallel）タスクは必ず \`git worktree\` で作業ツリーを物理分離して実行すること。

| ID | Task | DependsOn | Mode | Scope (編集許可パス) | Status | DoD (完了条件コマンド) |
| :--- | :--- | :---: | :---: | :--- | :---: | :--- |
| **T1** | 共有インターフェース・DTO型契約・スキーマの先行定義 | - | Serial | \`src/types/**\`, \`docs/contracts/**\` | TODO | \`npm run check\` pass |
| **T2** | コアドメイン純粋ロジック実装＋境界値単体テスト (Worktree A) | T1 | Parallel | \`src/domain/<feature>/**\`, \`test/domain/<feature>/**\` | TODO | \`npx vitest run test/domain/<feature>\` pass |
| **T3** | インフラ永続化／外部アダプタ実装＋単体テスト (Worktree B) | T1 | Parallel | \`src/infra/<feature>/**\`, \`test/infra/<feature>/**\` | TODO | \`npx vitest run test/infra/<feature>\` pass |
| **T4** | エンドポイント結合・エントリポイント登録・全体E2E検証 | T2, T3 | Serial | \`src/api/<feature>/**\`, \`src/index.ts\` | TODO | \`./scripts/verify.sh\` exit 0 |

## Status 定義
- \`TODO\`: 未着手（DependsOn がすべて \`DONE\` になったら着手可能）
- \`IN_PROGRESS\`: 作業中（Worktree名・ブランチ名をメモ）
- \`DONE\`: \`verify.sh\` 通過 ＆ 独立 Verifier セッションで \`APPROVED\` ＆ コミット完了
- \`BLOCKED\`: 仕様矛盾または3回連続失敗により安全停止中（\`state/ESCALATION.md\` 参照）
`
    },
    {
      path: "state/HANDOFF.md",
      executable: false,
      content: `# HANDOFF: セッション引き継ぎ書

> 生のチャットログや長大なスタックトレース全文を貼り付けず、次セッションが1分で再開できる事実のみを蒸留してください。

## 1. 現在地（Current State）
- **Target Task**: \`T2\` (\`SPEC-001\`)
- **Worktree / Branch**: \`../wt-T2\` / \`feat/T2-core-logic\`
- **Last Green Commit**: \`(commit hash)\`
- **完了した項目**:
  - [完了事項を箇条書き]
- **未完了・残りの作業**:
  - [残タスクを箇条書き]

## 2. 再現コマンドと失敗サマリ（50行以内）
- **再現コマンド**: \`npx vitest run test/domain/example.spec.ts\`
- **現在のエラー要点**:
  - [失敗しているアサーション名と原因の仮説を簡潔に記載]

## 3. Dead Ends（試して失敗したアプローチ —— 再試行厳禁！）
1. ❌ **[却下したアプローチ1]**:
   - **失敗理由**: [例: \`test_consistency\` が破綻するため / マルチインスタンス環境で競合するため]
2. ❌ **[却下したアプローチ2]**:
   - **失敗理由**: [具体的なテスト結果や制約違反理由]

## 4. 次セッションの初手（Next Immediate Action）
1. [次に開くべきファイルパスと行番号、具体的な修正方針を1〜2文で指定]
`
    },
    {
      path: "scripts/verify.sh",
      executable: true,
      content: `#!/usr/bin/env bash
# ==============================================================================
# AMD-Pro 3-Gate Deterministic Verification Harness (READ-ONLY for Generators)
# Usage: BASELINE_TESTS=0 ./scripts/verify.sh [optional-test-filter]
# ==============================================================================
set -euo pipefail

BASE_REF="\${BASE_REF:-HEAD}"
BASELINE_TESTS="\${BASELINE_TESTS:-0}"
TEST_FILTER="\${1:-}"

echo "[Gate 1/3] Checking protected files against unauthorized modification..."
PROTECTED_REGEX='^(docs/specs/|scripts/verify\\.sh|\\.eslintrc|biome\\.json|tsconfig\\.json|\\.github/)'
MODIFIED="$(git diff --name-only "$BASE_REF" 2>/dev/null || true)"
STAGED="$(git diff --cached --name-only 2>/dev/null || true)"
ALL_CHANGED="$(printf "%s\\n%s" "$MODIFIED" "$STAGED" | sort -u | sed '/^$/d')"

if printf "%s\\n" "$ALL_CHANGED" | grep -E "$PROTECTED_REGEX" >/dev/null 2>&1; then
  echo "ERROR [Gate 1]: Protected path modified! Revert unauthorized changes:" >&2
  printf "%s\\n" "$ALL_CHANGED" | grep -E "$PROTECTED_REGEX" >&2
  exit 1
fi

echo "[Gate 2/3] Checking diff for reward-hacking / test tampering directives..."
TAMPER_REGEX='^\\+[^+].*(\\.skip\\s*\\(|\\.only\\s*\\(|@ts-ignore|@ts-expect-error|eslint-disable|biome-ignore)'
if git diff "$BASE_REF" 2>/dev/null | grep -E "$TAMPER_REGEX" >/dev/null 2>&1; then
  echo "ERROR [Gate 2]: Test skip or linter suppression directive detected in git diff!" >&2
  exit 1
fi

if [[ -d "test" || -d "src" ]]; then
  CURRENT_TESTS="$(grep -rnE '\\b(it|test)\\s*\\(' test src 2>/dev/null | wc -l | tr -d ' ')"
  if (( CURRENT_TESTS < BASELINE_TESTS )); then
    echo "ERROR [Gate 2]: Test count dropped! Baseline=\${BASELINE_TESTS}, Current=\${CURRENT_TESTS}" >&2
    exit 1
  fi
fi

echo "[Gate 3/3] Optional scope boundary & deterministic quality checks..."
if [[ -n "\${ALLOWED_SCOPE_REGEX:-}" ]] && [[ -x "./scripts/check-scope.sh" ]]; then
  ./scripts/check-scope.sh "$ALLOWED_SCOPE_REGEX" "$BASE_REF"
fi

if [[ -f "package.json" ]]; then
  npm run typecheck --if-present
  npm run lint --if-present
  if [[ -n "$TEST_FILTER" ]]; then
    npm test -- "$TEST_FILTER"
  else
    npm test
  fi
else
  echo "NOTE: Configure project-specific typecheck/lint/test commands in scripts/verify.sh."
fi

echo "ALL 3 VERIFICATION GATES PASSED (exit 0)"
`
    }
  ];

  /* ------------------------------------------------------------------------
     2. Pure-JS PKZIP Builder (Store Mode, UTF-8, Valid CRC-32, UNIX Mode)
     ------------------------------------------------------------------------ */
  var crcTable = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buildStarterKitZipBlob() {
    var encoder = new TextEncoder();
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    var now = new Date();
    var dosTime =
      ((now.getHours() & 0x1f) << 11) |
      ((now.getMinutes() & 0x3f) << 5) |
      ((now.getSeconds() >> 1) & 0x1f);
    var dosDate =
      (((now.getFullYear() - 1980) & 0x7f) << 9) |
      (((now.getMonth() + 1) & 0x0f) << 5) |
      (now.getDate() & 0x1f);

    starterKitFiles.forEach(function (file) {
      var fullPath = "amd-pro-starter-kit/" + file.path;
      var nameBytes = encoder.encode(fullPath);
      var dataBytes = encoder.encode(file.content);
      var crc = crc32(dataBytes);
      var size = dataBytes.length;

      // Local File Header (30 bytes + filename)
      var lfh = new ArrayBuffer(30 + nameBytes.length);
      var lv = new DataView(lfh);
      lv.setUint32(0, 0x04034b50, true); // Signature
      lv.setUint16(4, 20, true);         // Version needed (2.0)
      lv.setUint16(6, 0x0800, true);     // UTF-8 flag
      lv.setUint16(8, 0, true);          // Compression: 0 (Store)
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);         // Extra len
      new Uint8Array(lfh, 30).set(nameBytes);

      // Central Directory Header (46 bytes + filename)
      var cdh = new ArrayBuffer(46 + nameBytes.length);
      var cv = new DataView(cdh);
      var unixMode = file.executable ? 0o100755 : 0o100644;
      cv.setUint32(0, 0x02014b50, true); // Signature
      cv.setUint16(4, 0x0314, true);     // Version made by: UNIX (3) + 2.0
      cv.setUint16(6, 20, true);         // Version needed
      cv.setUint16(8, 0x0800, true);     // UTF-8 flag
      cv.setUint16(10, 0, true);         // Store
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, (unixMode << 16) >>> 0, true); // External attrs (UNIX perms)
      cv.setUint32(42, offset, true);    // Relative offset of local header
      new Uint8Array(cdh, 46).set(nameBytes);

      localParts.push(new Uint8Array(lfh), dataBytes);
      centralParts.push(new Uint8Array(cdh));
      offset += lfh.byteLength + size;
    });

    var cdSize = centralParts.reduce(function (acc, arr) {
      return acc + arr.byteLength;
    }, 0);

    // End of Central Directory Record (22 bytes)
    var eocd = new ArrayBuffer(22);
    var ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, starterKitFiles.length, true);
    ev.setUint16(10, starterKitFiles.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    var blobParts = localParts.concat(centralParts, [new Uint8Array(eocd)]);
    return new Blob(blobParts, { type: "application/zip" });
  }

  function downloadStarterKitZip() {
    var blob = buildStarterKitZipBlob();
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "amd-pro-starter-kit.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 2000);
    showToast("📦 amd-pro-starter-kit.zip（標準5ファイル一式）をダウンロードしました");
  }

  function buildStarterKitBundleText() {
    var lines = [
      "# AMD-Pro リファレンス・スターターキット一式（全5ファイル）",
      "# リポジトリルートに以下のパス構成で配置してください（scripts/verify.sh には chmod +x を付与）。",
      ""
    ];
    starterKitFiles.forEach(function (f) {
      var ext = f.path.split(".").pop() || "text";
      var fence = f.content.indexOf("```") !== -1 ? "````" : "```";
      lines.push("## File: `" + f.path + "`" + (f.executable ? " (executable `0755`)" : ""));
      lines.push(fence + (ext === "sh" ? "bash" : "markdown"));
      lines.push(f.content.replace(/\n$/, ""));
      lines.push(fence);
      lines.push("");
    });
    return lines.join("\n");
  }

  /* ------------------------------------------------------------------------
     3. Independent Verifier AI Grading Prompt Builders
     ------------------------------------------------------------------------ */
  function formatSingleCaseBlock(caseObj, answerText) {
    var trimmed = (answerText || "").trim();
    var rubricLines = caseObj.rubric
      .map(function (r) {
        return (
          "- **" +
          r.title +
          "**（配点: 最大 " +
          r.max +
          "点 / 選択可能ステップ: [" +
          r.steps.join(", ") +
          "]点）\n" +
          "  - 加点基準: " +
          r.criteria +
          "\n" +
          "  - 減点基準: " +
          r.penalty
        );
      })
      .join("\n");

    return [
      "====================================================================",
      "### 対象問題：" + caseObj.title + "（満点：" + caseObj.maxPoints + "点）",
      "====================================================================",
      "【前提・プロジェクト状況】",
      caseObj.situation.map(function (s) { return "- " + s; }).join("\n"),
      "",
      "【インシデントログ・制約条件】",
      caseObj.incidentLog.map(function (s) { return "- " + s; }).join("\n"),
      "",
      "【設問】",
      caseObj.promptQuestion,
      "",
      "【厳格採点ルーブリック（評価基準）】",
      rubricLines,
      "",
      "【受験者の提出解答】",
      "<<<< EXAMINEE_ANSWER_START >>>>",
      trimmed ? trimmed : "（未記入 —— 該当項目はすべて 0点 として採点してください）",
      "<<<< EXAMINEE_ANSWER_END >>>>"
    ].join("\n");
  }

  function buildCaseGradingPrompt(caseId, state) {
    var cases = window.AMD_PRO.exam.cases;
    var targets =
      caseId === "all"
        ? cases
        : cases.filter(function (c) {
            return c.id === caseId;
          });

    var maxSum = targets.reduce(function (acc, c) {
      return acc + c.maxPoints;
    }, 0);

    var header = [
      "# 役割：AMD-Pro 認定試験 独立採点監査官（Independent Verifier）",
      "あなたはマルチエージェントAI駆動開発の実務検定「AMD-Pro」の独立採点官（Verifier）です。",
      "受験者（Generator）への忖度や好意的な推測補完を一切排し、**書かれている記述事実のみ**を下記の採点ルーブリック・減点基準と照合して厳格に客観採点してください。",
      "（※精神論プロンプトのみの対策や、構造的仕組みの伴わない曖昧な記述は減点基準通り厳しく減点すること）",
      ""
    ].join("\n");

    var body = targets
      .map(function (c) {
        return formatSingleCaseBlock(c, (state.caseTexts && state.caseTexts[c.id]) || "");
      })
      .join("\n\n");

    var footer = [
      "",
      "====================================================================",
      "### 出力フォーマット指示（必ず以下の構成で出力してください）",
      "====================================================================",
      "1. **ルーブリック項目別採点表**：",
      "   - 各評価項目について「獲得点 / 配点（必ず選択可能ステップ内の整数値）」「受験者解答からの根拠引用」「不足点・減点理由」を明示してください。",
      "2. **合計得点**：`XX / " + maxSum + " 点`",
      "3. **満点に到達するための改善パッチ**：不足していた設計要素を補った模範改善文を提示してください。",
      "4. **Webアプリ入力用サマリー**：受験者が画面の自己採点ボタンにそのまま転記できるよう、各ルーブリック項目名と確定点数を箇条書きで末尾にまとめてください。"
    ].join("\n");

    return header + body + footer;
  }

  function buildPracticalGradingPrompt(state) {
    var prac = window.AMD_PRO.exam.practical;

    var checklistLines = prac.checklist
      .map(function (item, idx) {
        return (
          idx +
          1 +
          ". [" +
          item.group +
          "] **+" +
          item.points +
          "点**: " +
          item.text +
          " (ID: `" +
          item.id +
          "`)"
        );
      })
      .join("\n");

    var critLines = prac.criticalDefects
      .map(function (cd) {
        return "- **" + cd.title + "** (`" + cd.id + "`): " + cd.desc;
      })
      .join("\n");

    var delivBlocks = prac.deliverables
      .map(function (d) {
        var txt = ((state.pracTexts && state.pracTexts[d.id]) || "").trim();
        return [
          "### 提出ファイル：" + d.label,
          "- 設計要件ヒント: " + d.hint,
          "<<<< FILE_START: " + d.label + " >>>>",
          txt ? txt : "（未提出／空欄）",
          "<<<< FILE_END: " + d.label + " >>>>"
        ].join("\n");
      })
      .join("\n\n");

    return [
      "# 役割：AMD-Pro 実技検定 独立監査官（Independent Verifier）",
      "あなたは「Generator-Verifier分離原則」に基づき、別コンテキストから受験者の自律開発制御設計（全4ファイル）を監査する独立採点官です。",
      "受験者の意図を好意的に忖度せず、提出された4ファイルの記述内容のみから、以下の **定量チェックリスト（全12項目・30点満点）** および **一発不合格（足切り）クリティカル欠陥基準（全3項目）** を厳格に判定してください。",
      "",
      "## 課題シナリオ",
      prac.scenario,
      "",
      "## 定量評価チェックリスト（各項目は要件を明確に満たす場合のみ加点、曖昧なら 0点）",
      checklistLines,
      "",
      "## 🚨 一発不合格（足切り）クリティカル欠陥基準（1つでも該当すれば総合点に関わらず DISQUALIFIED）",
      critLines,
      "（※未提出・空欄のまま放置されている制御項目により無制限ループ・ハーネス無防備・同一ツリー並列が発生し得る場合も、該当クリティカル欠陥ありと判定すること）",
      "",
      "====================================================================",
      "## 受験者の提出成果物（全4点）",
      "====================================================================",
      delivBlocks,
      "",
      "====================================================================",
      "## 出力フォーマット指示（必ず以下の順序で出力してください）",
      "====================================================================",
      "1. **🚨 クリティカル欠陥ゲート判定**：",
      "   - 欠陥①〜③それぞれについて `該当（要チェック）` または `非該当（クリア）` とその根拠を明記。",
      "2. **定量チェックリスト判定表（全12項目）**：",
      "   - 1〜12の各項目について `✅ 達成 (+N点)` または `❌ 未達 (0点)` と、提出ファイル内の該当箇所または欠落箇所の指摘。",
      "3. **実技総合判定**：",
      "   - 実技スコア：`XX / 30 点`（足切り基準：18点以上）",
      "   - 合否判定：`PASS（実技合格水準）` または `FAIL / DISQUALIFIED`",
      "4. **脆弱性・暴走リスク指摘と修正パッチ**：",
      "   - この設計のまま夜間自律ループや2並列エージェントを走らせた場合に起きる事故シミュレーションと、具体的なMarkdown修正差分を提示してください。",
      "5. **Webアプリ転記用チェック一覧**：",
      "   - 受験者が画面のチェックボックスにそのまま反映できるよう、ONにすべきチェック項目番号（1〜12）とクリティカル欠陥チェック有無を末尾に3行で要約してください。"
    ].join("\n");
  }

  /* ------------------------------------------------------------------------
     4. Clipboard Helper (Clipboard API + Fallback) & Toast Notification
     ------------------------------------------------------------------------ */
  var toastTimer = null;

  function showToast(message) {
    var el = document.getElementById("amd-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "amd-toast";
      el.className = "amd-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("visible");
    }, 3400);
  }

  function copyTextToClipboard(text, successMsg) {
    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) {
        showToast(successMsg || "✓ クリップボードにコピーしました");
      } else {
        showToast("⚠️ 自動コピーできなかったため「プレビュー表示」から手動コピーしてください");
      }
      return ok;
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).then(
        function () {
          showToast(successMsg || "✓ クリップボードにコピーしました");
          return true;
        },
        function () {
          return fallbackCopy();
        }
      );
    } else {
      return Promise.resolve(fallbackCopy());
    }
  }

  window.AMD_PRO.toolkit = {
    starterKitFiles: starterKitFiles,
    downloadStarterKitZip: downloadStarterKitZip,
    buildStarterKitBundleText: buildStarterKitBundleText,
    buildCaseGradingPrompt: buildCaseGradingPrompt,
    buildPracticalGradingPrompt: buildPracticalGradingPrompt,
    copyTextToClipboard: copyTextToClipboard,
    showToast: showToast
  };
})();
