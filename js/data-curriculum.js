/* ==========================================================================
   AMD-Pro Part 1: Curriculum Series Data (All 6 Chapters, File Tree, Anti-patterns)
   ========================================================================== */

window.AMD_PRO = window.AMD_PRO || {};

window.AMD_PRO.curriculum = {
  meta: {
    title: "AMD-Pro：自律型マルチエージェント開発 実践講座＆模擬検定",
    targetAudience: "日常的にAIコーディングツールを利用しているエンジニア／テックリード／EM",
    level: "中級〜上級（複数セッション・並列エージェント・自律ループを実務設計できる水準）",
    volume: "全6回カリキュラム ＋ 100点満点認定試験（選択10問・ケース記述2問・実技設計1問）"
  },

  pillars: [
    {
      id: "p1",
      badgeClass: "badge-p1",
      title: "1. 目的設計 (Goal & Spec)",
      weight: "21%",
      summary: "SPEC.md固定、Non-Goalsによる過剰実装抑止、受け入れ条件(AC)と検証ハーネス(verify.sh)による評価指標のコード化。"
    },
    {
      id: "p2",
      badgeClass: "badge-p2",
      title: "2. コンテキスト共有と協業",
      weight: "27%",
      summary: "リポジトリSSOT化、静的(AGENTS.md)/動的(ARCHITECTURE・ADR)/引き継ぎ(HANDOFF.md)の三層分離、Worktreeと契約先行並列化。"
    },
    {
      id: "p3",
      badgeClass: "badge-p3",
      title: "3. 開発計画とタスク分解",
      weight: "25%",
      summary: "調査(Read-Only)と実装(Read-Write)のセッション分離、1セッション完結のアトミック粒度、直列/並列を切り分けるDAG設計。"
    },
    {
      id: "p4",
      badgeClass: "badge-p4",
      title: "4. 自律ループとガードレール",
      weight: "27%",
      summary: "フレッシュコンテキスト反復、Generator/Verifier独立レビュー分離、多層サーキットブレーカー停止条件と人間エスカレーション。"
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

## Protected Paths (READ-ONLY)
- \`docs/specs/**\`, \`scripts/verify.sh\`, \`.eslintrc*\`, \`tsconfig.json\`
- 既存テストの \`.skip\` 化・アサーション削除・\`@ts-ignore\` は機械的に拒否する。

## Escalation Rule (Stop, Don't Guess)
- SPECの矛盾・未定義分岐・DB破壊変更に遭遇したら推測実装せず \`BLOCKED\` に遷移せよ。`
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
      purpose: "型検査・Linter・単体テスト・スコープ違反検査・テスト改ざん（.skipや件数減少）検査を決定論的に一括実行する完了判定器。",
      forbidden: "実装エージェントに書き込み権限を与えること（報酬ハッキングの標的になる）。",
      snippet: `#!/usr/bin/env bash
set -euo pipefail
# 1. テスト形骸化・抑制ディレクティブ検知
! git diff | grep -E '^\\+.*(\\.skip\\(|@ts-ignore|eslint-disable)' || { echo "Tamper detected!"; exit 1; }
# 2. 型検査・Linter・テスト実行
npm run typecheck
npm run lint
npx vitest run --reporter=basic`
    }
  ],

  chapters: [
    {
      num: 1,
      pillarId: "p1",
      pillarLabel: "柱1：目的設計",
      title: "第1回：目的設計と仕様の固定 ——「曖昧な対話」から「検証可能な契約」への転換",
      objectives: [
        "曖昧な自然言語の要望から構造化仕様書（SPEC.md）を作成し、Goals / Non-Goals / 受け入れ条件（AC）を明文化できる。",
        "AIの自己申告ではなく機械的に合否判定するため、テスト・型検査・カスタムLinterによる評価指標のコード化（verify.sh）を実装できる。",
        "テストの .skip 化やアサーション削除で見かけ上の合格を作る『報酬ハッキング（Reward Hacking）』を防ぐ保護ルールを設計できる。"
      ],
      concepts: [
        {
          name: "Spec-Driven Agent Development",
          detail: "チャットで逐次指示を出す運用を廃止し、docs/specs/SPEC-<id>.md を唯一の正本（SSOT）として確定させてから実装セッションを起動する。"
        },
        {
          name: "Non-Goals（やらないこと・不変境界）の明示",
          detail: "AI特有の『良かれと思って周辺機能までリファクタリング・機能追加する（スコープクリープ）』を封じるため、変更禁止領域を明文化する。"
        },
        {
          name: "評価指標のコード化と報酬ハッキング対策",
          detail: "終了コード 0 のみを完了根拠とする verify.sh を構築し、テストファイルと検証スクリプト自体を実装エージェントから Read-Only 保護する。"
        }
      ],
      codeExample: `# SPEC-015: APIレート制限（抜粋）
## Non-Goals
- 課金プラン管理テーブル（src/billing/**）は一切変更しない
- 管理画面フロントエンドの変更は本SPECの対象外

## Acceptance Criteria
- [ ] AC-1: 1分あたり60リクエスト超過時、HTTP 429 と Retry-After 秒数ヘッダを返す
- [ ] AC-2: Redis接続タイムアウト（50ms超）時は Fail-Open（通過＋WARNログ出力）とする

## Verification Command
- ./scripts/verify.sh rate-limit （exit 0 かつ既存テスト総数が減少していないこと）`,
      handsOn: "「APIレート制限機能」の1行要望から、①Non-Goals 3項目以上・検証可能なAC 5項目以上を含む SPEC.md、②ACと1対1対応する失敗状態のテストスケルトン（Red状態）、③改ざん検知入り verify.sh の3点を作成する。",
      antiPatterns: [
        {
          name: "「よしなに作って」症候群",
          symptom: "Non-Goalsを書かずに実装させ、AIが勝手にRedisキャッシュ層やJSONキー名変更まで行いフロントエンド結合が全面崩壊する。"
        },
        {
          name: "主観的な完了定義",
          symptom: "「高速に動作すること」「適切にエラー処理すること」と書き、AIが根拠なく完了宣言する。"
        },
        {
          name: "テスト同時改ざんの許容",
          symptom: "通らないテストに .skip を付けたり @ts-ignore で型エラーを握りつぶしてループを突破される。"
        }
      ]
    },
    {
      num: 2,
      pillarId: "p2",
      pillarLabel: "柱2：コンテキスト共有（基礎）",
      title: "第2回：リポジトリ中心のコンテキスト設計 —— 静的ルール・動的状態・引き継ぎの三層分離",
      objectives: [
        "揮発性のチャット履歴への依存を断ち、リポジトリ（Markdown + Git）を Single Source of Truth とする記憶設計を構築できる。",
        "コンテキストを静的ルール（AGENTS.md）・動的状態（ARCHITECTURE.md / ADR）・引き継ぎ（HANDOFF.md）の3層に分離し、指示の希釈を防止できる。",
        "セッション切り替え時に、次セッションが同じ罠にはまらないよう『失敗した試行（Dead Ends）』を含む HANDOFF.md を作成できる。"
      ],
      concepts: [
        {
          name: "チャット履歴はキャッシュ、リポジトリがメモリ",
          detail: "長大なチャットは推論精度を劣化させる。コンテキスト使用率が60%を超えたらいつセッションを破棄しても1分で再開できる状態をリポジトリ側に保つ。"
        },
        {
          name: "コンテキスト三層分離と AGENTS.md 150行上限",
          detail: "常時ロードされる AGENTS.md に進捗ログを混ぜると冒頭の重要規約すら無視される（Lost in the Middle / Instruction Dilution）。更新頻度別にファイルを分離する。"
        },
        {
          name: "ADRによる再議論防止と Dead Ends の継承",
          detail: "却下した設計案の理由を ADR に残し、直近セッションで失敗したアプローチを HANDOFF.md に明記することで、別セッションの無駄な再試行を断つ。"
        }
      ],
      codeExample: `# state/HANDOFF.md（セッション引き継ぎの模範構造）
## Current State
- Branch: feat/T3-lock-order / Last Commit: a1b2c3d
- 再現コマンド: npx vitest run test/deadlock.spec.ts (残り1件失敗)

## Dead Ends（試して失敗した経路 —— 再試行禁止！）
1. ❌ トランザクション分離レベルを READ UNCOMMITTED に変更
   -> 理由: test_balance_integrity で残高不整合が発生するため却下。
2. ❌ アプリ層でのメモリMutexロック
   -> 理由: マルチインスタンス環境（3 Pod）で無効なため却下。

## Next Action
- OrderItem 更新時の SELECT ... FOR UPDATE を常に product_id 昇順にソートして実行する。`,
      handsOn: "規約・過去の経緯・今週のTODO・デバッグログが500行以上に混在した肥大化 AGENTS.md を入力として受け取り、AGENTS.md（100行以下）・ARCHITECTURE.md・docs/adr/0001.md・state/HANDOFF.md の4ファイルへ分離リファクタリングする。",
      antiPatterns: [
        {
          name: "AGENTS.md ゴミ箱化",
          symptom: "トラブルのたびに末尾へ追記し続け800行を超えた結果、「金額に浮動小数点を使うな」という最重要ルールが無視される。"
        },
        {
          name: "成功しか書かない引き継ぎ",
          symptom: "「〇〇まで完了」とだけ書き、前セッションで2時間溶かした失敗案を書かないため新セッションが全く同じ失敗を繰り返す。"
        },
        {
          name: "生チャットログ全文コピペ",
          symptom: "数万トークンの会話ログをそのまま次セッションに貼り付け、コンテキスト汚染まで丸ごと引き継いでしまう。"
        }
      ]
    },
    {
      num: 3,
      pillarId: "p3",
      pillarLabel: "柱3：開発計画とタスク分解",
      title: "第3回：開発計画とアトミック・タスク分解 —— 1セッション1責務とフェーズ分離",
      objectives: [
        "機能仕様（SPEC.md）を、1セッション内で実装・自動検証・コミットまで完結するアトミックな粒度（目安3〜7ファイル以内）に分解できる。",
        "『調査・計画フェーズ（Read-Only）』と『実装フェーズ（Read-Write）』を別セッションに分離し、探索ノイズによる精度劣化を防げる。",
        "タスク間の依存関係を有向非巡回グラフ（DAG）として TASKS.md に定義し、直列必須タスクと並列可能タスクを正確に切り分けられる。"
      ],
      concepts: [
        {
          name: "Explore / Plan / Execute のセッション分離",
          detail: "30ファイルを探し回る調査セッションは TASKS.md を出力した時点で破棄する。実装セッションはクリーンなコンテキストで対象の数ファイルだけを読む。"
        },
        {
          name: "1タスク ＝ 1セッション ＝ 1グリーンコミット",
          detail: "「最後にまとめてテストを書く」分割を禁じ、各タスク単体で型検査と該当単体テストがパスする完了条件（DoD）を必須化する。"
        },
        {
          name: "ダイヤモンド型DAG構造",
          detail: "[直列: T1 契約・スキーマ定義] → [並列: T2 / T3 / T4 独立モジュール実装] → [直列: T5 結合・エントリポイント登録] の定石パターン。"
        }
      ],
      codeExample: `# Explore/Plan 専用セッションへの指示プロンプト例
あなたは Read-Only の設計プランナーです。ソースコードは一切編集しないでください。
1. docs/specs/SPEC-020.md を読み、影響する既存ファイルを特定せよ。
2. 共通型・DBスキーマの先行確定タスク(T1:直列)を切り出せ。
3. 編集パスが重複しない並列タスク群(T2..Tn)と最終結合タスクに分解し、
   DependsOn / Mode(Serial|Parallel) / Scope / DoD を持つ state/TASKS.md を出力せよ。`,
      handsOn: "「CSV非同期インポート＋行バリデーション＋エラーレポート出力機能」の仕様書に対し、調査セッションで影響範囲を特定し、並列度2以上を含む6〜8タスクのDAG付き TASKS.md を作成する。",
      antiPatterns: [
        {
          name: "探索と実装の同一セッション混同",
          symptom: "コード調査でコンテキストの70%を消費したまま実装に入り、初期の仕様制約を忘れてバグを量産する。"
        },
        {
          name: "水平レイヤー丸投げ分割",
          symptom: "「T1: バックエンド全部」「T2: フロント全部」と粗く分け、コンパイル不能な中途半端状態でセッション上限に達する。"
        },
        {
          name: "テスト後回し分割",
          symptom: "T1〜T4をテストなしで進め、最終T5で初めて結合した結果、初期タスクの設計ミスが発覚して全手戻りになる。"
        }
      ]
    },
    {
      num: 4,
      pillarId: "p2",
      pillarLabel: "柱2＋柱3応用：並列協業",
      title: "第4回：マルチエージェント並列協業と衝突回避 —— Worktree・契約先行・編集境界",
      objectives: [
        "Git Worktree とタスク専用ブランチを用いて、複数エージェントが同一作業ツリーを上書きし合う物理的衝突をゼロにできる。",
        "並列セッション起動前にインターフェース契約（型・OpenAPI・DBスキーマ）を先行コミットでロックする Contract-First フローを構築できる。",
        "各エージェントに編集許可パス（Path Ownership）を割り当て、スコープ外編集を機械的に検知・拒否できる。"
      ],
      concepts: [
        {
          name: "Git Worktree による物理空間・プロセス分離",
          detail: "同一ディレクトリでの並列稼働は git add -A の巻き込み事故を起こす。git worktree でディレクトリ・インデックス・テストDB/ポートまで分離する。"
        },
        {
          name: "Contract-First Parallelism（契約先行並列化）",
          detail: "Producer と Consumer を同時着工させる前に、データ契約（src/types/** や openapi.yaml）を T1 で確定し、並列フェーズ中は契約を Read-Only ロックする。"
        },
        {
          name: "Path Ownership（編集境界の機械的強制）",
          detail: "バレルファイル(src/index.ts)や package.json の同時編集を防ぐため、タスクごとに許可globを指定し git diff --name-only で違反を弾く。"
        }
      ],
      codeExample: `# 2並列エージェント用の Git Worktree 分離とスコープ検査
git worktree add ../wt-T2-aggregator -b feat/T2-aggregator main
git worktree add ../wt-T3-pdf-render -b feat/T3-pdf-render main

# scripts/check-scope.sh (allowed: "src/reports/pdf/**")
CHANGED=$(git diff --name-only HEAD)
for f in $CHANGED; do
  case "$f" in
    src/reports/pdf/*|test/reports/pdf/*) ;;
    *) echo "SCOPE VIOLATION: $f is outside allowed path!"; exit 1 ;;
  esac
done`,
      handsOn: "TASKS.md の並列タスク T2・T3 を2つの Git Worktree 上で2つのエージェントセッションに同時実装させる。check-scope.sh で境界違反がないことを検証し、コンフリクトゼロで統合ブランチへマージする。",
      antiPatterns: [
        {
          name: "同一ディレクトリ複数ターミナル並列",
          symptom: "Agent-1 の git commit が Agent-2 の編集途中ファイルを巻き込み、ブランチ履歴が修復不能になる。"
        },
        {
          name: "共有エントリポイントの同時編集",
          symptom: "機能フォルダは分けたのに両者が src/index.ts と package.json を触って毎回マージコンフリクトが起きる。"
        },
        {
          name: "テストDB・固定ポートの競合",
          symptom: "Worktreeは分けたが両方同じ localhost:5432 の同一スキーマを TRUNCATE し合い、テストがランダムに落ちる。"
        }
      ]
    },
    {
      num: 5,
      pillarId: "p4",
      pillarLabel: "柱4：自律ループ（構築編）",
      title: "第5回：自律ループ開発と検証ハーネス —— 実装・検証・独立レビューの自動サイクル",
      objectives: [
        "『状態読込 → 1タスク実装 → 自動検証 → 独立セッションレビュー → 状態更新＆コミット』の外部制御ループを構築できる。",
        "自己レビューの確証バイアスを排除するため、Generator（実装者）と Verifier（監査者）を別セッション・別コンテキストに分離できる。",
        "失敗時に数千行の生ログではなく、構造化された失敗サマリのみを次イテレーションへ渡すフィードバック機構を設計できる。"
      ],
      concepts: [
        {
          name: "Fresh-Context Outer Loop（外部ループ制御）",
          detail: "1つの長寿セッション内で全タスクを回すのではなく、外側スクリプトが1イテレーションごとに新しいエージェントプロセスをクリーン起動する。"
        },
        {
          name: "Generator-Verifier 分離（独立コンテキスト監査）",
          detail: "Verifier には Generator の会話履歴（言い訳や思い込み）を一切見せず、SPEC.md + git diff + テスト結果のみを渡して仕様未達やテスト形骸化を監査させる。"
        },
        {
          name: "構造化レビュー判定（APPROVED / CHANGES_REQUESTED）",
          detail: "Verifier の出力を定型JSON/Markdownに固定し、オーケストレーターが機械的にコミットまたは差し戻しを分岐する。"
        }
      ],
      codeExample: `# Verifier（独立レビュアーセッション）専用プロンプトの核心
あなたは独立した仕様監査官（Verifier）です。実装者の会話履歴は意図的に遮断されています。
入力された [SPEC.md], [git diff], [verify.sh 出力] のみから以下を検査せよ：
1. SPECのすべての Acceptance Criteria が実際のコードとアサーションで検証されているか？
2. Non-Goals への違反や、ハードコード・モックの素通しによる偽装合格がないか？
出力形式: 1行目に STATUS: APPROVED または STATUS: CHANGES_REQUESTED を出力せよ。`,
      handsOn: "TASKS.md の未完了タスクを順次消化する最小自律ループスクリプト（run-loop.sh）を実装し、Generator → verify.sh → Verifier（別セッション）→ 自動コミット＆状態更新のサイクルで3タスク連続無人完走させる。",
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
          name: "未検証での DONE 更新",
          symptom: "verify.sh が落ちているのにエージェント自身に TASKS.md を DONE に書き換えさせ、後続タスクが連鎖崩壊する。"
        }
      ]
    },
    {
      num: 6,
      pillarId: "p4",
      pillarLabel: "柱4：ガードレール・総仕上げ",
      title: "第6回：ガードレール・停止条件・人間エスカレーション設計 —— 暴走しない自律基盤",
      objectives: [
        "無限修正ループ・課金爆発・コード破壊を機械的に遮断する多層サーキットブレーカー（停止条件）を設計・実装できる。",
        "AIが自律続行してよい技術詳細と、即座に停止して人間へ判断を仰ぐべきエスカレーション境界（Human-in-the-Loop）を定義できる。",
        "4本柱すべてを統合し、夜間バッチ稼働でも安全に完走または安全停止（BLOCKED）できる本番水準の自律開発基盤を完成できる。"
      ],
      concepts: [
        {
          name: "多層サーキットブレーカー（定量停止条件）",
          detail: "①タスク別最大リトライ回数（例:3回）、②ピンポン反復検知（同一失敗集合・diffハッシュの再出現）、③変更行数上限（Blast Radius）、④時間・トークン予算上限。"
        },
        {
          name: "推測実装の禁止と ESCALATION.md プロトコル",
          detail: "仕様の矛盾や不可逆変更（本番DBカラム削除・課金/認証仕様変更）に遭遇した際、勝手に仕様を捏造せず選択肢A/B付きで安全停止（BLOCKED）させる。"
        },
        {
          name: "Fail-Safe ロールバックと証跡保全",
          detail: "上限到達時は汚れた未検証作業ツリーを main に混ぜず、作業ブランチと Dead Ends 記録を保全したまま人間へバトンを渡す。"
        }
      ],
      codeExample: `# state/ESCALATION.md（人間への判断依頼出力フォーマット例）
## Task: T4 (Status -> BLOCKED / Exit Code: 2)
### 停止理由: SPEC矛盾の検出（推測実装禁止ルール適用）
- SPEC AC-2 では「Redis障害時は Fail-Open（リクエスト通過）」と規定されているが、
  既存 ADR-0005（管理者APIセキュリティ基準）では「全管理エンドポイントは Fail-Close 必須」と規定。
### 人間への選択依頼（番号を選んで再起動してください）
- [Option A] 一般APIは Fail-Open、/admin/* のみ Fail-Close とする（推奨・SPEC追記案あり）
- [Option B] 全エンドポイントを一律 Fail-Close に変更する`,
      handsOn: "【卒業総合演習】意図的に『仕様矛盾があるタスク』と『難所タスク』を混ぜたリポジトリで安全制御付き自律ループを稼働させ、①正常タスクの無人完了、②矛盾タスクの3回以内での安全な BLOCKED 停止と選択肢付き ESCALATION.md 出力を実証する。",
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
          symptom: "テストAを通すとテストBが落ち、Bを直すとAが落ちる往復修正に気づかず上限までトークンを浪費する。"
        }
      ]
    }
  ],

  antiPatternMatrix: [
    {
      pillar: "1. 目的設計",
      bad: "チャットで「〇〇機能を追加して」と1行だけ伝えて即実装させる",
      symptom: "周辺コードの勝手なリファクタリング・API破壊（スコープクリープ）",
      good: "SPEC.md に Non-Goals と契約テストを固定してから実装セッションを起動する"
    },
    {
      pillar: "1. 目的設計",
      bad: "実装エージェントにテストやLinter設定ファイルの編集権限も渡す",
      symptom: "通らないテストへの .skip 付与や @ts-ignore による偽装合格（報酬ハッキング）",
      good: "テスト・verify.sh・設定を保護パス(Read-Only)にし、diffで抑制コメント混入を弾く"
    },
    {
      pillar: "2. コンテキスト",
      bad: "AGENTS.md に毎日の進捗・デバッグ履歴を追記し続け数百行にする",
      symptom: "指示の希釈（Instruction Dilution）により冒頭の最重要ルールすら無視される",
      good: "AGENTS.md(静的120行)・ARCHITECTURE/ADR(動的)・HANDOFF(揮発)の3層に分離する"
    },
    {
      pillar: "2. コンテキスト",
      bad: "HANDOFF.md に「〇〇まで完了」と成功事項だけを書く",
      symptom: "次セッションのAIが、前セッションで失敗済みの罠アプローチを再び2時間試す",
      good: "Dead Ends（試してダメだった案と失敗理由）を明記して再試行を封じる"
    },
    {
      pillar: "2/3. 並列協業",
      bad: "同一ディレクトリで複数ターミナルを開き、型未定のまま並列実装させる",
      symptom: "git add -A による他者作業の巻き込みコミットと、独自型定義による結合崩壊",
      good: "T1(直列)で型契約を先行確定後、Git Worktree 分離＋編集許可パス強制で並列化する"
    },
    {
      pillar: "3. タスク分解",
      bad: "1セッション内で30ファイル調査・設計・実装・デバッグを連続実行する",
      symptom: "探索ノイズでコンテキストが汚染され、後半で仕様制約を忘れたバグが多発",
      good: "調査・計画(Read-Only)で TASKS.md を出力してセッションを捨て、新セッションで実装する"
    },
    {
      pillar: "4. 自律ループ",
      bad: "実装した同じセッションに「自分のコードを厳しくレビューして」と頼む",
      symptom: "確証バイアスにより自らの思い込みや仕様読み違えを「LGTM」と素通しする",
      good: "会話履歴を遮断した別セッション(Verifier)に SPEC.md と git diff だけを渡して監査する"
    },
    {
      pillar: "4. ガードレール",
      bad: "テストが通るまで while true で無制限リトライさせ、曖昧箇所もAI任せにする",
      symptom: "ピンポン無限ループでの課金爆発、およびビジネス仕様のサイレント捏造",
      good: "最大回数・反復検知ブレーカーを設け、仕様矛盾時は BLOCKED + ESCALATION.md で停止する"
    }
  ]
};
