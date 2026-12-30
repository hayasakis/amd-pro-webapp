# AMD-Pro 教材＆模擬検定Webアプリ

「複数セッション・複数AIエージェント間でのコンテキスト共有、協業、目的設計、開発計画、自律ループ開発」を体系的に学習し、100点満点の模擬検定（選択式10問・ケース記述2問・実技設計1問）を受験できる静的Webアプリです。

## 主な機能

1. **カリキュラム編（全6回・SSOT構成インスペクタ・アンチパターン対比表）**
   - 全6回の学習目標・主要概念・ファイル断片・ハンズオン課題・失敗パターンと読了進捗トラッキング
   - リファレンスファイル構成（8ファイル）のインタラクティブ解説
   - **スターターキットZIP選択ダウンロード＆一括コピー（3分導入ガイド `README.md` 同梱）**：
     - **フルキット（全10種：`amd-pro-full-kit.zip`）**：解凍後3分で導入できるクイックスタート＆各CLI（Claude Code / Codex / Gemini CLI）接続レシピ付き `README.md`、基本5種（`AGENTS.md`, `docs/specs/SPEC-template.md`, `state/TASKS.md`, `state/HANDOFF.md`, `scripts/verify.sh`）、および応用4種（`scripts/check-scope.sh`, `scripts/parallel-worktree.sh`, `scripts/run-loop.sh`, `prompts/verifier-system.md`）を実行権限（`0755`）付きで一括収録。
     - **最小構成キット（全6種：`amd-pro-minimal-kit.zip`）**：導入ガイド `README.md` ＋軽量導入向けのコア5ファイル構成。
2. **選択式10問モード（40点満点）**
   - 1問ずつ表示／全10問一覧表示の切替、自動採点、全選択肢の正誤理由解説
3. **ケース記述（30点）＆実技検定課題（30点＋足切りゲート）**
   - 記述エディタ（自動保存）、模範解答トグル、ルーブリック＆クリティカル欠陥チェックによる自己評価
   - **独立Verifier AI採点プロンプト生成**：受験者の解答と厳格な採点ルーブリック・足切り基準を束ね、別セッションのAI（Claude / ChatGPT / CLI）にワンクリックで貼り付けて客観採点させる機能
4. **総合判定ダッシュボード（100点満点）**
   - 3ゲート合否判定（総合75点以上・実技18点以上・クリティカル欠陥0件）と4本柱別習熟度メーター

## ファイル構成

```text
amd-pro-webapp/
├── index.html               # アプリケーションシェル（4モード切替＋リアルタイム100点スコアバー）
├── css/
│   └── styles.css           # デスクトップ〜モバイル(390px)対応・横はみ出しゼロ設計スタイル
├── js/
│   ├── data-curriculum.js   # Part 1: 全6回カリキュラム・リファレンスファイル8種・アンチパターン対比表
│   ├── data-exam.js         # Part 2: 試験ブループリント・選択式10問・ケース2問・実技課題1問データ
│   ├── toolkit.js           # スターターキットZIP生成・一括コピー・独立Verifier AI採点プロンプト生成
│   └── app.js               # 画面制御・自動採点・ルーブリック＆クリティカル欠陥判定・LocalStorage保存
└── README.md                # 本ドキュメント
```

## 起動方法

外部ライブラリ・ビルド工程ゼロの純粋な静的HTML/CSS/JS構成のため、以下いずれの方法でもそのまま動作します。

### 方法1：ブラウザで直接開く（サーバー不要）
```bash
open ~/projects/amd-pro-webapp/index.html
```

### 方法2：ローカルHTTPサーバーで起動する
```bash
cd ~/projects/amd-pro-webapp
python3 -m http.server 8765
# ブラウザで http://localhost:8765 を開く
```
