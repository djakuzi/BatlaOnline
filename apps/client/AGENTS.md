# AGENTS — client

Команды выполняются из apps/client. [Архитектура](../../docs/apps/client/architecture/index.md) · [Запуск и проверки](../../docs/apps/client/projectSetup/index.md).

Main владеет WebContentsView, preload предоставляет только явные IPC-операции, renderer не импортирует Electron. Общие типы находятся в contracts. Удалённая игра не получает preload. Проверять отправителя IPC, origin и аргументы. Не отключать sandbox, webSecurity, contextIsolation или TLS.

При изменении интеграции игры проверить загрузку, фокус, Pointer Lock, fullscreen, переключение раздела, сохранение сессии и закрытие окна. Не добавлять функциональные заглушки.

Упаковка: [локальная сборка macOS](../../docs/apps/client/release/index.md). Тестовые DMG разрешены как временные Actions artifacts согласно документации упаковки. Не публиковать GitHub Releases без отдельного согласования и не ослаблять Electron security settings ради упаковки.
