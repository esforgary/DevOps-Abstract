import { callout, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'network-balancers',
  title: 'Балансировщики',
  summary: 'Load balancer, reverse proxy, upstream/backend pool, health checks, HAProxy, cloud LB и Ingress.',
  blocks: [
    paragraph(
      'Зачем нужны балансировщики',
      'Балансировщик принимает входящий трафик и распределяет его между backend-сервисами. Для DevOps это точка, где часто заканчивается TLS, проверяются health checks, добавляются заголовки, настраиваются таймауты, лимиты, sticky sessions и правила маршрутизации.'
    ),
    list('Оглавление балансировки', [
      {
        title: 'Reverse proxy',
        text: 'Reverse proxy стоит перед приложением и принимает запросы от клиентов. Он скрывает backend-адреса, централизует TLS, headers, routing и observability. Детальная практика Nginx вынесена в отдельный параграф, здесь важна общая модель балансировки.'
      },
      {
        title: 'Upstream/backend pool',
        text: 'Upstream - группа backend-серверов, между которыми распределяется трафик. Важно понимать алгоритмы round-robin, least connections, weight, backup-серверы и что происходит, когда один backend недоступен.'
      },
      {
        title: 'Health check',
        text: 'Health check определяет, можно ли отправлять трафик на backend. Проверка может быть TCP, HTTP path вроде /health, статус 200/204 или более строгая проверка тела ответа. Плохой health check приводит либо к трафику на мертвый сервис, либо к ложному выводу сервера из ротации.'
      },
      {
        title: 'TLS termination',
        text: 'TLS termination означает, что HTTPS расшифровывается на балансировщике, а дальше трафик идет к backend-у по HTTP или снова по HTTPS. Нужно знать сертификаты, SNI, цепочку доверия, редирект HTTP на HTTPS и обновление сертификатов без простоя.'
      },
      {
        title: 'Timeouts и лимиты',
        text: '502/504 часто связаны не только с приложением, но и с таймаутами proxy. Важны connect timeout, read timeout, send timeout, max connections, keepalive, размер body и лимиты rate limiting.'
      }
    ]),
    dataTable(
      'Инструменты балансировки',
      [
        { key: 'tool', label: 'Инструмент' },
        { key: 'role', label: 'Где силен' },
        { key: 'config', label: 'Что настраивать' },
        { key: 'checks', label: 'Как проверять' },
        { key: 'problems', label: 'Частые проблемы' }
      ],
      [
        {
          tool: 'HAProxy',
          role: 'Высоконагруженная L4/L7 балансировка, health checks, гибкие ACL, blue/green и canary.',
          config: 'frontend, backend, server, bind, mode tcp/http, acl, use_backend, option httpchk, timeouts.',
          checks: 'haproxy -c -f, stats page/socket, curl, nc, journalctl, backend health.',
          problems: 'Неверный mode tcp/http, backend в DOWN, не совпал Host/SNI, слишком маленькие timeouts, нет проверки health path.'
        },
        {
          tool: 'Cloud Load Balancer',
          role: 'Managed вход в облаке: L4/L7, health checks, TLS certificates, multi-AZ, public/private endpoints.',
          config: 'Listeners, target groups/backend sets, health check path, security groups/firewall, TLS policy.',
          checks: 'Cloud console/API, target health, access logs, curl, synthetic checks.',
          problems: 'Target unhealthy, неверный security group, TLS/SNI ошибка, idle timeout, неправильный health path.'
        },
        {
          tool: 'Kubernetes Ingress Controller',
          role: 'HTTP routing в Kubernetes через Ingress/Gateway API и Service endpoints.',
          config: 'Ingress rules, host/path, Service, annotations, TLS secret, controller class.',
          checks: 'kubectl describe ingress, controller logs, endpoints, curl с Host header.',
          problems: 'Нет endpoints, неверный ingress class, TLS secret отсутствует, backend service port не совпадает.'
        }
      ]
    ),
    table('Команды балансировщиков', [
      {
        command: 'sudo haproxy -c -f /etc/haproxy/haproxy.cfg',
        meaning: 'Проверяет синтаксис HAProxy-конфига.',
        example: 'Перед reload после изменения frontend/backend/acl.',
        note: 'HAProxy config test',
        result: 'Configuration file is valid'
      },
      {
        command: 'echo "show stat" | socat - /run/haproxy/admin.sock',
        meaning: 'Показывает статистику HAProxy через admin socket.',
        example: 'Проверка backend status и количества ошибок.',
        note: 'HAProxy stats',
        result: '# pxname,svname,status,scur,hrsp_5xx\napi,app-1,UP,12,0\napi,app-2,DOWN,0,7'
      },
      {
        command: 'curl -I -H "Host: app.example.com" http://127.0.0.1',
        meaning: 'Проверяет ответ входного proxy локально.',
        example: 'Когда DNS еще не переключен, но route нужно проверить.',
        note: 'Proxy request',
        result: 'HTTP/1.1 200 OK\nx-request-id: req-8f91'
      },
      {
        command: 'kubectl get ingress,svc,endpoints -n prod',
        meaning: 'Показывает Kubernetes route, Service и backend endpoints.',
        example: 'Диагностика Ingress/Service без ухода в приложение.',
        note: 'Kubernetes routing',
        result: 'ingress.networking.k8s.io/api\nservice/api ClusterIP 10.96.1.20\nendpoints/api 10.244.2.18:8080,10.244.3.21:8080'
      },
      {
        command: 'ss -tulpn | grep -E ":80|:443|:8404"',
        meaning: 'Показывает, слушает ли балансировщик нужные порты.',
        example: 'Проверка после старта HAProxy или proxy-сервиса.',
        note: 'Listening ports',
        result: 'tcp LISTEN 0 4096 0.0.0.0:443 users:(("haproxy",pid=1410))\ntcp LISTEN 0 4096 0.0.0.0:8404 users:(("haproxy",pid=1410))'
      },
      {
        command: 'journalctl -u haproxy -n 50 --no-pager',
        meaning: 'Показывает последние ошибки и события сервиса.',
        example: 'Диагностика failed reload, bind address already in use или DOWN backend.',
        note: 'Service logs',
        result: 'haproxy[1410]: Server api/app-2 is DOWN, reason: Layer7 wrong status'
      }
    ]),
    callout(
      'Фокус на вопросах',
      'На вопросах по балансировке важно объяснять путь запроса: клиент -> DNS -> балансировщик -> upstream -> приложение. Отдельно проговаривать, где завершается TLS, как проверяется backend health и почему 502/504 чаще указывают на проблему между proxy и upstream.',
      'success'
    )
  ]
}
