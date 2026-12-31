# AMD-Pro：自律型マルチエージェント開発 実践教材＆模擬検定Webアプリ

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-1d4ed8?style=for-the-badge&logo=github)](https://hayasakis.github.io/amd-pro-webapp/)
[![Architecture](https://img.shields.io/badge/Build-Zero--Dependency_Static_Web-0f766e?style=for-the-badge)](#ディレクトリ構成)
[![Shell E2E](https://img.shields.io/badge/Shell_Scripts-macOS_Bash_3.2_%26_Linux_Verified-4f46e5?style=for-the-badge)](#2-スターターキットzip10種フルキット--6種最小構成)
[![Responsive](https://img.shields.io/badge/Mobile-390px_Zero--Overflow-15803d?style=for-the-badge)](#主な体験と機能)

> **🚀 今すぐブラウザで学習・受験する（インストール・登録不要）：**  
> **https://hayasakis.github.io/amd-pro-webapp/**

![AMD-Pro Overview Banner](./assets/og-image.png)

単発チャットの対話型AIコーディングから卒業し、**「複数セッション・複数AIエージェント間でのコンテキスト共有、目的設計、タスクDAG分解、Git Worktree並列協業、自律ループ＆暴走防止ガードレール」**を体系的に独習・実務導入・実力測定するためのオープン教材＆模擬検定Webアプリです。

特定の単一ツールにロックインされない**普遍的なリポジトリ運用（Markdown + Git + 決定論的シェルスクリプト）**を軸に設計されており、Claude Code / OpenAI Codex CLI / Gemini CLI / Cursor 等あらゆるAIコーディングエージェント環境でそのまま機能します。

---

## 画面プレビュー

| 1. 導入ヒーロー＆全6回実践テキスト・スターターキットDL | 2. 100点満点 総合判定＆PDF保存対応の合格認定証 |
| :---: | :---: |
| ![Curriculum & Starter Kit UI](./assets/preview-curriculum.png) | ![100-pt Scoreboard & Certificate UI](./assets/preview-certificate.png) |

---

## 身につく4本柱（カリキュラム＆検定ブループリント）

| コアテーマ（4本柱） | 対応回 | 検定配点 | 解決する実務トラブルと主要ガードレール |
| :--- | :---: | :---: | :--- |
| **1. 目的設計 (Goal & Spec)** | 第1回 | **21.0点** | スコープクリープ（過剰実装）・仕様の口頭変更乖離・報酬ハッキングを、`SPEC.md` の `Non-Goals` と **3層ゲート `verify.sh`** で機械的に遮断する。 |
| **2. コンテキスト共有と協業** | 第2・4回 | **25.7点** | `AGENTS.md` 肥大化による指示希釈や `ARCHITECTURE.md` 陳腐化を、**静的/動的/引き継ぎ（`Dead Ends` 蒸留 `HANDOFF.md`）の三層分離**と `ADR`・境界Linterで防ぐ。 |
| **3. 開発計画とタスク分解** | 第3・4回 | **27.7点** | 探索ノイズ汚染・並列中の契約不足・`BLOCKED` 伝播を、**調査(Read-Only)/実装分離**・**ダイヤモンド型DAG (`TASKS.md`)**・**Worktree＋ポート/DB分離＋`check-scope.sh`** で統制する。 |
| **4. 自律ループとガードレール** | 第5・6回 | **25.7点** | 確証バイアス・同語反復モック偽装・夜間無限ループを、**履歴遮断の独立 Verifier 監査（`git add -N` 新規diff捕捉）**と **SHA-256ピンポン振動検知・`ESCALATION.md` 安全停止**で統制する。 |

---

## 主な体験と機能

### 1. 全6回 実践テキスト＆インタラクティブSSOT構成図
- 各回に「なぜ破綻し、どう構造で防ぐか」のアーキテクチャ解説、コピペ利用可能な完全版スクリプト、ステップ別ハンズオン手順を収録。
- 章末ごとに **「実務導入セルフチェックリスト（24項目）」** と **「理解度クイックチェック（即時正誤判定ミニクイズ12問）」** を搭載。

### 2. スターターキットZIP（10種フルキット ／ 6種最小構成）
ブラウザ内で標準ZIPを動的生成し、解凍後 **3分** で自分のGitリポジトリへ自律開発基盤を組み込めます（収録シェルスクリプトはすべて `/tmp` ダミーGitリポジトリ上で macOS 標準 Bash 3.2 / BSD環境および Linux Bash 4+ / GNU環境の双方で実動作E2E検証済み）。

| 収録ファイル | 区分 | 役割・防ぐリスク |
| :--- | :---: | :--- |
| `README.md` | 共通 | 3分導入手順、Claude Code / Codex / Gemini CLI 接続レシピ、Read-Only Verifier 分岐アダプタ例 |
| `AGENTS.md` | 共通 | 全セッション共通の静的憲法（120行以内・保護パス・エスカレーション基準） |
| `docs/specs/SPEC-template.md` | 共通 | `Goal` / `Non-Goals` / 機械検証可能な `Acceptance Criteria` を固定する仕様書正本 |
| `state/TASKS.md` | 共通 | 契約先行（直列）→ スコープ分離並列 → 結合（直列）のダイヤモンド型DAG台帳 |
| `state/HANDOFF.md` | 共通 | 生ログ貼付を禁じ、最小再現手順と **Dead Ends（再試行禁止の失敗経路）** を蒸留する引き継ぎ書 |
| `scripts/verify.sh` (`0755`) | 共通 | Gate 1（保護パス監視）・Gate 2（Untracked含む `.skip`/抑制コメント拒否＋テスト総数非減少）・Gate 3（品質検査） |
| `scripts/check-scope.sh` (`0755`) | フルキット | `git diff` と未追跡ファイル（`git ls-files --others`）を走査し許可Scope外の変更を `exit 1` で遮断 |
| `scripts/parallel-worktree.sh` (`0755`) | フルキット | 並列 Worktree 作成＋ポート/テストDBスキーマ（`.env.test.local`）名前空間分離＋スコープ検査マージ |
| `scripts/run-loop.sh` (`0755`) | フルキット | Fresh-Context反復、独立Verifier監査、SHA-256ピンポン検知、Perl互換タイムアウト、`BLOCKED` / `ESCALATION.md` 出力 |
| `prompts/verifier-system.md` | フルキット | Generator の会話履歴を遮断し、`SPEC` と `git diff` のみからハードコード偽装やAC漏れを暴く監査官プロンプト |

### 3. 100点満点 模擬検定 ＆ 独立Verifier AI採点プロンプト ＆ PDF認定証
- **選択式15問（40点満点換算）**：「1問ずつ集中／全15問一覧」切替対応。実務で陥りやすいアンチパターン誤答選択肢ごとに不適切理由を詳しく解説。
- **ケーススタディ記述式2問（30点）＆実技設計課題1問（30点＋足切りゲート）**：
  - 3大クリティカル欠陥（無制限ループ・ハーネス改ざん無防備・同一作業ツリー無制御並列）に1つでも該当すると総合点に関わらず不合格となる実務足切り基準を搭載。
  - **「🤖 AI採点用プロンプトをコピー」**：自身の記述解答と厳格採点ルーブリック・足切り基準を1クリックで束ね、別セッションのAI（Claude / ChatGPT / CLI）に貼り付けて客観採点（Generator-Verifier分離そのものを体験）できます。
- **合格認定証＆印刷/PDF保存**：3条件（総合75点以上・実技18点以上・重大欠陥0件）達成で宛名・検証ID入りの合格認定証を発行し、`@media print` 専用スタイルでA4 PDFとして保存可能。
- **完全ローカル保存＆分離リセット**：すべての学習・受験状態は `localStorage` に自動保存（外部送信ゼロ）。読了履歴を残して試験だけやり直せる「検定のみ再受験」に対応。

---

## ローカル起動方法（ビルド不要）

外部パッケージやバンドラは一切不要です。リポジトリをクローンして `index.html` を開くだけで全機能が動作します。

```bash
git clone https://github.com/hayasakis/amd-pro-webapp.git
cd amd-pro-webapp

# 方法1: サーバーなしで直接ブラウザ起動
open index.html

# 方法2: ローカルHTTPサーバーで配信
python3 -m http.server 8765
# -> http://localhost:8765
```

---

## 静的ホスティングへのフォーク・デプロイ手順

すべてのアセット参照は相対パス（`./css/...`, `./js/...`, `./assets/...`）で構成され `.nojekyll` も同梱されているため、ルート配信・サブパス配信を問わず**ビルドコマンド空欄**でデプロイできます。

- **GitHub Pages**：**Settings → Pages** にて `Deploy from a branch` / `main` / `/(root)` を選択して保存。
- **Cloudflare Pages**：Framework preset `None` / Build command *(空欄)* / Build output directory `/`（または `npx wrangler pages deploy .`）。
- **Vercel**：Framework Preset `Other` / Build Command *(空欄)* / Output Directory `.`（または `npx vercel --prod`）。
- *(フォーク先で公開URLが変わる場合は、`index.html` 先頭の `canonical` / `og:url` / `og:image` / `twitter:image` をご自身の公開URLへ変更してください。)*

---

## もくもく会（`mokumoku.ipfde.com`）との正本（SSOT）同期運用

本リポジトリ（`~/projects/amd-pro-webapp`）を **Single Source of Truth（唯一の正本）** とし、`mokumoku.ipfde.com`（`~/projects/mokumoku-guide/public/docs/amd-pro*`、`id: 208`）へは `scripts/sync-to-mokumoku.sh` で一方向同期します（Public → Private の一方向配信とすることで非公開情報の逆流を構造的に防ぎ、`mokumoku-guide` 本体の作業ツリーを汚さない一時 `git worktree` 上で正規の同期・279件テスト・プリレンダービルドまで自動実行します）。

```bash
# 1. 両リポジトリ間の差分（ドリフト）検査
./scripts/sync-to-mokumoku.sh --check

# 2. ドライラン検証（JS/埋め込みBash構文検査 → 一時Worktree変換 → mokumoku同期①〜⑥ → npm test & build）
./scripts/sync-to-mokumoku.sh

# 3. コミット済みの変更を GitHub Pages と mokumoku.ipfde.com の両方へワンコマンド反映
./scripts/sync-to-mokumoku.sh --push
```

---

## ディレクトリ構成

```text
amd-pro-webapp/
├── .nojekyll                # GitHub Pages Jekyllスキップ指定
├── AGENTS.md                # AIエージェント向けSSOT規定＆2サイト同期ルール
├── index.html               # アプリケーションシェル（OGP/Twitter Card・ARIAタブ・3ステップ導入ヒーロー）
├── scripts/
│   └── sync-to-mokumoku.sh  # mokumoku.ipfde.com へのワンコマンド検証・変換・同期デプロイスクリプト
├── assets/
│   ├── favicon.svg          # ベクターファビコン
│   ├── og-image.png         # OGP / SNS共有カード画像 (1200x630)
│   ├── preview-curriculum.png  # カリキュラム＆導入ヒーロー画面プレビュー
│   └── preview-certificate.png # 100点判定＆合格認定証画面プレビュー
├── css/
│   └── styles.css           # レスポンシブUI（デスクトップ〜390px横はみ出しゼロ）＆ @media print 印刷CSS
├── js/
│   ├── data-curriculum.js   # Part 1（SSOT）: 全6回実践テキスト・完全スクリプト・導入チェック・ミニ確認
│   ├── data-exam.js         # Part 2: 試験ブループリント・選択式15問・ケース記述2問・実技課題1問
│   ├── toolkit.js           # Pure-JS ZIP生成（フル10種/最小6種）・一括コピー・独立Verifier採点プロンプト生成
│   └── app.js               # 状態永続化・再受験リセット分離・ARIAキーボード制御・100点判定＆認定証描画
└── README.md                # 本ドキュメント
```
