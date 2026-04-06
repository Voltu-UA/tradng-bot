# Bybit Bot (Node.js + PM2)

Мінімальний каркас для безперервного запуску бота на VPS без веб-інтерфейсу.

## 1) Вимоги на сервері

- Node.js LTS (рекомендовано актуальну стабільну LTS)
- npm
- PM2

Приклад встановлення PM2 глобально:

```bash
npm i -g pm2
```

## 2) Підготовка

```bash
cd bybit/bots
npm install
cp .env.example .env
```

За потреби відредагуйте `.env`.

## 3) Запуск через PM2

```bash
pm2 start ecosystem.config.cjs
pm2 status
pm2 logs bybit-bot
```

## 4) Автозапуск після reboot

```bash
pm2 startup
pm2 save
```

Після `pm2 startup` PM2 покаже команду, яку треба виконати з `sudo`.

## Корисні команди

```bash
pm2 restart bybit-bot
pm2 stop bybit-bot
pm2 delete bybit-bot
```

## Що робить скрипт зараз

- запускається як нескінченний процес;
- пише JSON-логи з кожним циклом;
- коректно завершується на `SIGINT`/`SIGTERM`;
- опційно може пінгувати публічний endpoint Bybit (`/v5/market/time`).

Основний файл: `src/bot.js`.
