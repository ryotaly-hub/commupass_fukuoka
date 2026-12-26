# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code (claude.ai/code) への指針を提供する。

## プロジェクト概要

福岡市内の鉄道通勤者向けに、定期券の一番お得な買い方を判定する PWA。単独定期／連絡定期（1枚化）／分割定期などの候補を総額の安い順に提示し、月ごとの出勤日数から損益分岐、途中下車時の精算比較、払戻し概算まで扱う。ビルドツール無しの素の HTML/CSS/JS。

`build-app` という個人ワークスペース内の1プロジェクトとして管理されているが、それ自体は独立した git リポジトリ。ワークスペース横断の共通事項は親フォルダの `CLAUDE.md` を参照。

## コマンド

- **ローカル起動**: `python3 -m http.server 8901` → http://localhost:8901/ （Windows では `ローカルサーバー起動.cmd` または `server.ps1`）
  - `file://` で直接開くとインストール・オフライン動作ができないため、確認は必ずローカルサーバー経由で行う。
- **運賃計算のテスト**: `node tests/fares.js`（依存なし）
- **ビルド／lint**: 該当コマンド無し（ビルドツール未導入）。

## ディレクトリ構造

```
index.html
css/styles.css
js/data.js     路線・駅・連絡定期ルール・公式の運賃表・営業キロ・祝日・路線図の座標
js/app.js      経路探索・構成候補・出勤日数エンジン・戦略比較・途中下車・払戻し・色分けドロップダウン・UI
js/lib/        jsPDF, html2canvas（同梱・オフラインPDF用）
img/hero.webp  ヘッダーの福岡コラージュ（Nano Banana Pro 生成の実写風モンタージュ）
manifest.webmanifest / sw.js / icons/
server.ps1 + ローカルサーバー起動.cmd   ローカル確認用
tests/fares.js  運賃計算の確認
docs/参考リンク.txt   参照した各社公式ページ
```

- 数値がおかしいときは `js/data.js`、挙動がおかしいときは `js/app.js` を疑う。
- 状態は `localStorage` にのみ保存（バックエンド・DB無し）。
- PDF出力は `js/lib/` 同梱の jsPDF + html2canvas でクライアント側完結。パッケージマネージャからは入れない。

## 注意事項

- 金額は `js/data.js` の公式の運賃表・営業キロから `officialFare`（`js/app.js`）が計算する。出典は `FARE_SRC` と各表のコメント、`docs/参考リンク.txt` に記録している。出典を確認せずに数値だけを書き換えないこと。変更後は `node tests/fares.js` を実行する。1ヶ月定期額だけが手入力された区間は `DISCOUNT_MODEL` で1ヶ月定期額から3/6ヶ月を概算する。
- 3社（西鉄〜地下鉄〜JR/貝塚線）通しの連絡定期は発売されないため分割になる、といった業務ルールを壊さないよう、計算ロジックの変更後は `README.md` 記載の想定ケースで確認する。
