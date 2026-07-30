import { list } from '../helpers'

export default {
  id: 'nginx-interviews',
  title: 'Вопросы',
  summary: 'Reverse proxy, server/location, proxy_pass, upstream, TLS, 413, 502/504 и безопасный reload.',
  blocks: [
    list('Вопросы для самопроверки', [
      {
        title: 'Что такое reverse proxy?',
        text: 'Reverse proxy принимает запросы клиентов и передает их backend-ам. Он скрывает backend-адреса, централизует TLS, headers, routing, лимиты, логи и иногда cache. Для DevOps это частая входная точка в приложение.'
      },
      {
        title: 'Что такое server и location?',
        text: 'server выбирает virtual host по listen/server_name. location выбирает обработчик внутри server по URI. Неверный server_name или location часто приводит к 404, неправильному proxy_pass или попаданию в default server.'
      },
      {
        title: 'Что важно в proxy_pass?',
        text: 'proxy_pass задает backend. Slash в конце влияет на переписывание URI. Также нужны корректные Host и X-Forwarded-* headers, timeouts и проверка upstream доступности.'
      },
      {
        title: 'Что такое upstream?',
        text: 'upstream - группа backend-серверов, куда Nginx отправляет запросы. В нем можно задавать несколько servers, weight, backup и keepalive. Если upstream недоступен, обычно появляются 502/504 или no live upstreams.'
      },
      {
        title: 'Почему возникает 413?',
        text: '413 возникает, когда request body больше разрешенного лимита. В Nginx это client_max_body_size, но лимит может быть еще в ingress, CDN, WAF или приложении.'
      },
      {
        title: 'Чем 502 отличается от 504?',
        text: '502 означает плохой или невозможный ответ от upstream: connection refused, reset, invalid response. 504 означает, что gateway дождался timeout от upstream. При 502 проверяются доступность и корректность backend-а, при 504 - latency и timeouts.'
      },
      {
        title: 'Что проверять при проблеме TLS?',
        text: 'Срок сертификата, цепочку доверия, SAN, SNI, private key, права на файлы, место TLS termination и редирект HTTP -> HTTPS. Для проверки подходят openssl s_client и curl -v.'
      },
      {
        title: 'Как безопасно менять конфиг Nginx?',
        text: 'Сначала правка конфига, затем nginx -t, только после этого reload. Если nginx -t не проходит, reload не выполняется. Для production полезны backup конфига, review и мониторинг ошибок после reload.'
      },
      {
        title: 'Что смотреть в access.log и error.log?',
        text: 'В access.log важны status, upstream_status, request_time, upstream_response_time, host, path и request_id. В error.log ищутся bind errors, permission denied, upstream errors, TLS errors и failed reload.'
      }
    ])
  ]
}
