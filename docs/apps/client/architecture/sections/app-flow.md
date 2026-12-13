# Слои Vue

Соглашения адаптированы из Blind.

| Слой | Путь | Ответственность |
| --- | --- | --- |
| router | src/app/router | Маршруты и lazy views |
| layouts | src/app/layouts | Каркас, навигация, управление игровым viewport |
| view | src/app/view | Route-компоненты ViewPlay, ViewDiagnostics, ViewSettings |
| features | src/app/features | Прикладные composables диагностики и настроек |
| shared | src/app/shared | Общие стили, токены и UI при необходимости |
| core | src/core | Платформенная инфраструктура, доступ к типизированному bridge |

View связывает feature и presentation. Features не импортируют друг друга; shared и core не знают о routes и features. Для layout используются компоненты Layout*, для экранов View*, для composables use*. Типы и константы оформляются по существующим соглашениям. Не добавлять пустые domain, stores, providers или platform adapters без реальных сценариев.

Дизайн-токены хранятся в shared/styles/tokens.css, общие стили в base.css. Размеры native WebContentsView задаются общим layout-контрактом, а не CSS отдельно.
