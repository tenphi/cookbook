---
title: Cookbook
description: 根据仓库或已发布的 npm 包，创建符合产品风格的静态 Astro 文档站点。
template: splash
seo:
  title: Cookbook — 与代码保持同步、契合产品风格的文档
hero:
  title: 从代码仓库<br>到<em>文档站点。</em>
  tagline: Cookbook 使用 Astro，将仓库或 npm 包中的 Markdown、MDX 和 OpenAPI 文件生成支持搜索的文档站点。
  actions:
    - text: 开始使用
      link: /zh/getting-started/
      variant: primary
    - text: 比较工具（英文）
      link: /comparison/
      variant: secondary
sidebar:
  label: 概览
  order: 1
---

## 主要功能

- **[API 参考](../content-sources.md#openapi-references)**\
  为每个 OpenAPI 操作生成一个页面，包含参数、请求体、响应和示例。
- **[交互式示例](../authoring.mdx)**\
  在 MDX 中并排展示代码和沙盒预览。还可以添加标签页、提示框和分步指南。
- **[语言与版本](../site-navigation.md#contents-languages-and-versions)**\
  用标签页和侧边栏整理页面。读者可以切换语言或版本，直接定位到对应页面。
- **[编程智能体](../ai-agents.md)**\
  为智能体提供与已安装版本对应的文档，以及检查主题和链接的工具。
- **[构建检查](../quality-checks.md)**\
  在发布前检测无效链接、缺失资源和重复路由。错误信息会指出源文件。
- **[静态发布](../publishing.md)**\
  将 HTML、站点地图、社交预览、可下载的 Markdown 和 `llms.txt` 索引一起部署到任意静态托管平台。

## 从你的仓库开始

在已有 `README.md` 或 `docs/` 目录的项目中运行：

```sh
npm create @tenphi/cookbook@latest docs-site -- --source . --yes
cd docs-site
npm run dev
```

Cookbook 会直接读取原位置的文件。如果想让编程智能体来完成，请[让智能体来做](./getting-started.md#让智能体来做)。你也可以[创建新站点](./getting-started.md#创建第一个站点)、[为实际发布到 npm 的文件编写文档](./getting-started.md#为已发布的-npm-包编写文档)，或[将 Cookbook 加入现有 Astro 项目](./getting-started.md#加入现有-astro-项目)。

## 本站就是一个示例

你正在阅读的页面来自 [docs/zh/index.md](https://github.com/tenphi/cookbook/blob/main/docs/zh/index.md)。一个小型 [Astro 应用](https://github.com/tenphi/cookbook/tree/main/apps/reference) 直接从仓库根目录的 `docs/` 构建站点。导航、搜索、代码操作、编辑链接和 Git 更新时间都可用于任何 Cookbook 站点。

## 浏览指南

- [入门](./getting-started.md)：仓库、npm 包和现有 Astro 项目的使用方法，可以手动完成，也可以借助编程智能体。
- [文档工具对比](../comparison.md)：Cookbook 的内容与自定义方式。
- [示例](../examples.md)：仓库、单体仓库、npm 包、多语言和预览站点配置。
- [搜索与导航](../site-navigation.md)：读者如何找到页面。
- [内容编写](../authoring.mdx)：页面、组件和交互示例。
- [主题与组件](../theme-and-components.md)：品牌、设计标记、字体、内置样式和自定义组件。
- [部署](../deployment.md)：验证与静态托管。

其他文档目前仍以英文提供。另请参阅[与编程智能体协作](../ai-agents.md)、[配置参考](../configuration.md)、[发布选项](../publishing.md)和 [CLI 参考](../cli.md)。编程智能体从[面向智能体的起始页](../agents.md)开始：其中有始终适用的规则和每项任务对应的页面。
