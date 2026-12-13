# AGENTS — client

Команды выполняются из apps/client. [Архитектура](../../docs/apps/client/architecture/index.md) · [Запуск и проверки](../../docs/apps/client/projectSetup/index.md).

Main владеет WebContentsView, preload предоставляет только явные IPC-операции, renderer не импортирует Electron в runtime. IPC-плагины содержат channel.ts, type.ts, main.ts, preload.ts; общая геометрия находится в contracts/layout.ts. Vue: src/app/view, features, layouts, router, shared; core отдельно. View-компоненты начинаются с View, layouts — с Layout. Type-only импорты IPC-контрактов разрешены. Удалённая игра не получает preload. Проверять отправителя IPC, origin и аргументы. Не отключать sandbox, webSecurity, contextIsolation или TLS.

При изменении интеграции игры проверить загрузку, фокус, Pointer Lock, fullscreen, переключение раздела, сохранение сессии и закрытие окна. Не добавлять функциональные заглушки.

Упаковка: [локальная сборка macOS](../../docs/apps/client/release/index.md). Тестовые DMG разрешены как временные Actions artifacts согласно документации упаковки. Не публиковать GitHub Releases без отдельного согласования и не ослаблять Electron security settings ради упаковки.
