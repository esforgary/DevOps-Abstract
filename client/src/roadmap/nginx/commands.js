import { callout, code, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'nginx-commands',
  title: 'Команды',
  summary: 'nginx -t, nginx -T, reload, virtual host check, logs, ports и готовые конфиги.',
  blocks: [
    paragraph(
      'Зачем DevOps-у Nginx',
      'Nginx часто стоит на входе в приложение: принимает HTTP/HTTPS, отдает статику, проксирует API в backend, завершает TLS, добавляет headers, ограничивает размер запроса и помогает балансировать трафик. Поэтому его стоит знать отдельно, а не только как пример в Docker или балансировщиках.'
    ),

    callout(
      'Фокус',
      'Главное в Nginx - понимать путь запроса через server -> location -> proxy_pass/upstream и уметь проверить итоговый конфиг, логи, TLS, headers, body limits и timeouts.',
      'info'
    ),

    list('Что знать перед командами', [
      {
        title: 'nginx.conf и conf.d',
        text: 'Основной конфиг обычно лежит в /etc/nginx/nginx.conf, а сайты подключаются через include из conf.d или sites-enabled. При диагностике важен не один файл, а итоговый конфиг после всех include.'
      },
      {
        title: 'Context',
        text: 'Директивы живут в контекстах: main, events, http, server, location, upstream. Ошибка контекста - частая причина failed nginx -t.'
      },
      {
        title: 'server',
        text: 'server описывает virtual host: listen, server_name, TLS certificates, access/error logs и набор location rules.'
      },
      {
        title: 'location',
        text: 'location выбирает правило по URI. Важно понимать prefix match, exact match, regex match и приоритеты. Неверный location часто дает 404, неправильный proxy_pass или обход нужного правила.'
      },
      {
        title: 'upstream',
        text: 'upstream задает группу backend-ов. Можно указывать несколько servers, weight, backup, keepalive. Для Kubernetes чаще upstream задается через Service/Ingress, но логика backend pool остается такой же.'
      },
      {
        title: 'proxy_pass',
        text: 'proxy_pass отправляет запрос в backend. Важно различать proxy_pass с slash и без slash, потому что это меняет URI, который получает приложение.'
      },
      {
        title: 'Headers',
        text: 'Для backend-а часто нужны Host, X-Real-IP, X-Forwarded-For, X-Forwarded-Proto и X-Request-ID. Без них приложение может неверно строить redirect, audit и client IP.'
      },
      {
        title: 'TLS termination',
        text: 'Nginx может завершать HTTPS: принимать TLS от клиента и проксировать дальше по HTTP или HTTPS. Проверяются certificate, key, chain, SNI, protocols, ciphers и redirect HTTP -> HTTPS.'
      },
      {
        title: 'Static files',
        text: 'Nginx хорошо отдает статику через root/alias, index, try_files, cache headers и gzip/brotli. Важно не путать root и alias.'
      },
      {
        title: 'Logs',
        text: 'Access log показывает каждый запрос: status, upstream_status, request_time, upstream_response_time, request_id. Error log показывает failed upstream, permission denied, TLS errors и проблемы reload.'
      },
      {
        title: 'Timeouts',
        text: 'proxy_connect_timeout, proxy_read_timeout и proxy_send_timeout влияют на 502/504 и долгие запросы. Увеличение timeout не лечит медленную базу или зависший backend, а только меняет симптом.'
      },
      {
        title: 'Limits',
        text: 'client_max_body_size влияет на 413. limit_req и limit_conn помогают ограничивать частоту запросов и соединения. Лимиты должны соответствовать приложению и gateway/CDN.'
      }
    ]),

    dataTable(
      'Главные директивы',
      [
        { key: 'directive', label: 'Директива' },
        { key: 'purpose', label: 'Зачем нужна' },
        { key: 'risk', label: 'Частая ошибка' }
      ],
      [
        {
          directive: 'listen',
          purpose: 'Порт и адрес, на котором Nginx принимает запросы.',
          risk: 'Порт занят или слушает только localhost вместо 0.0.0.0.'
        },
        {
          directive: 'server_name',
          purpose: 'Virtual host по Host header.',
          risk: 'Запрос попадает в default_server из-за неверного имени.'
        },
        {
          directive: 'location',
          purpose: 'Маршрутизация по URI.',
          risk: 'Неверный приоритет location или regex ломает route.'
        },
        {
          directive: 'proxy_pass',
          purpose: 'Проксирование запроса в backend.',
          risk: 'Slash в конце меняет URI неожиданным образом.'
        },
        {
          directive: 'proxy_set_header',
          purpose: 'Передача важных headers в backend.',
          risk: 'Backend не знает реальный Host, client IP или protocol.'
        },
        {
          directive: 'try_files',
          purpose: 'Поиск файла или fallback для SPA.',
          risk: 'SPA routes возвращают 404 без fallback на index.html.'
        },
        {
          directive: 'client_max_body_size',
          purpose: 'Максимальный размер request body.',
          risk: 'Upload получает 413 при слишком маленьком лимите.'
        },
        {
          directive: 'proxy_read_timeout',
          purpose: 'Сколько ждать ответ upstream.',
          risk: 'Длинный отчет падает 504 или слишком долго держит соединение.'
        },
        {
          directive: 'access_log / error_log',
          purpose: 'Логи запросов и ошибок.',
          risk: 'Без request_id и upstream timings сложно диагностировать 502/504.'
        }
      ]
    ),

    table('Команды Nginx', [
      {
        command: 'sudo nginx -t',
        meaning: 'Проверяет синтаксис конфигурации.',
        example: 'Перед каждым reload.',
        note: 'Config test',
        result: 'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful'
      },
      {
        command: 'sudo nginx -T',
        meaning: 'Показывает итоговый конфиг со всеми include.',
        example: 'Поиск реального server/location/proxy_pass.',
        note: 'Effective config',
        result: '# configuration file /etc/nginx/nginx.conf:\nhttp {\n  include /etc/nginx/conf.d/*.conf;\n}'
      },
      {
        command: 'sudo systemctl reload nginx',
        meaning: 'Мягко перечитывает конфиг.',
        example: 'После успешного nginx -t.',
        note: 'Reload',
        result: 'nginx.service reloaded successfully'
      },
      {
        command: 'curl -I -H "Host: app.example.com" http://127.0.0.1',
        meaning: 'Проверяет virtual host локально.',
        example: 'Когда DNS еще не указывает на сервер.',
        note: 'Virtual host',
        result: 'HTTP/1.1 200 OK\nServer: nginx'
      },
      {
        command: 'tail -f /var/log/nginx/access.log /var/log/nginx/error.log',
        meaning: 'Показывает запросы и ошибки Nginx.',
        example: 'Диагностика 413, 499, 502, 504, TLS и upstream.',
        note: 'Logs',
        result: 'GET /api/orders 502 upstream_status=502 request_time=0.003\nconnect() failed (111: Connection refused) while connecting to upstream'
      },
      {
        command: 'ss -tulpn | grep nginx',
        meaning: 'Показывает, какие порты слушает Nginx.',
        example: 'Проверка listen 80/443.',
        note: 'Ports',
        result: 'tcp LISTEN 0 511 0.0.0.0:443 users:(("nginx",pid=1270))'
      }
    ]),

    code(
      'Reverse proxy для API',
      `upstream api_backend {
  server 127.0.0.1:3000;
  keepalive 32;
}

server {
  listen 80;
  server_name api.example.com;

  access_log /var/log/nginx/api.access.log;
  error_log  /var/log/nginx/api.error.log warn;

  location / {
    proxy_pass http://api_backend;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Request-ID $request_id;
  }
}`
    ),

    code(
      'Static + SPA fallback',
      `server {
  listen 80;
  server_name app.example.com;

  root /var/www/app;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /assets/ {
    expires 7d;
    add_header Cache-Control "public, immutable";
  }
}`
    ),

    code(
      'Upload limit и timeouts',
      `server {
  listen 443 ssl;
  server_name api.example.com;

  client_max_body_size 25m;
  proxy_connect_timeout 5s;
  proxy_send_timeout 60s;
  proxy_read_timeout 60s;

  location /api/ {
    proxy_pass http://api_backend/;
  }
}`
    )
  ]
}
