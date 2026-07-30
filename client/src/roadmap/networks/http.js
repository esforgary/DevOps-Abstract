import { list, paragraph, table } from '../helpers'

export default {
  id: 'network-http',
  title: 'HTTP и TLS',
  summary: 'Методы, статусы, заголовки, редиректы и сертификаты.',
  blocks: [
    paragraph(
      'Что нужно понимать',
      'DevOps часто диагностирует не код приложения, а путь запроса: клиент, DNS, TLS, балансировщик, ingress, reverse proxy, приложение и база.'
    ),
    list('Оглавление HTTP', [
      {
        title: 'HTTP-метод',
        text: 'HTTP-метод описывает намерение запроса. GET обычно читает данные и должен быть безопасным для повторов, POST создает действие или ресурс, PUT/PATCH меняют состояние, DELETE удаляет. Для DevOps это важно при проверке API, health-check, reverse proxy rules и ограничений на уровне ingress/WAF.'
      },
      {
        title: 'Статус-код',
        text: 'Статус-код — быстрый сигнал, где искать проблему. 2xx означает успех, 3xx — редирект, 4xx — проблема запроса/прав/маршрута, 5xx — проблема сервера, proxy или upstream. Например, 502 часто указывает на плохой ответ от backend, а 504 — на timeout ожидания backend.'
      },
      {
        title: 'TLS',
        text: 'TLS шифрует соединение и подтверждает домен сертификатом. DevOps должен понимать, где завершается TLS: на load balancer, ingress, nginx или приложении. Частые проблемы: истек сертификат, неверный SNI, неполная цепочка сертификатов, редирект HTTP/HTTPS настроен неправильно.'
      }
    ]),
    table('Команды HTTP', [
      {
        command: 'curl -I https://example.com',
        meaning: 'Показывает только заголовки HTTP-ответа.',
        example: 'Проверить статус, редиректы и серверные заголовки.',
        result: 'HTTP/2 200\ncontent-type: text/html\ncache-control: max-age=604800'
      },
      {
        command: 'curl -L -I http://example.com',
        meaning: 'Следует по редиректам и показывает цепочку ответов.',
        example: 'Когда HTTP должен переводить на HTTPS.',
        result: 'HTTP/1.1 301 Moved Permanently\nlocation: https://example.com/\n\nHTTP/2 200'
      },
      {
        command: 'openssl s_client -connect example.com:443 -servername example.com',
        meaning: 'Проверяет TLS-соединение и сертификат.',
        example: 'Когда браузер ругается на сертификат.',
        result: 'Verify return code: 0 (ok)\nsubject=CN = example.com\nissuer=C = US, O = Let\'s Encrypt'
      }
    ])
  ]
}
