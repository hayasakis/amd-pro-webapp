# AGENTS.md - AMD-Pro Repository Constitution & Dual-Site Sync Rules

## 1. Single Source of Truth (SSOT) Architecture
- **正本（SSOT）**: 本リポジトリ `~/projects/amd-pro-webapp`（Public OSS: `https://github.com/hayasakis/amd-pro-webapp` / GitHub Pages）
- **ミラー配信先**: `~/projects/mokumoku-guide` 内の以下ファイル（本番: `https://mokumoku.ipfde.com/docs/amd-pro-multiagent.html`、`id: 208`）
  - `public/docs/amd-pro-multiagent.html`（本リポジトリの `index.html` から機械変換＋ `gen-seo` / `gen-doc-nav` 注入）
  - `public/docs/amd-pro/{styles.css, data-curriculum.js, data-exam.js, toolkit.js, app.js}`（バイト単位で完全一致）
- **絶対原則**: カリキュラム（`js/data-curriculum.js`）・検定問題（`js/data-exam.js`）・スターターキット（`js/toolkit.js`）・UI（`index.html`, `css/styles.css`, `js/app.js`）の変更は**必ず本リポジトリ（`amd-pro-webapp`）側で行い、`mokumoku-guide` 側のミラーを直接手編集しないこと**。

## 2. One-Command Verification & Sync Workflow
変更を加えたら、以下の手順で検証・コミット・両サイト同時反映を行うこと：

```bash
# 1. 現在の差分（ドリフト）状態を確認
./scripts/sync-to-mokumoku.sh --check

# 2. 一時Worktree上で変換・mokumoku同期パイプライン(①〜⑥)・全単体テスト・ビルドをドライラン検証
./scripts/sync-to-mokumoku.sh

# 3. 本リポジトリ（amd-pro-webapp）で変更をコミット（author: hayasakis <hayasakis@gmail.com>）
git add <changed-files>
git commit -m "..."

# 4. GitHub Pages と mokumoku.ipfde.com の双方へ一括同期・デプロイ
./scripts/sync-to-mokumoku.sh --push
```

## 3. Quality & Safety Invariants
- `js/data-curriculum.js` 内のシェルスクリプト断片と `js/toolkit.js` のスターターキットは `getCurriculumArtifactCode()` によって単一ソース化されている。収録シェルスクリプトを変更した際は macOS Bash 3.2（`/bin/bash`）互換を維持すること（`sync-to-mokumoku.sh` が自動で `/bin/bash -n` を検査する）。
- モバイル幅（`390px`）で横はみ出し要素が `0件`（`document.documentElement.scrollWidth <= 390`）、ライト／ダーク両配色（`data-theme="light|dark"` / `localStorage["mm-theme"]`）対応を維持すること。
- Public OSS リポジトリのため、ローカル固有の絶対パス（`/Users/...`）・社内固有情報・一時ファイルをコミットに含めないこと。
