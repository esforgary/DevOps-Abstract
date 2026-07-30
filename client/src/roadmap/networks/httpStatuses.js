import { callout, dataTable, paragraph } from '../helpers'

export default {
  id: 'network-http-statuses',
  title: 'HTTP-статусы',
  summary: '200, 3xx, 4xx, 500, 502, 503, 504 и смысл для диагностики.',
  blocks: [
    paragraph(
      'Зачем выносить статусы отдельно',
      'HTTP-статус - быстрый ориентир для диагностики. Он не говорит всю причину, но показывает направление: запрос успешен, нужен редирект, проблема на стороне клиента/прав/маршрута или ошибка на сервере, proxy, ingress, load balancer либо upstream.'
    ),
    dataTable(
      'Классы HTTP-статусов',
      [
        { key: 'class', label: 'Класс' },
        { key: 'meaning', label: 'Смысл' },
        { key: 'devops', label: 'Что проверять DevOps' }
      ],
      [
        {
          class: '1xx Informational',
          meaning: 'Промежуточная информация: запрос принят, обработка продолжается.',
          devops: 'Редко встречается в обычной диагностике. Может быть полезно при WebSocket, proxy и нестандартных клиентах.'
        },
        {
          class: '2xx Success',
          meaning: 'Запрос успешно обработан.',
          devops: 'Проверить, что статус действительно ожидаемый: health-check может требовать 200/204, API может отдавать 201 при создании.'
        },
        {
          class: '3xx Redirection',
          meaning: 'Клиента нужно перенаправить на другой URL или использовать кеш.',
          devops: 'Проверять цепочку редиректов, Location header, HTTP -> HTTPS, www/non-www, бесконечные редиректы.'
        },
        {
          class: '4xx Client Error',
          meaning: 'Сервер считает, что проблема в запросе, правах, маршруте или лимитах клиента.',
          devops: 'Проверять URL/path, auth, токен, headers, WAF, ingress rules, body size, rate limit.'
        },
        {
          class: '5xx Server Error',
          meaning: 'Проблема на серверной стороне: приложение, proxy, gateway, upstream или зависимость.',
          devops: 'Проверять логи приложения/proxy, backend health, порты, DNS upstream, timeouts, ресурсы, deploy.'
        }
      ]
    ),
    dataTable(
      'Частые HTTP-коды',
      [
        { key: 'code', label: 'Код' },
        { key: 'name', label: 'Название' },
        { key: 'meaning', label: 'Что означает' },
        { key: 'check', label: 'Как диагностировать' }
      ],
      [
        {
          code: '200',
          name: 'OK',
          meaning: 'Запрос успешен, сервер вернул ответ.',
          check: 'Проверить, что тело ответа и заголовки соответствуют ожиданию, а не просто есть любой 200.'
        },
        {
          code: '201',
          name: 'Created',
          meaning: 'Ресурс создан, часто после POST.',
          check: 'Проверить Location header, запись в БД и идемпотентность повторного запроса.'
        },
        {
          code: '204',
          name: 'No Content',
          meaning: 'Запрос успешен, тела ответа нет.',
          check: 'Нормально для health-check, DELETE или update endpoint, если клиент не ждет body.'
        },
        {
          code: '301',
          name: 'Moved Permanently',
          meaning: 'Постоянный редирект.',
          check: 'Проверить Location, правила Nginx/Ingress/CDN, отсутствие лишнего hop-а.'
        },
        {
          code: '302',
          name: 'Found',
          meaning: 'Временный редирект.',
          check: 'Проверить auth flow, redirect URI, балансировщик и приложение.'
        },
        {
          code: '304',
          name: 'Not Modified',
          meaning: 'Кеш клиента может использовать старую версию.',
          check: 'Проверить cache-control, ETag, Last-Modified и CDN cache.'
        },
        {
          code: '400',
          name: 'Bad Request',
          meaning: 'Запрос некорректен: формат, параметры, headers или body.',
          check: 'Сравнить curl/Postman запрос с ожидаемым API contract, проверить logs и validation errors.'
        },
        {
          code: '401',
          name: 'Unauthorized',
          meaning: 'Не пройдена аутентификация.',
          check: 'Проверить token/cookie/basic auth, истечение токена, auth proxy, clock skew.'
        },
        {
          code: '403',
          name: 'Forbidden',
          meaning: 'Пользователь распознан, но доступ запрещен.',
          check: 'Проверить роли, ACL, WAF, IP allowlist, security policy, S3/bucket policy.'
        },
        {
          code: '404',
          name: 'Not Found',
          meaning: 'Маршрут или ресурс не найден.',
          check: 'Проверить path, rewrite rules, ingress pathType, base URL, наличие файла/endpoint.'
        },
        {
          code: '408',
          name: 'Request Timeout',
          meaning: 'Сервер не дождался полного запроса от клиента.',
          check: 'Проверить сеть клиента, proxy timeout, slow upload, keepalive и limits.'
        },
        {
          code: '409',
          name: 'Conflict',
          meaning: 'Конфликт состояния ресурса.',
          check: 'Проверить версию объекта, конкурентные изменения, миграции и idempotency key.'
        },
        {
          code: '413',
          name: 'Payload Too Large',
          meaning: 'Тело запроса больше допустимого лимита.',
          check: 'Проверить client_max_body_size в Nginx, ingress annotations, app limit и CDN/WAF.'
        },
        {
          code: '429',
          name: 'Too Many Requests',
          meaning: 'Сработал rate limit.',
          check: 'Проверить лимиты API gateway, WAF, ingress, Nginx/HAProxy, Retry-After header.'
        },
        {
          code: '500',
          name: 'Internal Server Error',
          meaning: 'Приложение или серверная логика упали с общей ошибкой.',
          check: 'Смотреть application logs, stack trace, последние deploy, env, зависимости, БД и очереди.'
        },
        {
          code: '501',
          name: 'Not Implemented',
          meaning: 'Сервер не поддерживает метод или функциональность.',
          check: 'Проверить HTTP method, proxy method restrictions, версию приложения.'
        },
        {
          code: '502',
          name: 'Bad Gateway',
          meaning: 'Proxy/load balancer получил неправильный или невозможный ответ от upstream.',
          check: 'Проверить upstream host:port, протокол HTTP/HTTPS, backend process, error.log, health checks.'
        },
        {
          code: '503',
          name: 'Service Unavailable',
          meaning: 'Сервис временно недоступен: нет healthy backend-ов, maintenance, overload.',
          check: 'Проверить deployment replicas, readiness, maintenance mode, pool backends, ресурсы и autoscaling.'
        },
        {
          code: '504',
          name: 'Gateway Timeout',
          meaning: 'Gateway/proxy не дождался ответа от upstream.',
          check: 'Проверить latency backend-а, зависшие запросы, proxy_read_timeout, connect timeout, БД и внешние API.'
        }
      ]
    ),
    callout(
      'Ответ на вопросах',
      'Удобная формула: сначала назвать класс кода, потом объяснить конкретный код, затем сказать, где искать причину. Например: 502 - это 5xx, проблема между proxy и upstream; проверяются backend health, порт, protocol mismatch и логи proxy.',
      'success'
    )
  ]
}
