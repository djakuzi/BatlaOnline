# Рабочий процесс

Основная ветка main хранит согласованное состояние; development — интеграционная. Feature и bugfix создаются от development, hotfix — от main. Первичный bootstrap подготовлен в feature/project-bootstrap.

Изменения проходят PR; заголовки коммитов — короткие, на английском в повелительном наклонении. В PR указать фактические проверки и ограничения. По согласованию владельца технический прототип можно слить в development для получения тестового DMG. Ручная проверка игры остаётся обязательной перед продвижением в main.

Проверки клиента: ESLint, TypeScript, Vitest, Vite build. Отдельно проверяются Docusaurus и упаковка macOS. До фиксации lock-файлов установка в CI выполняется через npm install, затем необходимо перейти на npm ci. Публикация сайта и публичных релизов требует согласования.

## GitHub Actions

Имена файлов: `<scope>-<action>.yml` (kebab-case); отображаемые имена: Scope / Action. Проверки PR не создают DMG. Основная сборка Client / Release Desktop запускается только после push в main, тестовая Client / Build Development — только после push в development. Общие шаги упаковки вынесены в Client / Package Desktop (workflow_call). Никаких ручных запусков упаковки или публикации GitHub Release по тегу. [Упаковка и скачивание](../../apps/client/release/index.md).
