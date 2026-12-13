# Сайт документации

Docusaurus — отдельное приложение в apps/documentation. Источник Markdown — корневой docs/. Sidebar перечисляет существующие документы явно, блог отключён.

```bash
cd apps/documentation
npm install
npm run dev
npm run build
```

Переменная BATLA_DOCS_EDITION принимает development (по умолчанию) или stable. Пути проекта на GitHub Pages: /BatlaOnline/docs/development/ и /BatlaOnline/docs/ соответственно. Для локальной проверки stable:

```bash
BATLA_DOCS_EDITION=stable npm run build
BATLA_DOCS_EDITION=stable npm run serve
```

PR проверяет обе конфигурации, битые ссылки останавливают сборку. Workflow Documentation / Deploy подготовлен для ручного запуска из main после согласования. Он собирает main и development отдельно и формирует один Pages artifact; требуется включить GitHub Actions как источник Pages. Сайт ещё не опубликован. До появления сайта в обеих ветках deployment не запускать.
