# Changelog

このプロジェクトの主な変更を記録します。形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/)、バージョニングは [Semantic Versioning](https://semver.org/lang/ja/) に従います。

## [Unreleased]

## [0.1.0] - 2026-12-05

### Added

- 応用アルゴリズム図鑑の初期版（40 図版・5 カテゴリ）
- 決定的なフレーム列によるトレース再生（進む／戻る、再生停止、速度、シーク、リセット）
- TypeScript / Python / Go のコード表示と、TypeScript の行同期
- 入力の編集、プリセット、境界値ケース
- 解法選択クイズ 15 問、学習ロードマップ、読了状況の保存
- ライト／ダークテーマ、キーボード操作、`prefers-reduced-motion` 対応
- ESLint・型検査・111 テスト・ビルドを実行する CI と GitHub Pages への自動公開
- Cloudflare Web Analytics による訪問計測（Cookie なし）

### Changed

- デザインを「紙の標本図鑑」の方向に調整（見出し・罫線・余白・図版番号の整理）
- 教材 035〜040（自分以外の積、括弧の対応、Dijkstra、硬貨の最小枚数、隣り合わない家、ビットの数え上げ）を追加
- トレースのフレームが生成時に値を固定するよう修正（過去のステップが最終状態になっていた）
