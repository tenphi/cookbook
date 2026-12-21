---
title: Cookbook
description: リポジトリや公開済み npm パッケージから、製品に合ったテーマの静的な Astro ドキュメントサイトを作成します。
template: splash
seo:
  title: Cookbook — コードとともに保ち、製品に合わせて整えるドキュメント
hero:
  title: リポジトリから<br><em>ドキュメントへ。</em>
  tagline: Cookbook は、リポジトリや npm パッケージの Markdown、MDX、OpenAPI ファイルから、検索機能付きのドキュメントサイトを Astro で生成します。
  actions:
    - text: 使い始める
      link: /ja/getting-started/
      variant: primary
    - text: ツールを比較（英語）
      link: /comparison/
      variant: secondary
sidebar:
  label: 概要
  order: 1
---

## 主な機能

- **[API リファレンス](../content-sources.md#openapi-references)**\
  OpenAPI の操作ごとに、パラメーター、リクエスト本文、レスポンス、使用例を含むページを生成します。
- **[対話的な例](../authoring.mdx)**\
  MDX でコードと独立したプレビューを並べて表示できます。タブ、注記、手順も追加できます。
- **[言語とバージョン](../site-navigation.md#contents-languages-and-versions)**\
  ページをタブとサイドバーで整理し、同じページのまま言語やバージョンを切り替えられます。
- **[コーディングエージェント](../ai-agents.md)**\
  インストール済みのバージョンに対応したドキュメントと、テーマやリンクを検証するツールを提供します。
- **[ビルド時の検証](../quality-checks.md)**\
  公開前にリンク切れ、ファイルの不足、ルートの重複を検出し、問題のあるファイルを特定します。
- **[静的サイトの公開](../publishing.md)**\
  サイトマップ、SNS プレビュー、ダウンロード可能な Markdown、`llms.txt` と一緒に HTML を任意の静的ホストに公開できます。

## リポジトリから始める

`README.md` または `docs/` ディレクトリがあるプロジェクトで、次を実行します。

```sh
npm create @tenphi/cookbook@latest docs-site -- --source . --yes
cd docs-site
npm run dev
```

Cookbook はファイルを現在の場所から読み込みます。コーディングエージェントに任せる場合は、[エージェントに依頼](./getting-started.md#エージェントに依頼する)してください。[新しいサイトを作る](./getting-started.md#最初のサイトを作る)、[npm に公開されたファイルをそのまま文書化する](./getting-started.md#公開済みの-npm-パッケージを文書化する)、[既存の Astro プロジェクトに追加する](./getting-started.md#既存の-astro-プロジェクトに追加する)方法もあります。

## このサイト自体が使用例

このページの原稿は [docs/ja/index.md](https://github.com/tenphi/cookbook/blob/main/docs/ja/index.md) にあります。小さな [Astro アプリ](https://github.com/tenphi/cookbook/tree/main/apps/reference) が、リポジトリの `docs/` ディレクトリを直接読み込んでサイトを構築します。ナビゲーション、検索、コード操作、編集リンク、Git の更新日時は、どの Cookbook サイトでも利用できます。

## ガイドを探す

- [はじめに](./getting-started.md)：リポジトリ、npm パッケージ、既存の Astro プロジェクト。手作業でも、コーディングエージェントでも始められます。
- [ドキュメントツールの比較](../comparison.md)：Cookbook のコンテンツとカスタマイズの考え方。
- [使用例](../examples.md)：リポジトリ、モノレポ、npm パッケージ、多言語、プレビューサイトの設定。
- [検索とナビゲーション](../site-navigation.md)：読者がページを見つける仕組み。
- [執筆](../authoring.mdx)：ページ、コンポーネント、対話的な例。
- [テーマとコンポーネント](../theme-and-components.md)：ブランド、トークン、フォント、組み込みスタイル、独自コンポーネント。
- [デプロイ](../deployment.md)：検証と静的ホスティング。

これ以外のドキュメントは現在英語で公開されています。[コーディングエージェントとの作業](../ai-agents.md)、[設定リファレンス](../configuration.md)、[公開設定](../publishing.md)、[CLI リファレンス](../cli.md)も参照してください。コーディングエージェントは[エージェント向けの開始ページ](../agents.md)から始めます。常に適用されるルールと、タスクごとのページが載っています。
