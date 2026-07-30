import { callout, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'network-production-errors',
  title: 'HTTP/API и production-ошибки',
  summary: 'Практическая диагностика API, 4xx/5xx, proxy, upstream, timeout, TLS, auth и rate limit.',
  blocks: [
    paragraph(
      'Зачем нужен отдельный блок',
      'HTTP-статусы дают словарь ошибок, а этот параграф показывает рабочий порядок разбора production-проблемы. Фокус здесь не на запоминании всех кодов, а на цепочке: клиент -> DNS -> TLS -> CDN/LB -> Nginx/Ingress -> приложение -> зависимости.'
    ),

    callout(
      'Правило диагностики',
      'Один HTTP-код не является причиной. 502, 504, 401 или 429 - это симптом. Причина находится через headers, request id, access logs, error logs, upstream status, metrics, deploy diff и состояние зависимостей.',
      'warning'
    ),

    list('Оглавление production-ошибок', [
      {
        title: 'Request path',
        text: 'Для разбора API-инцидента сначала фиксируется путь запроса: домен, DNS, TLS, CDN/WAF, load balancer, reverse proxy, ingress, service, pod/process, база, cache, queue и внешние API.'
      },
      {
        title: 'Headers',
        text: 'Заголовки помогают понять маршрут и контекст: Host, Authorization, Content-Type, X-Request-ID, X-Forwarded-For, X-Forwarded-Proto, Location, Retry-After, Cache-Control.'
      },
      {
        title: '4xx',
        text: 'Коды 4xx чаще связаны с запросом, auth, маршрутом, лимитами или WAF. DevOps проверяет не только приложение, но и ingress rules, rewrite, body size, rate limit, CORS и identity provider.'
      },
      {
        title: '5xx',
        text: 'Коды 5xx чаще связаны с приложением, proxy, upstream, зависимостью, ресурсами или деплоем. Важно отделять ошибку proxy от ошибки backend-а по upstream_status и логам.'
      },
      {
        title: 'Timeout',
        text: 'Timeout может быть на клиенте, CDN, load balancer, Nginx, ingress, приложении, базе или внешнем API. Нужно знать, какой timeout сработал: connect, read, send, upstream, idle или request timeout.'
      },
      {
        title: 'TLS',
        text: 'TLS-проблемы часто выглядят как ошибка браузера или невозможность подключиться. Проверяются срок сертификата, цепочка, SAN, SNI, protocol/cipher, место TLS termination и редиректы HTTP/HTTPS.'
      },
      {
        title: 'CORS',
        text: 'CORS - браузерная политика доступа. Ошибка CORS не всегда означает, что API недоступен: curl может работать, а браузер блокирует ответ из-за Access-Control-* headers.'
      },
      {
        title: 'Rate limit',
        text: '429 или резкие отказы могут идти от API gateway, Nginx, ingress, WAF, приложения или внешнего API. Проверяются лимиты, ключ клиента, IP, Retry-After и всплеск трафика.'
      },
      {
        title: 'Cache',
        text: 'CDN, browser cache и proxy cache могут отдавать старый ответ, 304, stale content или кешировать ошибку. Проверяются Cache-Control, ETag, Age, Via, X-Cache и purge/invalidation.'
      },
      {
        title: 'Request id',
        text: 'Request id связывает один запрос между proxy, приложением, worker-ом, очередью и базой. Без request id поиск причины превращается в ручное сопоставление времени.'
      }
    ]),

    dataTable(
      'Частые production-симптомы',
      [
        { key: 'symptom', label: 'Симптом' },
        { key: 'likely', label: 'Частая причина' },
        { key: 'checks', label: 'Проверки' }
      ],
      [
        {
          symptom: '401 Unauthorized',
          likely: 'Нет токена, токен истек, неверный issuer/audience, clock skew.',
          checks: 'Authorization header, cookie, IDP logs, app logs, время на сервере.'
        },
        {
          symptom: '403 Forbidden',
          likely: 'Пользователь есть, но нет прав, IP не в allowlist, WAF/RBAC запретил доступ.',
          checks: 'Roles/claims, RBAC/IAM, WAF logs, ingress annotations, app authorization logs.'
        },
        {
          symptom: '404 Not Found',
          likely: 'Неверный path, rewrite, ingress pathType, base URL, route в приложении.',
          checks: 'curl с Host header, nginx -T, ingress rules, app routes, access logs.'
        },
        {
          symptom: '413 Payload Too Large',
          likely: 'Размер body больше лимита proxy/ingress/app.',
          checks: 'client_max_body_size, ingress proxy-body-size, app upload limit, CDN/WAF limit.'
        },
        {
          symptom: '429 Too Many Requests',
          likely: 'Rate limit на gateway, WAF, ingress, Nginx, приложении или внешнем API.',
          checks: 'Retry-After, rate limit counters, client IP/key, всплеск трафика.'
        },
        {
          symptom: '499 Client Closed Request',
          likely: 'Клиент закрыл соединение до ответа, часто из-за долгой обработки.',
          checks: 'Nginx access logs, request_time, upstream_response_time, client timeout.'
        },
        {
          symptom: '500 Internal Server Error',
          likely: 'Ошибка приложения, exception, миграция, env, dependency failure.',
          checks: 'App logs, release diff, env vars, DB/cache/queue health, traces.'
        },
        {
          symptom: '502 Bad Gateway',
          likely: 'Proxy не получил корректный ответ от upstream.',
          checks: 'Upstream host/port, service endpoints, pod readiness, connection refused, Nginx error log.'
        },
        {
          symptom: '503 Service Unavailable',
          likely: 'Нет готовых backend-ов, maintenance, overload, circuit breaker.',
          checks: 'Endpoints, readiness, rollout, HPA, resource pressure, LB health checks.'
        },
        {
          symptom: '504 Gateway Timeout',
          likely: 'Proxy дождался timeout от upstream.',
          checks: 'proxy_read_timeout, upstream latency, DB locks, external API, app thread pool.'
        }
      ]
    ),

    table('Команды диагностики HTTP/API', [
      {
        command: 'curl -v -H "Host: api.example.com" https://203.0.113.10/health',
        meaning: 'Проверяет конкретный endpoint с нужным Host header.',
        example: 'Когда DNS еще не переключен или нужно обойти CDN.',
        note: 'Host header',
        result: '* SSL connection using TLSv1.3\n> Host: api.example.com\n< HTTP/2 200'
      },
      {
        command: 'curl -s -o /dev/null -w "%{http_code} %{time_total}\\n" https://api.example.com/health',
        meaning: 'Показывает HTTP-код и полное время запроса.',
        example: 'Быстрая проверка статуса и latency.',
        note: 'Status latency',
        result: '200 0.184'
      },
      {
        command: 'curl -I -L http://api.example.com',
        meaning: 'Показывает цепочку редиректов.',
        example: 'Диагностика HTTP -> HTTPS, www/non-www и бесконечных редиректов.',
        note: 'Redirects',
        result: 'HTTP/1.1 301 Moved Permanently\nLocation: https://api.example.com/\n\nHTTP/2 200'
      },
      {
        command: 'openssl s_client -connect api.example.com:443 -servername api.example.com',
        meaning: 'Проверяет TLS handshake, SNI и сертификат.',
        example: 'Когда браузер или клиент ругается на TLS.',
        note: 'TLS check',
        result: 'Verify return code: 0 (ok)\nsubject=CN = api.example.com'
      },
      {
        command: 'tail -f /var/log/nginx/access.log /var/log/nginx/error.log',
        meaning: 'Смотрит access/error logs proxy в реальном времени.',
        example: 'Разбор 502/504/499 и upstream ошибок.',
        note: 'Proxy logs',
        result: 'GET /api/orders 504 upstream_response_time=60.001 request_id=req-42'
      },
      {
        command: 'kubectl get endpoints api -n app',
        meaning: 'Показывает, есть ли готовые backend endpoints за Service.',
        example: '503/502 через Kubernetes Service или Ingress.',
        note: 'Endpoints',
        result: 'NAME ENDPOINTS\napi  10.42.1.17:3000,10.42.2.21:3000'
      }
    ]),

    practiceGuide('Разбор API-инцидента', [
      {
        title: 'Локализовать слой проблемы',
        goal: 'Понять, где ломается запрос: сеть, TLS, proxy, приложение или зависимость.',
        steps: [
          {
            title: 'Факт и границы',
            text: 'Зафиксировать affected endpoint, время начала, процент ошибок, регионы/клиенты и последний deploy. Нужен один воспроизводимый curl-запрос.',
            commands: ['curl -v https://api.example.com/health']
          },
          {
            title: 'DNS и TLS',
            text: 'Проверить DNS-ответ, TLS handshake, SNI и сертификат. Если TLS не проходит, до приложения запрос не дошел.',
            commands: ['dig api.example.com', 'openssl s_client -connect api.example.com:443 -servername api.example.com']
          },
          {
            title: 'Proxy',
            text: 'В access log найти request id, status, upstream_status, request_time и upstream_response_time. Это показывает, ответил ли backend и сколько времени занял запрос.',
          },
          {
            title: 'Backend',
            text: 'Проверить endpoints, readiness, rollout, app logs и зависимость, с которой связан request id.',
            commands: ['kubectl rollout status deployment/api -n app', 'kubectl logs deployment/api -n app --tail=100']
          },
          {
            title: 'Решение',
            text: 'Если причина в релизе, применить rollback. Если причина в зависимости, включить деградационный режим, увеличить timeout только после понимания bottleneck или восстановить зависимость.',
            result: 'Причина привязана к конкретному слою и подтверждена логами/метриками.'
          }
        ],
        check: 'Итог: известен слой отказа, есть временное восстановление и план окончательного исправления.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Почему 502 не всегда ошибка приложения?',
        text: '502 означает, что gateway/proxy получил некорректный ответ от upstream или не смог с ним нормально поговорить. Причина может быть в неготовом Pod-е, неверном upstream, connection refused, сброшенном соединении, TLS между proxy и backend или падении приложения.'
      },
      {
        title: 'Чем 502 отличается от 504?',
        text: '502 - плохой или невозможный ответ от upstream. 504 - gateway дождался timeout от upstream. При 502 чаще проверяются доступность backend-а и корректность ответа, при 504 - latency, timeouts, зависшие запросы и зависимости.'
      },
      {
        title: 'Что такое 499?',
        text: '499 - не стандартный HTTP-код, который часто пишет Nginx, когда клиент закрыл соединение до ответа сервера. Это может быть клиентский timeout, долгий backend, медленная сеть или пользователь закрыл страницу.'
      },
      {
        title: 'Как понять, где сработал rate limit?',
        text: 'Проверяются headers, Retry-After, логи WAF/CDN/API gateway/Nginx/app, ключ клиента, IP и счетчики лимитов. Один и тот же 429 может прийти с разных слоев.'
      }
    ])
  ]
}
