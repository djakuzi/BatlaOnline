# Electron: main, preload и plugins

`electron/main.ts` управляет жизненным циклом приложения. `config.ts` содержит конфигурацию запуска. `main/window.ts` управляет BrowserWindow и GameView; `main/ipc.ts` централизует проверку отправителя. `main/plugins.ts` регистрирует плагины один раз после app.whenReady.

## Структура plugin

Каждая desktop-возможность находится в electron/plugin/имя.

| Файл | Назначение |
| --- | --- |
| channel.ts | Константы IPC-каналов |
| type.ts | Контракт и типы данных |
| main.ts | Регистрация ограниченных IPC-методов |
| preload.ts | Реализация безопасной части bridge |

Внутренняя логика добавляется только при наличии ответственности: game/controller.ts, api/probe.ts, settings/store.ts. Плагин window содержит только операции окна. Все handlers проверяют отправителя через validateIpcSender; аргументы дополнительно проверяются в соответствующем plugin. Не добавлять универсальный invoke, fetch, shell или файловый bridge.

`electron/preload.ts` экспортирует только window.batla через contextBridge; `preload/bridge.ts` собирает plugin API, `type/bridge.type.ts` описывает общий контракт. Renderer обращается через src/core/platform/bridge.ts; runtime-импорты из electron в src запрещены, type-only IPC-контракты допустимы. Удалённая игра не получает preload.

IPC-каналы, persistent session, security policy и профиль настроек сохранены при рефакторинге. Не копируются платформенные adapters, движок, CLI и прочие отсутствующие возможности Blind.
