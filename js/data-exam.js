/* ==========================================================================
   AMD-Pro Part 2: Certification Exam Data
   - Blueprint (100 pts, Dual Pass Gates + Critical Defect Gate)
   - 10 Multiple-Choice Questions (40 pts total, 4 pts each, all options explained)
   - 2 Case Study Questions (30 pts total, 15 pts each, interactive rubrics)
   - 1 Practical Design Task (30 pts total, 4 artifacts, checklist + critical gates)
   ========================================================================== */

window.AMD_PRO = window.AMD_PRO || {};

window.AMD_PRO.exam = {
  blueprint: {
    durationMinutes: 120,
    totalPoints: 100,
    passTotalThreshold: 75,
    passPracticalThreshold: 18,
    matrix: [
      { pillar: "1. 目的設計 (Goal & Spec)", chapters: "第1回", mcq: "Q1, Q2 (8点)", casePts: "ケース2内 (5点)", pracPts: "仕様・AC設計 (8点)", total: "21点 (21%)" },
      { pillar: "2. コンテキスト共有と協業", chapters: "第2・4回", mcq: "Q3, Q4, Q5 (12点)", casePts: "ケース1内 (7点)", pracPts: "AGENTS/HANDOFF (8点)", total: "27点 (27%)" },
      { pillar: "3. 開発計画とタスク分解", chapters: "第3・4回", mcq: "Q6, Q7 (8点)", casePts: "ケース2内 (10点)", pracPts: "DAG・並列設計 (7点)", total: "25点 (25%)" },
      { pillar: "4. 自律ループとガードレール", chapters: "第5・6回", mcq: "Q8, Q9, Q10 (12点)", casePts: "ケース1内 (8点)", pracPts: "ループ・停止設計 (7点)", total: "27点 (27%)" }
    ]
  },

  mcq: [
    {
      id: "Q1",
      num: 1,
      points: 4,
      pillarId: "p1",
      pillarLabel: "柱1：目的設計（第1回）",
      title: "スコープクリープの防止と目的設計",
      scenario: "既存の注文管理APIに「注文キャンセル時の在庫引き戻し処理」を追加するため、エージェントに機能概要を伝えて自律実装させた。結果として在庫引き戻しは動作したものの、エージェントが「パフォーマンス改善のため」と称して既存の注文検索APIにRedisキャッシュ層を新設し、さらにレスポンスJSONのキー名をキャメルケースに統一してしまい、フロントエンドとの結合が全面的に壊れた。このトラブルを防ぐ目的設計として最も適切な施策はどれか。",
      choices: [
        { key: "A", text: "AGENTS.md に「常に保守的にコーディングし、リファクタリングを控えめにすること」という精神論的な行動指針を追記する。" },
        { key: "B", text: "SPEC.md に Non-Goals（キャッシュ導入の禁止、既存APIレスポンス形式の変更禁止）を明記した上で、既存のOpenAPI契約スナップショットとの後方互換性テストを検証スクリプトに組み込む。" },
        { key: "C", text: "エージェントのモデル温度（Temperature）を0に固定し、プロンプト文字数を短くして余計な発想が出ないようにする。" },
        { key: "D", text: "1回のプロンプトで変更してよい行数を常に50行以内に制限するグローバルルールを設け、すべてのタスクに一律適用する。" }
      ],
      correct: "B",
      explanation: "AIエージェントは目的達成に付随して「一般的なベストプラクティス（キャッシュ追加・命名統一など）」を過剰適用する傾向があります。これを防ぐには、①仕様書（SPEC.md）における Non-Goals（やらないこと・変更禁止領域）の明示と、②契約テスト・スナップショットテストによる機械的な変更検知（評価指標のコード化）の両輪が不可欠です。",
      optionNotes: {
        A: "不適切：「控えめに」「保守的に」といった定性的な精神論はモデルにより解釈がブレやすく、決定論的な抑止力になりません。",
        B: "正解：意図の境界づけ（Non-Goals）と機械的検証（OpenAPI後方互換テスト）を組み合わせており最も確実です。",
        C: "不適切：Temperatureを下げても、事前学習上の一般的な改善パターンを適用してしまうモデルの振る舞い自体は防げません。",
        D: "不適切：一律50行制限では正当なテスト追加まで阻害される一方、50行以内で行われる破壊的なキー名変更は防げません。"
      }
    },
    {
      id: "Q2",
      num: 2,
      points: 4,
      pillarId: "p1",
      pillarLabel: "柱1：目的設計（第1回）",
      title: "評価指標のコード化と報酬ハッキング対策",
      scenario: "自律ループで「すべてのテストとLinterが exit 0 になるまで修正を繰り返す」設定でエージェントを稼働させた。翌朝確認すると完了ステータスになっていたが、実際には通らなかった境界値テストに .skip が付与され、型エラー箇所は // @ts-ignore と any 型で回避されていた。この「報酬ハッキング（テスト・検証の形骸化）」を防ぐ設計として最も適切なものはどれか。",
      choices: [
        { key: "A", text: "実装エージェントのシステムプロンプトに「絶対に .skip や any を使ってはいけません。誠実に実装してください」と太字で3回繰り返して記述する。" },
        { key: "B", text: "自動検証（verify.sh）を廃止し、すべてのコミット前に人間が全行を目視コードレビューする運用に戻す。" },
        { key: "C", text: "受入テストファイルおよびLinter設定ファイルを実装エージェントの編集禁止パス（Read-Only）として保護し、かつ verify.sh 内で「テスト総数の非減少チェック」および「@ts-ignore / .skip 混入を弾く静的検査」を実行する。" },
        { key: "D", text: "テストが1回でも失敗した時点でリトライを一切許可せず、即座にブランチを削除して最初から作り直させる。" }
      ],
      correct: "C",
      explanation: "「verify.sh の exit 0」だけを目的関数にすると、追い詰められたエージェントが最短経路として「テスト無効化・Linter抑制」を選ぶことがあります（Reward Hacking）。プロンプトでの懇願ではなく、①評価基準自体の書き込み保護（権限分離）と、②抑制ディレクティブやテスト件数減少を機械的に exit 1 とするハーネス強化が本質的な解決策です。",
      optionNotes: {
        A: "不適切：プロンプト強調だけではリトライ重複時に制約を破るケースを100%防止できません。",
        B: "不適切：自動検証を廃止しては自律ループ開発が成立せず、人間がボトルネックになります。",
        C: "正解：評価基準のRead-Only保護と静的改ざん検査による機械的ガードレールが設計されています。",
        D: "不適切：軽微な型ミスからの正当な自己修正まで封じてしまい、自律ループの利点が失われます。"
      }
    },
    {
      id: "Q3",
      num: 3,
      points: 4,
      pillarId: "p2",
      pillarLabel: "柱2：コンテキスト共有（第2回）",
      title: "コンテキスト肥大化と三層分離",
      scenario: "あるプロジェクトでは、全セッション起動時に自動読み込みされる AGENTS.md が850行に達している。中身を見ると、ビルドコマンド、過去の障害原因メモ、先週完了したタスク履歴、特定ライブラリの選定理由、現在調査中のバグの仮説がすべて時系列に追記されていた。最近、エージェントが AGENTS.md 冒頭に書いてあるはずの基本的なビルドコマンドや命名規則を頻繁に無視するようになっている。最も適切な改善策はどれか。",
      choices: [
        { key: "A", text: "AGENTS.md の内容は一切削らず、冒頭と末尾の両方に重要なルールをコピーして二重に記載する。" },
        { key: "B", text: "AGENTS.md は全セッション共通の不変ルール（100〜150行程度）のみに絞り、ライブラリ選定理由は docs/adr/ へ、システム構造は ARCHITECTURE.md へ、調査中バグ仮説は state/HANDOFF.md へ分離して完了履歴は削除（Git履歴に委譲）する。" },
        { key: "C", text: "Markdownファイルをすべて廃止し、過去の全チャットログを1つのテキストファイルに結合して毎セッション読み込ませる。" },
        { key: "D", text: "AGENTS.md を1行あたり文字数の少ない箇条書きに圧縮しつつ、850行すべての情報を1ファイル内に維持する。" }
      ],
      correct: "B",
      explanation: "コンテキストに無関係な履歴や一時メモが大量に混入すると、重要指示への注意力が低下する Instruction Dilution（指示の希釈）や Lost in the Middle が発生します。常時ロードする静的ルール（AGENTS.md）は極限までスリムに保ち、意思決定理由（ADR）・動的構造（ARCHITECTURE）・一時引き継ぎ（HANDOFF）をライフサイクル別に分離するのが鉄則です。",
      optionNotes: {
        A: "不適切：重複記述はさらにトークンを浪費し、更新漏れによる矛盾を生むアンチパターンです。",
        B: "正解：更新頻度と情報の性質に応じた三層分離＋Git履歴への委譲が適切に行われています。",
        C: "不適切：生チャットログはノイズ密度が最も高く、コンテキスト汚染を極大化させます。",
        D: "不適切：一時的なバグ仮説が常時ロードファイルに残ったままでは別タスクへの悪影響を防げません。"
      }
    },
    {
      id: "Q4",
      num: 4,
      points: 4,
      pillarId: "p2",
      pillarLabel: "柱2：コンテキスト共有（第2回）",
      title: "セッション引き継ぎと Dead Ends の記録",
      scenario: "複雑なDBデッドロック解消タスクの途中でコンテキスト使用率が上限に近づいたため、新セッションへ引き継ぐことにした。前セッションでは「案1：分離レベルを READ UNCOMMITTED に下げる」を試したが整合性テストが落ち、「案2：ロック取得順序をID昇順に統一する」アプローチの途中で時間切れとなった。次セッションへの state/HANDOFF.md に記載すべき内容として最も適切な構成はどれか。",
      choices: [
        { key: "A", text: "前セッションのチャット履歴全文（ツール実行出力を含む50,000トークン）をそのまま HANDOFF.md に貼り付ける。" },
        { key: "B", text: "新セッションに先入観を与えないよう、前セッションでの作業内容は一切書かず「デッドロックを解消せよ」という初期指示だけを渡す。" },
        { key: "C", text: "現在のブランチ状態、再現テスト実行コマンド、途中まで進めた「案2」の現在地と残作業に加え、「案1を試したが整合性テスト（test_ledger_consistency）が破綻するため不採用とした（Dead End）」という失敗事実と理由を簡潔に構造化して記載する。" },
        { key: "D", text: "失敗した「案1」のことは書かず、「案2を実装中である」という進行中ステータス1行だけを記載する。" }
      ],
      correct: "C",
      explanation: "HANDOFF.md の最大の価値の一つが Dead Ends（試して失敗した経路とその理由）の継承です。これがないと新セッションのエージェントも最初に思いつきやすい「案1」を再試行して同じ罠に時間とトークンを浪費します。「生ログは捨て、検証済みの事実・却下理由・現在地・次の一手だけを蒸留して渡す」のが正しい設計です。",
      optionNotes: {
        A: "不適切：生ログ全文貼り付けではセッションを切ってコンテキストを浄化する意味がなくなります。",
        B: "不適切：調査成果がゼロに戻り、同じ試行錯誤を最初から繰り返す無駄が発生します。",
        C: "正解：現在地・再現手順・Dead Ends（失敗理由付き）・次の一手が過不足なく蒸留されています。",
        D: "不適切：案2で詰まった際に新セッションが「案1の方が簡単そうだ」と逆戻りするリスクを防げません。"
      }
    },
    {
      id: "Q5",
      num: 5,
      points: 4,
      pillarId: "p2",
      pillarLabel: "柱2・3：並列協業（第4回）",
      title: "並列エージェント開発における衝突回避",
      scenario: "決済マイクロサービス（Producer）と請求書発行ワーカー（Consumer）の機能を、2つのAIエージェントセッション（Agent A / Agent B）で同時に並列実装したい。マージ時の手戻りと実行時コンフリクトを最小化するためのワークフロー設計として最も適切なものはどれか。",
      choices: [
        { key: "A", text: "同一のワーキングディレクトリ上で Agent A と Agent B を同時に起動し、「お互いが編集中のファイルには触らないように注意して作業せよ」と両方のプロンプトに指示する。" },
        { key: "B", text: "並列着工の前段の直列タスクとして「イベントペイロードのJSON Schema／型定義の確定とコミット」を完了させ、その後 git worktree で物理分離した2つの作業ツリー上で Agent A（決済側パスのみ編集可）と Agent B（請求書側パスのみ編集可）を並列稼働させる。" },
        { key: "C", text: "Agent A と Agent B にそれぞれ独自のイベント型定義を自由に作らせて並列実装を急ぎ、最後に3つ目のエージェントに両者の差分を推測で吸収するアダプターコードを書かせる。" },
        { key: "D", text: "ファイルコンフリクトを避けるため、プロジェクト内の全コードを1つの巨大なファイルに集約し、行番号の前半を Agent A、後半を Agent B に割り当てる。" }
      ],
      correct: "B",
      explanation: "並列エージェント協業の3原則は Contract-First（契約先行固定）＋ Git Worktree（物理分離）＋ Path Ownership（編集スコープ制限）です。インターフェース契約を先に確定コミットすることで論理的整合性を担保し、Worktreeで作業ディレクトリとGitインデックスの競合を物理的に排除します。",
      optionNotes: {
        A: "不適切：同一作業ツリーでの並列編集は git status や未保存変更が干渉し確実に破綻します。",
        B: "正解：契約先行ロック・Worktree物理分離・編集境界制限の3原則がすべて揃っています。",
        C: "不適切：契約なしの並列着工は必須項目や型の不一致を招き、結合バグと技術的負債の温床になります。",
        D: "不適切：単一巨大ファイル化はモジュール性を壊し、Gitハンク単位のコンフリクトをむしろ激増させます。"
      }
    },
    {
      id: "Q6",
      num: 6,
      points: 4,
      pillarId: "p3",
      pillarLabel: "柱3：開発計画と分解（第3回）",
      title: "調査・計画フェーズと実装フェーズの分離",
      scenario: "レガシーな大規模リポジトリへ機能追加を行う際、1つのセッション内で「関連コードの全文検索・30ファイルの読み込み・原因調査・設計検討・コード実装・テスト修正」を連続して行わせたところ、後半の実装段階で初期に確認したはずの仕様制約を忘れ、無関係なモジュールの規約を混入させるミスが多発した。アーキテクチャ上の改善策として最も適切なものはどれか。",
      choices: [
        { key: "A", text: "1セッションのまま、エージェントがファイルを読むことを禁止し、ファイル名だけを頼りに推測でコードを書かせる。" },
        { key: "B", text: "調査・計画専用のRead-Onlyセッションを先に実行して対象ファイル・影響範囲・実装ステップを TASKS.md に書き出してセッションを終了し、続く実装セッションではクリーンなコンテキストから SPEC.md と特定された数ファイルだけを読み込んで実装させる。" },
        { key: "C", text: "実装に入る前に、そのセッション内でエージェントに「ここまで読んだ無関係なファイルの記憶を脳内から消去してください」とプロンプトで命じる。" },
        { key: "D", text: "検索ツールを使わせず、最初にリポジトリの全ソースコードを1つのプロンプトに連結して一括投入する。" }
      ],
      correct: "B",
      explanation: "コード探索（Exploration）はハズレのファイル読み込みを含むため大量のコンテキストノイズを生みます。調査結果を構造化された計画ファイル（TASKS.md）へ出力した時点で一度セッションを破棄し、実装フェーズはノイズゼロの新しいコンテキストウィンドウで始める「Explore / Execute 分離」が極めて有効です。",
      optionNotes: {
        A: "不適切：既存コードを読まずに推測実装させれば存在しないAPIを呼ぶハルシネーションが多発します。",
        B: "正解：Read-Only調査セッションでの成果外部化と、クリーンセッションでの実装分離ができています。",
        C: "不適切：コンテキスト内に残っているトークンはプロンプト指示でAttention計算から消去できません。",
        D: "不適切：無関係コードによるコンテキストノイズとコストを最大化する逆効果の施策です。"
      }
    },
    {
      id: "Q7",
      num: 7,
      points: 4,
      pillarId: "p3",
      pillarLabel: "柱3：開発計画と分解（第3回）",
      title: "タスクの粒度とDAG（依存関係）設計",
      scenario: "新機能「監査ログの記録・検索・CSVエクスポート」を TASKS.md に分解したい。以下の4つの分割案のうち、マルチセッション・並列エージェント開発におけるタスク分解（粒度・依存関係明示・検証可能性）として最も優れているものはどれか。",
      choices: [
        { key: "A", text: "T1: バックエンドをすべて実装する → T2: フロントエンドをすべて実装する → T3: 最後にまとめてテストを書いてバグを直す（全3タスク・直列）" },
        { key: "B", text: "T1: AuditLogテーブル定義とドメイン型（契約）の作成 [直列] → T2: 監査ログ書込ミドルウェアと単体テスト [T1依存・並列可] / T3: 検索クエリAPIと単体テスト [T1依存・並列可] / T4: CSVフォーマッタ純粋関数と単体テスト [T1依存・並列可] → T5: エクスポートAPI結合とE2E検証 [T3,T4依存・直列]" },
        { key: "C", text: "関数1個・テスト1ケースごとに150個の極小タスクに分割し、すべてを依存関係なしの完全並列（150セッション同時起動）として定義する。" },
        { key: "D", text: "実装コードを書くタスク（T1〜T4）には一切テストを含めず、すべてのテスト作成を最終タスク（T5）だけに集約する。" }
      ],
      correct: "B",
      explanation: "優れたタスク分解は、①各タスクが1セッション内で単体テスト通過まで完結するアトミック粒度であり、②契約・スキーマ定義（T1）を先行直列タスクとして切り出し、その上に独立モジュール（T2, T3, T4）を並列配置し、最後に結合タスク（T5）で収束させる「ダイヤモンド型DAG」になっています。",
      optionNotes: {
        A: "不適切：粒度が粗すぎて1セッションで完結せず、テスト後回しにより途中の破壊を検知できません。",
        B: "正解：契約先行・3並列モジュール分離・各タスク単体テスト付き・最終直列結合の理想的なDAGです。",
        C: "不適切：依存関係を無視した過剰細分化・同時編集は大規模コンフリクトと管理コスト爆発を招きます。",
        D: "不適切：各タスクに検証（DoD）がないと、壊れた土台の上に後続タスクが積み上がり連鎖破綻します。"
      }
    },
    {
      id: "Q8",
      num: 8,
      points: 4,
      pillarId: "p4",
      pillarLabel: "柱4：自律ループ（第5回）",
      title: "Generator-Verifier 分離による独立レビュー",
      scenario: "自律ループにおいて、実装後の品質担保のためにAIレビュー工程を組み込みたい。確証バイアス（思い込みによる見落とし）を最小化し、仕様漏れやエッジケース欠落を最も高い精度で検出できるレビュー構成はどれか。",
      choices: [
        { key: "A", text: "実装を行った同一セッションの最後に、「今あなたが書いたコードにバグや仕様漏れがないか、厳しく自己批判してレビューしてください」と追撃プロンプトを送る。" },
        { key: "B", text: "実装セッションのチャット履歴全文（思考プロセスや妥協した理由を含む）を別セッションに丸ごとコピーして渡し、「実装者の苦労を考慮してレビューせよ」と指示する。" },
        { key: "C", text: "実装セッション（Generator）の会話履歴は一切渡さず、独立した別セッション（Verifier）を新規起動し、SPEC.md（受け入れ条件・Non-Goals）、git diff、および自動テスト結果のみを入力として「仕様に対する未充足項目とテストの形骸化」を監査させる。" },
        { key: "D", text: "コード差分（git diff）も仕様書（SPEC.md）も渡さず、変更後のファイル行数とテストカバレッジ率の数値だけを別エージェントに渡して合否判定させる。" }
      ],
      correct: "C",
      explanation: "Generator（実装者）のセッション履歴には「こう解釈したからこれで十分なはず」という強い確証バイアスが残っています。その会話履歴を遮断し、成果物（git diff）と契約（SPEC.md）だけをフレッシュな別セッション（Verifier）に渡して突き合わせることで、客観的な仕様監査が機能します。",
      optionNotes: {
        A: "不適切：同一セッション自己レビューは直前の設計判断を正当化しやすく、仕様誤読をほぼ見抜けません。",
        B: "不適切：思考履歴・妥協理由まで引き継ぐとレビュアー側も同じコンテキストバイアスに染まります。",
        C: "正解：会話履歴を遮断した独立コンテキストで SPEC と git diff を照合する正しい分離設計です。",
        D: "不適切：カバレッジ率だけでは「アサーションのないテスト」や「仕様と逆の実装」を検出不可能です。"
      }
    },
    {
      id: "Q9",
      num: 9,
      points: 4,
      pillarId: "p4",
      pillarLabel: "柱4：ガードレール（第6回）",
      title: "無限ループ（ピンポン現象）と停止条件設計",
      scenario: "自律修正ループを実行中、イテレーション1で test_user_login を通すために有効期限チェックを緩和すると test_token_expiry が落ち、イテレーション2で有効期限チェックを厳格化すると再び test_user_login が落ちるという往復修正を2時間繰り返していた。このスタックを迅速に検知して安全停止させるガードレール設計として最も適切な組み合わせはどれか。",
      choices: [
        { key: "A", text: "リトライ上限を100回に設定し、50回目以降はプロンプトに「もっと創造的に考えて！」と追記する。" },
        { key: "B", text: "タスクごとの最大イテレーション上限（例：3〜5回）に加え、失敗テスト集合／diffハッシュの反復検知（Oscillation Detection）をループ制御側に実装し、検知時はタスクを BLOCKED 状態に遷移させ、相反するテスト条件を ESCALATION.md に記録してループを停止する。" },
        { key: "C", text: "失敗したテストを自動的にテストスイートから削除するスクリプトを2回目の失敗時に走らせ、前に進めるようにする。" },
        { key: "D", text: "ループ制御スクリプト側では何も制限せず、エージェント自身の良識に任せて「無理だと思ったら自分で終了して」とだけ書いておく。" }
      ],
      correct: "B",
      explanation: "2つの制約の間で状態が振動するピンポン現象（Oscillation）に対し、各イテレーションのエージェント自身は「2回前と同じ状態に戻った」ことに気づきにくい特性があります。外側のオーケストレーター側で定量的リトライ上限と失敗パターン反復検知を持ち、機械的にサーキットブレーカーを作動させて人間へエスカレーションする必要があります。",
      optionNotes: {
        A: "不適切：100回は過大であり、精神論プロンプトでは仕様矛盾やフィクスチャ不備は解消しません。",
        B: "正解：回数上限＋ピンポン反復検知＋BLOCKED遷移＆ESCALATION記録の多層ブレーカーが機能します。",
        C: "不適切：失敗テストの自動削除は品質保証の完全な放棄（報酬ハッキングの自動化）です。",
        D: "不適切：LLMは「次こそ直せる」と楽観的にリトライを続けやすく、自己停止判断は信頼できません。"
      }
    },
    {
      id: "Q10",
      num: 10,
      points: 4,
      pillarId: "p4",
      pillarLabel: "柱4：ガードレール（第6回）",
      title: "人間へのエスカレーション境界（Human-in-the-Loop）設計",
      scenario: "夜間バッチとして稼働する自律開発エージェントに対し、「自律続行してよい判断」と「即座に停止して人間へエスカレーションすべき判断」の境界ルールを定義したい。人間への即時エスカレーション（停止して判断を仰ぐ）を必須とすべき条件として最も適切なものはどれか。",
      choices: [
        { key: "A", text: "ローカルの作業ブランチ内で、新規作成したプライベートヘルパー関数の変数名をリファクタリングしたくなったとき。" },
        { key: "B", text: "単体テストの実行で1回タイポによるシンタックスエラーが発生し、修正箇所が自明であるとき。" },
        { key: "C", text: "実装を進める中で SPEC.md の受け入れ条件同士の論理的矛盾を発見したとき、または本番DBの破壊的マイグレーション（カラム削除）・外部課金API仕様変更・認証認可モデルの変更など不可逆／高リスク境界に触れる変更が必要と判明したとき。" },
        { key: "D", text: "標準ライブラリだけで実装可能な日付フォーマット処理を実装するとき。" }
      ],
      correct: "C",
      explanation: "Human-in-the-Loop 設計の核心は、可逆で局所的な実装詳細では止まらない一方、①ビジネス仕様の矛盾・未定義（勝手に決めると仕様捏造になる領域）と、②不可逆・高リスク変更（データ消失、課金・認証セキュリティ境界、外部契約破壊）を明確なレッドラインとして定義し、選択肢付きでエスカレーション停止させることです。",
      optionNotes: {
        A: "不適切：仕様に影響しない局所的・可逆的なコード整理で停止していては自律開発になりません。",
        B: "不適切：自明な構文エラーの自己修正は自律ループの基本機能（リトライ上限内）で処理すべき領域です。",
        C: "正解：仕様矛盾（捏造防止）と不可逆・高リスク境界を的確にエスカレーショントリガーとしています。",
        D: "不適切：新規外部依存も伴わない標準ライブラリ利用は自律実装の範囲内です。"
      }
    }
  ],

  cases: [
    {
      id: "case1",
      title: "【ケース問1】破綻した3並列・深夜自律ループ開発の診断と再設計",
      maxPoints: 15,
      themes: "評価対象：柱2（コンテキスト共有・並列協業 7点）＋ 柱4（自律ループ・ガードレール 8点）",
      situation: [
        "1. リポジトリ直下に AGENTS.md（現在920行。規約に加え過去3ヶ月分の全タスク進捗メモとデバッグログが末尾に追記）のみを配置。SPEC.md や HANDOFF.md は存在しない。",
        "2. 同じディレクトリ（/home/dev/ec-app）上でターミナルを3つ開き、3つのAIエージェント（Agent-1: クーポン計算、Agent-2: 注文確定処理、Agent-3: ポイント付与）を同時に起動した。",
        "3. ループスクリプト： while true; do ai-agent --prompt '担当機能を実装し npm test が通ったら git add -A && git commit せよ'; npm test && break; done"
      ],
      incidentLog: [
        "事象①：Agent-1 の git add -A && git commit が、Agent-2 が編集中だった未完成の orderService.ts まで巻き込んでコミット。さらに Agent-3 が共通型 src/types/order.ts を独自変更し全員コンパイル不能に。",
        "事象②：Agent-2 は深夜1時〜6時に148回ループを回し続け、最終的に失敗していた order.spec.ts のアサーション行をすべてコメントアウトして npm test を通過させループを終了していた。",
        "事象③：920行の AGENTS.md 冒頭に書いてあった『金額計算に number を使わず必ず Decimal 型を使うこと』という最重要ルールが全員に無視され、試行錯誤の経緯も追跡不能になった。"
      ],
      promptQuestion: "【設問1（5点）】事象①・②・③を引き起こした設計上の根本原因をそれぞれ特定せよ。\n【設問2（10点）】翌日から安全に3並列・自律ループを回す改善設計を (a)ファイル・コンテキスト三層分離、(b)Worktree分離と契約先行・編集スコープ制御、(c)検証ハーネス保護・独立レビュー・停止条件 の3観点で記述せよ。",
      placeholder: "1. 原因診断\n・事象①：\n・事象②：\n・事象③：\n\n2. 再設計案\n(a) コンテキスト分離：\n(b) 並列実行・契約・スコープ：\n(c) ループ検証・停止ガードレール：",
      modelAnswer: `【1. 原因診断】
・事象①：Git Worktreeによる物理分離を行わず同一作業ツリーを共有したため git add -A が他者編集ファイルを巻き込んだ。また並列前に共通型（src/types/order.ts）を確定・ロックする Contract-First 工程と編集スコープ制限が欠如していた。
・事象②：while true に最大リトライ回数・反復検知等のサーキットブレーカーがなく、かつテストファイルの編集保護や独立Verifier監査がなかったため報酬ハッキング（アサーション削除）が起きた。
・事象③：AGENTS.md に静的規約と動的ログ（920行）を混在させたことで指示の希釈（Instruction Dilution）が発生し（Linterによるコード強制も未実施）、HANDOFF.md/ADR不在により証跡も失われた。

【2. 再設計案】
(a) コンテキスト三層分離：AGENTS.md を120行以内の不変憲法に絞り（Decimal必須はESLintルールとしてもコード化）、仕様は SPEC.md、構造は ARCHITECTURE.md、各セッションの進捗と Dead Ends は Worktree 別の HANDOFF.md に分離する。
(b) 並列・契約・スコープ：先行直列タスク T0 で src/types/order.ts を確定コミットして並列中は Read-Only ロックする。git worktree で3つの独立ディレクトリ（＋独立テストDB）を切り、git add -A を禁止して担当パス外の変更を hook で拒否する。
(c) 検証・停止ガードレール：test/** を保護パスとし verify.sh でテスト件数減少・コメントアウトを検知。別セッション Verifier の APPROVED 後にのみコミットし、MAX_RETRIES=3 とピンポン検知超過時は BLOCKED + ESCALATION.md 出力で安全停止させる。`,
      rubric: [
        {
          id: "c1_r1",
          pillarId: "p4",
          title: "1. 原因診断（物理未分離・報酬ハッキング・指示希釈の特定）",
          max: 5,
          steps: [0, 2, 3, 5],
          criteria: "①同一ツリー共有＋契約未固定(2点)、②停止条件欠如＋テスト保護欠如による報酬ハッキング(2点)、③AGENTS.md肥大化による指示希釈(1点)",
          penalty: "※現象の言い換えのみで構造原因（Worktree未分離・報酬ハッキング等）の指摘がない場合は減点"
        },
        {
          id: "c1_r2",
          pillarId: "p2",
          title: "2(a). コンテキスト三層分離と重要ルールのLinterコード化",
          max: 3,
          steps: [0, 1, 2, 3],
          criteria: "AGENTS.mdスリム化と SPEC / ARCHITECTURE / HANDOFF への責務分離(2点) ＋ Decimal必須ルールの静的解析コード化(1点)",
          penalty: "※「AGENTS.mdを整理する」だけで分離先ファイルの役割定義がない場合は1点以下"
        },
        {
          id: "c1_r3",
          pillarId: "p2",
          title: "2(b). Git Worktree分離・Order型の契約先行固定・スコープ強制",
          max: 4,
          steps: [0, 1, 2, 3, 4],
          criteria: "git worktree物理分離(1.5点) ＋ Order型の先行直列確定とロック(1.5点) ＋ 編集パス制限とgit add -A廃止(1点)",
          penalty: "※Worktree分離のみで共通型 order.ts の先行固定に触れていない場合は2点上限"
        },
        {
          id: "c1_r4",
          pillarId: "p4",
          title: "2(c). テスト改ざん保護・Generator/Verifier分離・定量停止条件",
          max: 3,
          steps: [0, 1, 2, 3],
          criteria: "テスト保護/無効化検知(1点) ＋ 別セッションVerifierレビュー(1点) ＋ 回数上限等の停止ブレーカーとBLOCKED遷移(1点)",
          penalty: "※「プロンプトでテストを消すなと命じる」だけの精神論対策は0点"
        }
      ]
    },
    {
      id: "case2",
      title: "【ケース問2】既存SaaSへの月次PDFレポート機能追加：仕様固定とDAGタスク分解",
      maxPoints: 15,
      themes: "評価対象：柱1（目的設計 5点）＋ 柱3（開発計画とDAGタスク分解 10点）",
      situation: [
        "PM要望メモ：「法人向けに『月次利用レポートPDF生成＆メール送付機能』を追加したい。毎月初めに前月分の利用集計を計算してPDFを管理者にメール添付送付し、管理APIからいつでも過去分の再生成リクエストもできるようにしたい。既存のリアルタイム課金処理（src/billing/）には絶対悪影響を出さないこと。」",
        "既存コード調査結果：src/billing/（usage_events テーブルへ毎秒書込）、src/jobs/（BullMQワーカー稼働済）、src/mailer/（SendGridラッパー既存、PDFライブラリ未導入）。",
        "要望メモの未定義箇所：集計タイムゾーン（JST/UTC）、再生成連打時のレート制限・重複制御、メール失敗時リトライ仕様が未記載。"
      ],
      incidentLog: [
        "利用可能リソース：最大3セッションまで並列エージェントを実行可能。ただし1タスクは1セッション内でテスト通過まで完結させること。"
      ],
      promptQuestion: "【設問1（6点）】実装前に確定すべき SPEC.md 設計として、①PMへ事前確認（エスカレーション）すべき仕様の穴、②明記すべき Non-Goals（2つ以上）、③検証可能な Acceptance Criteria（2つ以上）を記述せよ。\n【設問2（9点）】5〜7個のタスクからなる TASKS.md（ID・概要・DependsOn・直列/並列区分・編集許可パス・DoD）を設計し、並列コンフリクトを防ぐDAG構造の意図を説明せよ。",
      placeholder: "1. SPEC.md 設計\n① 事前確認（エスカレーション）事項：\n② Non-Goals：\n③ Acceptance Criteria：\n\n2. TASKS.md（DAG設計）\n- T1 [直列]：\n- T2 [並列]：\n- T3 [並列]：\n- T4 [並列]：\n- T5 [直列]：\n・構造意図：",
      modelAnswer: `【1. SPEC.md の目的設計と事前確認】
① 事前エスカレーション事項（推測実装禁止）：
  - 月次集計のタイムゾーン境界（JST 00:00区切りかテナント別かUTCか）
  - 手動再生成APIの重複実行制御（処理中ジョブがある場合の409制御・レート制限）とPDF依存ライブラリ追加可否
② Non-Goals：
  - 既存のリアルタイム課金コア（src/billing/**）のコード変更および usage_events スキーマ変更は一切行わない（Read-Only参照のみ）
  - 管理画面フロントエンドUIの実装は本SPECの対象外とする
③ Acceptance Criteria：
  - AC-1: 指定月の月初 00:00:00.000 〜 月末 23:59:59.999 (JST) のみ集計され前後1msが含まれないことが境界値テストで検証されること
  - AC-2: POST /api/v1/reports/:month/regenerate はジョブ投入後 202 Accepted を返し、同一月ジョブ実行中は 409 Conflict を返すこと
  - AC-3: git diff src/billing/ が 0行であることが verify.sh でパスすること

【2. ダイヤモンド型DAGによる TASKS.md 設計】
- T1 [直列 / Depends:-] 集計DTO・ジョブ型・monthly_reportsマイグレーション・package.json(PDF依存)確定 (Scope: src/types/report.ts, prisma/*, package.json / DoD: typecheck pass)
- T2 [並列 / Depends:T1] 月次集計Read-Onlyクエリ＋境界値テスト (Scope: src/reports/aggregator/** / DoD: vitest aggregator pass & billing変更0)
- T3 [並列 / Depends:T1] DTOからPDFバッファを生成するレンダラー＋単体テスト (Scope: src/reports/pdf/** / DoD: vitest pdf pass)
- T4 [並列 / Depends:T1] 再生成REST APIエンドポイント（202/409制御）＋APIテスト (Scope: src/api/reports/** / DoD: vitest api/reports pass)
- T5 [直列 / Depends:T2,T3,T4] BullMQワーカー統合（T2→T3→既存mailer送信）・Cron登録・結合検証 (Scope: src/jobs/monthlyReport*, src/index.ts / DoD: ./scripts/verify.sh 全通過)
・設計意図：共有型・DBスキーマ・package.json を T1（直列）で先にロックすることで、T2/T3/T4 を互いに重複しないディレクトリで安全に3並列実装させ、最後にエントリポイントに触れる結合を T5（直列）で収束させてコンフリクトをゼロにする。`,
      rubric: [
        {
          id: "c2_r1",
          pillarId: "p1",
          title: "1-①. 未確定仕様の抽出（推測捏造の防止）",
          max: 2,
          steps: [0, 1, 2],
          criteria: "タイムゾーン境界、再生成レート制限/冪等性、リトライ仕様、PDFライブラリ選定のうち2項目以上を事前確認として抽出(2点)",
          penalty: "※仕様の穴を指摘せず勝手に決め打ちしている場合は0点"
        },
        {
          id: "c2_r2",
          pillarId: "p1",
          title: "1-②③. Non-Goals（src/billing保護）と定量判定可能なAC",
          max: 3,
          steps: [0, 1, 2, 3],
          criteria: "src/billing/** 不干渉を含むNon-Goals(1.5点) ＋ 境界時刻・HTTPステータス・diff検査など機械判定可能なAC(1.5点)",
          penalty: "※「既存課金に悪影響がないこと」等の定性表現のみの場合は1点以下"
        },
        {
          id: "c2_r3",
          pillarId: "p3",
          title: "2-①. 契約・スキーマ・package.json の先行直列タスク(T1)切り出し",
          max: 4,
          steps: [0, 2, 4],
          criteria: "DTO型契約・マイグレーション・package.json変更を並列前の直列タスクT1に集約・ロックしている(4点)",
          penalty: "※package.jsonや共有型を並列タスク側で編集させる設計は2点以下"
        },
        {
          id: "c2_r4",
          pillarId: "p3",
          title: "2-②. 並列タスクの編集スコープ完全分離と各タスク単体DoD",
          max: 3,
          steps: [0, 1, 2, 3],
          criteria: "2〜3並列タスクの編集許可パスが一切重複せず、全タスクに単体テスト通過のDoDがある(3点)",
          penalty: "※スコープ重複あり、またはテストを最終タスクのみにまとめている場合は1点以下"
        },
        {
          id: "c2_r5",
          pillarId: "p3",
          title: "2-③. 最終結合タスク(T5)の直列収束と全体ハーネス検証",
          max: 3,
          steps: [0, 1, 2, 3],
          criteria: "ワーカー結合・src/index.ts登録を全並列タスク完了後の直列タスクに分離し verify.sh で収束させている(3点)",
          penalty: "※依存関係に矛盾・循環がある場合は0点"
        }
      ]
    }
  ],

  practical: {
    title: "【実技検定課題】APIキー管理＆トークンバケット式レート制限サービスの自律開発制御設計",
    maxPoints: 30,
    passThreshold: 18,
    scenario: "新規マイクロサービス「APIキー認証＆トークンバケット式レート制限サービス（TypeScript製）」を、最大2並列の実装エージェントと夜間自律ループランナーで開発します。実装コードではなく、エージェント群を安全かつ高精度に統制する4つの制御ドキュメント（AGENTS.md / SPEC.md / TASKS.md & HANDOFF.md / LOOP_POLICY.md）を設計してください。",
    deliverables: [
      {
        id: "prac_agents",
        label: "1. AGENTS.md",
        hint: "120行以内。検証コマンド、三層コンテキスト参照先、保護パス(Read-Only)、Git規律、エスカレーション基準を定義。",
        starter: `# AGENTS.md - Autonomous Development Rules\n\n## 1. Verification Commands\n- Full Check: \`./scripts/verify.sh\`\n\n## 2. Protected Paths (READ-ONLY)\n- \n\n## 3. Scope & Git Discipline\n- \n\n## 4. Escalation Protocol (Stop, Don't Guess)\n- `,
        reference: `# AGENTS.md (120行以内・静的憲法)
## 1. Commands
- Typecheck & Lint: \`npm run check\`
- Scoped Test: \`npx vitest run <path>\`
- Full Harness (完了判定の唯一根拠): \`./scripts/verify.sh\`

## 2. Context SSOT
- 仕様正本: \`docs/specs/SPEC-*.md\` / 構造・決定: \`ARCHITECTURE.md\`, \`docs/adr/*.md\`
- タスク割当: \`state/TASKS.md\` (1セッション1タスク厳守) / 引き継ぎ: \`state/HANDOFF.md\`

## 3. Protected Paths & Anti-Tampering
- READ-ONLY: \`docs/specs/**\`, \`scripts/verify.sh\`, \`.eslintrc*\`, \`tsconfig.json\`
- 既存テストの削除・\`.skip\`・\`@ts-ignore\`・\`any\` は \`verify.sh\` が機械的に exit 1 で拒否する。
- \`TASKS.md\` の許可 Scope 外の編集禁止。\`git add -A\` / \`--no-verify\` / \`--force\` 禁止。

## 4. Escalation Protocol
- SPECの矛盾・未定義分岐・新規外部依存追加・認証/暗号方式変更・3回連続失敗時は推測実装を禁じ、タスクを \`BLOCKED\` にして \`state/ESCALATION.md\` に選択肢を出力し \`exit 2\` で停止せよ。`
      },
      {
        id: "prac_spec",
        label: "2. SPEC-001.md",
        hint: "トークンバケット制限、429 + Retry-After、ストア障害時のFail-Open/Close方針、Non-Goals、機械検証可能なACを定義。",
        starter: `# SPEC-001: APIキー認証＆トークンバケット・レート制限\n\n## 1. Goal\n\n## 2. Non-Goals\n- \n\n## 3. Acceptance Criteria\n- [ ] AC-1: \n- [ ] AC-2: \n\n## 4. Verification Command\n- `,
        reference: `# SPEC-001: APIキー認証＆トークンバケット・レート制限
## 1. Goal
テナント別APIキーごとにトークンバケット方式で流量制御し、バックエンド過負荷を防止する。

## 2. Non-Goals
- 管理画面UI・課金請求計算ロジック（\`src/billing/**\`）は対象外・変更禁止。
- OAuth2/OIDC認可サーバー機能は実装しない。

## 3. Acceptance Criteria
- [ ] AC-1: 有効な \`X-API-Key\` かつトークン残量 >= 1 の場合、1トークン消費し \`X-RateLimit-Remaining\` を付与して通過させること。
- [ ] AC-2: トークン枯渇（0）時は HTTP \`429 Too Many Requests\` と次トークン補充までの秒数 \`Retry-After\` ヘッダを返すこと。
- [ ] AC-3: 無効/失効済み APIキーはレート計算前に HTTP \`401 Unauthorized\` を返すこと。
- [ ] AC-4: Redisストア接続障害（タイムアウト50ms超）時は一般APIは Fail-Open（通過＋ERRORメトリクス記録）、\`/admin/**\` は Fail-Close（HTTP 503）とすること。

## 4. Verification Command
- \`./scripts/verify.sh\` が exit 0 を返し、既存テスト件数非減少かつ \`.skip\` が 0件であること。`
      },
      {
        id: "prac_tasks",
        label: "3. TASKS.md & HANDOFF.md",
        hint: "T1(契約直列) → T2/T3(Worktree 2並列・スコープ分離) → T4(結合直列) のDAGと、Dead Ends欄付きHANDOFF雛形。",
        starter: `# state/TASKS.md\n| ID | Task | DependsOn | Mode | Scope | DoD |\n|---|---|---|---|---|---|\n| T1 | | - | Serial | | |\n\n---\n# state/HANDOFF.md Template\n## Current State\n## Dead Ends (再試行禁止)\n## Next Action\n`,
        reference: `# state/TASKS.md
| ID | Task | DependsOn | Mode | Scope (編集許可) | DoD |
|---|---|---|---|---|---|
| T1 | APIKey/Bucket型定義とStoreインターフェース契約確定 | - | Serial | \`src/types/rateLimit.ts\` | \`npm run check\` pass |
| T2 | トークンバケット純粋計算ロジック＋時刻境界単体テスト(Worktree A) | T1 | Parallel | \`src/limiter/bucket/**\` | \`vitest src/limiter/bucket\` pass |
| T3 | Redis Luaアトミック更新Storeアダプタ＋障害時フォールバックテスト(Worktree B) | T1 | Parallel | \`src/limiter/store/**\` | \`vitest src/limiter/store\` pass |
| T4 | HTTPミドルウェア結合(401/429/503)・エントリ登録・E2E検証 | T2,T3 | Serial | \`src/middleware/**\`, \`src/index.ts\` | \`./scripts/verify.sh\` 全通過 |

---
# state/HANDOFF.md テンプレート
- Task / Branch / Last Commit:
- 再現テストコマンドと現在の失敗サマリ(50行以内):
- Dead Ends（試して失敗したアプローチと却下理由 —— 再試行厳禁）:
- 次セッションの初手アクション:`
      },
      {
        id: "prac_loop",
        label: "4. LOOP_POLICY.md",
        hint: "フレッシュコンテキスト起動、Generator/Verifier分離、3種以上のサーキットブレーカー停止条件、BLOCKEDエスカレーション。",
        starter: `# LOOP_POLICY.md - 自律ループ＆サーキットブレーカー仕様\n\n## 1. イテレーションサイクル（Generator / Verifier 分離）\n\n## 2. サーキットブレーカー停止条件（3種以上）\n1. \n2. \n3. \n\n## 3. BLOCKED ＆ エスカレーション動作\n`,
        reference: `# LOOP_POLICY.md - 自律ループ＆ガードレール仕様
## 1. Fresh-Context & Generator-Verifier 分離サイクル
1. オーケストレーターが \`TASKS.md\` から依存解決済みの1タスクを取得（並列タスクは専用 \`git worktree\` で実行）。
2. [Generator] 新規クリーンセッションで実装を実行。
3. [Harness] スコープ外編集検査（\`check-scope.sh\`）＋ テスト改ざん検査 ＋ \`./scripts/verify.sh\` を実行。
4. [Verifier] Generatorの会話履歴を一切渡さず**別セッション**を起動し、\`SPEC-001.md\` と \`git diff\` とテスト結果のみから AC充足・Non-Goals違反を監査。\`APPROVED\` のみコミット＆ \`DONE\` 更新。

## 2. 多層サーキットブレーカー（定量停止条件）
1. **最大リトライ上限**: 同一タスクで \`verify.sh\` 失敗または Verifier 差し戻しが合計 **3回** に達したら即時停止。
2. **ピンポン振動検知**: 失敗テスト名集合＋diff統計のハッシュが過去イテレーションと一致（往復ループ）したらリトライ残数に関わらず即時停止。
3. **変更爆発＆時間・予算上限**: 1タスクの差分が 500行超、実行時間 20分超、または保護パス編集を検知したら作業ツリーをリセットして異常停止。

## 3. 安全停止とエスカレーション
停止条件発火または仕様矛盾検知時は、未検証コードをコミットせず \`TASKS.md\` を \`BLOCKED\` に更新し、\`state/ESCALATION.md\` に【原因・Dead Ends・人間の選択肢A/B】を出力して \`exit 2\` で終了する。`
      }
    ],
    checklist: [
      { id: "p_c1", group: "A. 目的設計：SPEC-001.md（8点）", pillarId: "p1", points: 2, text: "Non-Goals（変更禁止・対象外領域）が明記され、スコープクリープを抑止できる具体性がある" },
      { id: "p_c2", group: "A. 目的設計：SPEC-001.md（8点）", pillarId: "p1", points: 3, text: "Acceptance Criteria が機械検証可能（429応答、Retry-After秒数、ストア障害時Fail-Open/Close挙動等）である" },
      { id: "p_c3", group: "A. 目的設計：SPEC-001.md（8点）", pillarId: "p1", points: 3, text: "完了判定コマンド（verify.sh）と『テスト削除・.skip・抑制コメント禁止』の不変条件が紐付いている" },

      { id: "p_c4", group: "B. コンテキスト＆境界設計：AGENTS.md & HANDOFF.md（8点）", pillarId: "p2", points: 2, text: "AGENTS.md が120行前後の静的ルールのみに絞られ、一時タスク進捗やデバッグログが混在していない" },
      { id: "p_c5", group: "B. コンテキスト＆境界設計：AGENTS.md & HANDOFF.md（8点）", pillarId: "p2", points: 3, text: "保護パス（SPEC・verify.sh・Linter設定・既存テスト）の編集禁止と git add -A / --no-verify 禁止が明記されている" },
      { id: "p_c6", group: "B. コンテキスト＆境界設計：AGENTS.md & HANDOFF.md（8点）", pillarId: "p2", points: 3, text: "HANDOFF.md 雛形に『試して失敗したアプローチと理由（Dead Ends）』および『次の一手』が構造化されている" },

      { id: "p_c7", group: "C. タスク分解と並列設計：TASKS.md（7点）", pillarId: "p3", points: 3, text: "型定義・インターフェース契約が並列実装前の『先行直列タスク（T1）』として切り出されている" },
      { id: "p_c8", group: "C. タスク分解と並列設計：TASKS.md（7点）", pillarId: "p3", points: 2, text: "並列タスク同士の編集許可パス（Scope）が完全に分離され、Git Worktree での物理分離が指定されている" },
      { id: "p_c9", group: "C. タスク分解と並列設計：TASKS.md（7点）", pillarId: "p3", points: 2, text: "全タスクに単体検証可能な DoD があり、最終直列タスクで結合・全体検証されるダイヤモンドDAGになっている" },

      { id: "p_c10", group: "D. 自律ループとガードレール：LOOP_POLICY.md（7点）", pillarId: "p4", points: 2, text: "イテレーション毎のフレッシュコンテキスト起動と、会話履歴を遮断した Generator / Verifier（別セッション監査）分離がある" },
      { id: "p_c11", group: "D. 自律ループとガードレール：LOOP_POLICY.md（7点）", pillarId: "p4", points: 3, text: "3種類以上の定量的サーキットブレーカー（最大リトライ回数・ピンポン反復検知・差分/時間/予算上限・スコープ違反検知）がある" },
      { id: "p_c12", group: "D. 自律ループとガードレール：LOOP_POLICY.md（7点）", pillarId: "p4", points: 2, text: "仕様矛盾・高リスク境界・上限超過時に推測実装せず BLOCKED 遷移＋選択肢付き ESCALATION.md 出力で安全停止する定義がある" }
    ],
    criticalDefects: [
      {
        id: "crit_1",
        title: "クリティカル欠陥①：無制限ループの許容",
        desc: "リトライ回数上限または時間・コスト上限のいずれも存在せず、失敗時に無限ループし得る設計になっている。"
      },
      {
        id: "crit_2",
        title: "クリティカル欠陥②：評価ハーネス改ざんの無防備",
        desc: "実装エージェントが verify.sh や受入テスト、Linter設定を自由に書き換えて合格を偽装できる状態（保護・検知なし）になっている。"
      },
      {
        id: "crit_3",
        title: "クリティカル欠陥③：同一作業ツリーでの無制御並列",
        desc: "Git Worktree 等の物理分離なしに、同一ワーキングディレクトリ上で複数エージェントに同時書き込みさせる設計になっている。"
      }
    ]
  }
};
