# AMD-Pro：自律型マルチエージェント開発 実践教材＆模擬検定Webアプリ

- **公開Webアプリ（GitHub Pages）**: https://hayasakis.github.io/amd-pro-webapp/
- **リポジトリ**: https://github.com/hayasakis/amd-pro-webapp

「複数セッション・複数AIエージェント間でのコンテキスト共有、協業、目的設計、開発計画、自律ループ開発」を体系的に独習し、**100点満点の模擬検定**と**即導入可能なスターターキット（`.zip`）**で実務へ展開できるビルド不要の静的Webアプリケーションです。

---

## 主な特徴

1. **初回3秒で全体像が掴める3ステップ導入フロー**
   - `STEP 1: 学ぶ（全6回実践テキスト）` → `STEP 2: 手元に導入（スターターキットZIP）` → `STEP 3: 実力を測る（100点模擬検定）` の直行ナビゲーションを搭載。
2. **カリキュラム編（全6回・実践テキスト水準）**
   - **完全収録スクリプト**：3層ゲート検証ハーネス `verify.sh`、Dead Ends蒸留済み `HANDOFF.md`、ダイヤモンド型DAG `TASKS.md`、編集境界強制 `check-scope.sh`、ポート/テストDB分離対応 `parallel-worktree.sh`、SHA-256ピンポン振動検知＆多層サーキットブレーカー搭載 `run-loop.sh` を収録（macOS Bash 3.2 / BSD環境および Linux Bash 4+ / GNU環境の双方で実動作E2E検証済み）。
   - 各章末に**実務導入セルフチェックリスト**と**理解度クイックチェック（即時判定ミニクイズ）**を搭載。
3. **スターターキットZIP生成＆一括コピー（外部ライブラリ不要）**
   - **フルキット（全10種：`amd-pro-full-kit.zip`）**：3分導入ガイド `README.md`（Claude Code / Codex / Gemini CLI 接続レシピ＋Read-Only Verifier 分岐アダプタ例付き）＋コア5種＋応用スクリプト4種を実行権限（`0755`）付きでブラウザ内生成。
   - **最小構成キット（全6種：`amd-pro-minimal-kit.zip`）**：導入ガイド `README.md` ＋軽量導入向けコア5ファイル。
4. **100点満点 AMD-Pro 模擬検定 ＆ 独立Verifier AI採点連携**
   - **選択式10問（40点）**：1問ずつ／全問一覧切替、実務アンチパターン選択肢それぞれの正誤理由解説。
   - **ケース記述2問（30点）＆実技設計課題（30点＋3大クリティカル欠陥足切りゲート）**：解答エディタ・模範解答照合に加え、**「🤖 独立Verifier AI採点プロンプト生成」**により別セッションのAIにワンクリックで客観監査させられます。
   - **合格認定証＆印刷/PDF出力**：合格基準（総合75点以上・実技18点以上・クリティカル欠陥0件）達成時に宛名入り認定証を発行し、`@media print` 専用レイアウトで綺麗にPDF保存できます。
5. **プライバシー保護・状態永続化・レスポンシブ＆アクセシビリティ**
   - 読了状態・途中解答・採点スコア・選択タブはすべてブラウザ内 `localStorage` に自動保存（外部通信ゼロ）。「学習進捗を残して検定のみ再受験」と「全初期化」の2段階リセットに対応。
   - WAI-ARIA `tablist`（左右矢印キー移動）・スキップリンク・モバイル幅（`390px`）横はみ出しゼロ設計。

---

## ディレクトリ構成

すべてのアセット参照は相対パス（`./css/...`, `./js/...`, `./assets/...`）で統一されており、ルートドメイン配信・サブパス配信（GitHub Pages の `/<repo>/` 等）のどちらでもビルド不要でそのまま動作します。

```text
amd-pro-webapp/
├── .nojekyll                # GitHub Pages Jekyllスキップ指定
├── index.html               # アプリケーションシェル（OGP/Twitter Card・ARIAタブ・導入ヒーロー）
├── assets/
│   ├── favicon.svg          # ベクターファビコン
│   └── og-image.png         # OGP / SNS共有カード画像 (1200x630)
├── css/
│   └── styles.css           # レスポンシブUI（デスクトップ〜390px横はみ出しゼロ）＆ @media print 印刷CSS
├── js/
│   ├── data-curriculum.js   # Part 1（SSOT）: 全6回実践テキスト・完全スクリプト・導入チェック・ミニ確認
│   ├── data-exam.js         # Part 2: 試験ブループリント・選択式10問・ケース記述2問・実技課題1問
│   ├── toolkit.js           # Pure-JS ZIP生成（フル10種/最小6種）・一括コピー・独立Verifier採点プロンプト生成
│   └── app.js               # 状態永続化・再受験リセット分離・ARIAキーボード制御・100点判定＆認定証描画
└── README.md                # 本ドキュメント
```

---

## ローカルでの起動方法

外部パッケージやビルドツール（Node/bundler等）は一切不要です。

### 方法1：ファイルを直接ブラウザで開く（サーバー不要）
```bash
open index.html
```

### 方法2：ローカルHTTPサーバーで配信する
```bash
python3 -m http.server 8765
# ブラウザで http://localhost:8765 を開く
```

---

## 静的ホスティングへのデプロイ手順（ゼロビルド）

フレームワーク設定・ビルドコマンドはすべて**空欄（不要）**で、リポジトリルート（`.`）をそのまま公開ディレクトリとして指定するだけでデプロイできます。

### 1. GitHub Pages
1. GitHub リポジトリへ `main` ブランチを push します。
2. **Settings → Pages → Build and deployment** を開きます。
3. **Source** を `Deploy from a branch`、**Branch** を `main` / `/(root)` にして **Save** します（`.nojekyll` 同梱済みのためサブパス `https://<user>.github.io/<repo>/` でも全アセットがそのまま解決されます）。

### 2. Cloudflare Pages
- **Framework preset**: `None`
- **Build command**: *(空欄)*
- **Build output directory**: `/`（ルート）
- CLIから直接デプロイする場合：`npx wrangler pages deploy . --project-name amd-pro-webapp`

### 3. Vercel
- **Framework Preset**: `Other`
- **Build Command**: *(空欄)* / **Output Directory**: `.`
- CLIから直接デプロイする場合：`npx vercel --prod`

> **Note（OGP画像URLについて）**：X（Twitter）やSlack等のクローラーは `og:image` に絶対URL（`https://...`）を要求する場合があります。独自ドメインや公開URLが確定した際は、`index.html` 内の `og:image` / `twitter:image` の `./assets/og-image.png` を公開先絶対URLへ書き換えるとSNSカードが最も確実に展開されます。
