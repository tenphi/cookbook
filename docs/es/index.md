---
title: Cookbook
description: Crea un sitio de documentación estático con Astro a partir de tu repositorio o de un paquete npm publicado, con un tema adaptado a tu producto.
template: splash
seo:
  title: Cookbook — documentación junto al código y adaptada a tu producto
hero:
  title: Documentación<br>desde tu <em>repo.</em>
  tagline: Con Cookbook y Astro, crea un sitio de documentación con búsqueda a partir de archivos Markdown, MDX y OpenAPI de tu repositorio o paquete npm.
  actions:
    - text: Empezar
      link: /es/getting-started/
      variant: primary
    - text: Comparar herramientas (en inglés)
      link: /comparison/
      variant: secondary
sidebar:
  label: Introducción
  order: 1
---

## Qué incluye

- **[Referencia de API](../content-sources.md#openapi-references)**\
  Genera una página por operación de OpenAPI con parámetros, cuerpos de solicitud, respuestas y ejemplos.
- **[Ejemplos interactivos](../authoring.mdx)**\
  Muestra el código junto a una vista previa aislada en MDX. Añade pestañas, avisos y guías paso a paso.
- **[Idiomas y versiones](../site-navigation.md#contents-languages-and-versions)**\
  Agrupa las páginas en pestañas y barras laterales. Permite cambiar de idioma o versión sin perder el contexto.
- **[Agentes de programación](../ai-agents.md)**\
  Ofrece a los agentes documentación de la versión instalada y herramientas para validar temas y enlaces.
- **[Comprobaciones](../quality-checks.md)**\
  Detecta enlaces rotos, recursos ausentes y rutas duplicadas antes de publicar. Cada error indica el archivo de origen.
- **[Publicación estática](../publishing.md)**\
  Publica HTML en cualquier alojamiento estático con mapa del sitio, vistas previas, Markdown descargable y un índice `llms.txt`.

## Empieza con tu repositorio

Ejecuta estos comandos en un proyecto que ya tenga un archivo `README.md` o un directorio `docs/`:

```sh
npm create @tenphi/cookbook@latest docs-site -- --source . --yes
cd docs-site
npm run dev
```

Cookbook lee los archivos donde ya están. Para que un agente de programación lo configure por ti, [pídeselo a tu agente](./getting-started.md#pídeselo-a-tu-agente). También puedes [crear un sitio nuevo](./getting-started.md#crea-tu-primer-sitio), [documentar exactamente los archivos publicados en npm](./getting-started.md#documenta-un-paquete-npm-publicado) o [añadir Cookbook a un proyecto Astro](./getting-started.md#añádelo-a-un-proyecto-astro-existente).

## Este sitio es el ejemplo

Esta página procede de [docs/es/index.md](https://github.com/tenphi/cookbook/blob/main/docs/es/index.md). Una pequeña [aplicación Astro](https://github.com/tenphi/cookbook/tree/main/apps/reference) genera el sitio directamente desde el directorio `docs/` del repositorio. La navegación, la búsqueda, los controles de código, los enlaces de edición y las fechas de Git están disponibles para cualquier sitio Cookbook.

## Explora la guía

- [Primeros pasos](./getting-started.md) explica cómo empezar con repositorios, paquetes npm y proyectos Astro existentes, a mano o con un agente de programación.
- [Comparación de herramientas](../comparison.md) describe el modelo de contenido y personalización de Cookbook.
- [Ejemplos](../examples.md) muestran configuraciones para repositorios, monorepos, paquetes npm, idiomas y sitios de vista previa.
- [Búsqueda y navegación](../site-navigation.md) explica cómo encuentran los lectores las páginas.
- [Componentes de redacción](../authoring.mdx) trata las páginas, los componentes y los ejemplos interactivos.
- [Tema y componentes](../theme-and-components.md) introduce la marca y los tokens y enlaza con fuentes, estilos y componentes propios.
- [Despliegue](../deployment.md) cubre la validación y el alojamiento estático.

El resto de la documentación aún está disponible en inglés. Consulta también [cómo trabajar con un agente de programación](../ai-agents.md), la [referencia de configuración](../configuration.md), las [opciones de publicación](../publishing.md) y la [referencia de la CLI](../cli.md). Un agente de programación empieza en [la página para agentes de IA](../agents.md): las reglas que siempre se aplican y la página de cada tarea.
