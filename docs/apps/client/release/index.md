# Упаковка для macOS ARM64

Техническая сборка для проверки владельцем проекта. Не распространять публично без согласования с разработчиками оригинальной игры. Не является официальным клиентом.

## Локальная сборка

На Apple Silicon с Node.js 24 LTS:

```bash
cd apps/client
npm install
npm run package:mac
```

Команда проверяет типы, собирает renderer/main/preload и упаковывает через Electron Builder с `--mac dmg --arm64 --publish never`. Ожидаемый результат: `apps/client/release/batla-desktop-0.1.0-alpha.1-mac-arm64.dmg`.

Используется ad-hoc подпись без Developer ID и нотариализации, hardened runtime отключён только для тестового профиля подписи. Это не отключает sandbox, contextIsolation или webSecurity Electron. Не изменять системные настройки Gatekeeper и не удалять quarantine для неизвестных сборок. Если запуск DMG блокируется, использовать проверенную локальную сборку из исходников и зафиксировать ошибку.

## CI

Две независимые точки запуска используют общий reusable workflow Client / Package Desktop:

| Workflow | Запуск | Артефакт |
| --- | --- | --- |
| Client / Release Desktop | Только push в main, включая merge PR | batla-desktop-main-mac-arm64-RUN_ID |
| Client / Build Development | Только push в development | batla-desktop-development-mac-arm64-RUN_ID |
| Client / Verify | PR, ручная проверка исходников | Без DMG |

Ветка и канал дополнительно проверяются внутри общего workflow. Ручного запуска упаковки, запуска по тегам и упаковки на PR нет. Checkout выполняется для коммита события. Используется macos-15 ARM64; проверяются Mach-O, ad-hoc подпись без секретов, app.asar и DMG. После smoke-теста образ и SHA256SUMS.txt сохраняются как Actions artifact на 7 дней. Скачать ZIP можно в Actions из успешного запуска соответствующего workflow, раздел Artifacts. Требуется вход в GitHub; публичный репозиторий не является приватным каналом доставки. GitHub Releases, тегов и обновлений нет.

Название Release Desktop означает основной канал сборки, а не публикацию GitHub Release. Для распространяемого релиза отдельно согласовать права на распространение, иконку, Developer ID, hardened runtime, entitlements, нотариализацию, тестирование и канал доставки. Слияние в development разрешено для получения тестовой сборки до ручной проверки; продвижение в main и публичный релиз требуют отдельного согласования.

Проверка упаковки не заменяет [ручные игровые сценарии](../projectSetup/index.md).

После проверки подписи и DMG workflow запускает упакованную оболочку в отдельном временном профиле с флагом `--batla-smoke`. Проверяются DOM, preload, IPC, фактическая архитектура, чтение/запись настройки и отклонение неверного аргумента. Игровая страница намеренно не открывается. Это smoke-test локальной оболочки, не тест игры.
