import { dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'network-protocols',
  title: 'Протоколы',
  summary: 'TCP/UDP, ICMP, HTTP, DNS, TLS/SSL, SSH и ARP.',
  blocks: [
    paragraph(
      'Куда углубляться',
      'В сетях важно связать протокол с уровнем OSI и реальной диагностикой. Особое внимание: L3 отвечает за IP и маршруты, L4 за TCP/UDP и порты, L7 за HTTP, DNS, SSH и поведение приложения.'
    ),
    list('Оглавление протоколов', [
      {
        title: 'TCP/UDP',
        text: 'TCP нужен для надежного соединения: handshake, порядок пакетов, повторная передача, контроль потока. UDP проще: нет гарантии доставки и соединения, зато меньше задержка. Для DevOps важно понимать, почему HTTP/SSH/PostgreSQL обычно TCP, а DNS, NTP, VoIP и часть service discovery часто используют UDP.'
      },
      {
        title: 'ICMP',
        text: 'ICMP нужен для служебных сетевых сообщений: echo request/reply, destination unreachable, time exceeded. ping и traceroute опираются на ICMP или похожие ответы. Если ICMP запрещен, это не всегда означает, что сервис недоступен: TCP-порт может работать.'
      },
      {
        title: 'HTTP',
        text: 'HTTP описывает запросы и ответы приложения: методы, статусы, заголовки, body, cookies, cache, redirects. Для диагностики важны коды 2xx/3xx/4xx/5xx, Host header, X-Forwarded-* заголовки и понимание, где именно возникает 502/504.'
      },
      {
        title: 'DNS',
        text: 'DNS превращает имя в адрес или другой ресурс: A/AAAA, CNAME, MX, TXT, NS, SRV. Ошибка DNS часто выглядит как падение сайта, хотя приложение работает. Важны TTL, кеш resolver-ов, authoritative DNS и split-horizon DNS внутри компаний.'
      },
      {
        title: 'TLS/SSL',
        text: 'TLS шифрует соединение и подтверждает домен сертификатом. SSL - старое название семейства технологий, в работе обычно используется TLS. Проверяются срок сертификата, цепочка доверия, SNI, SAN, protocol/cipher и место завершения TLS: LB, ingress, Nginx, HAProxy или приложение.'
      },
      {
        title: 'SSH',
        text: 'SSH дает безопасный удаленный доступ, туннели и копирование файлов. Нужно понимать ключи, known_hosts, агента, права на ~/.ssh, запрет password/root login, ProxyJump, port forwarding и базовую диагностику через ssh -v.'
      },
      {
        title: 'ARP',
        text: 'ARP связывает IPv4-адрес с MAC-адресом в локальной сети. Если ARP не резолвится, устройство может быть в другой VLAN, выключено, иметь конфликт IP или быть недоступно на L2. Для IPv6 похожую роль выполняет Neighbor Discovery.'
      }
    ]),
    dataTable(
      'Протоколы по уровням OSI',
      [
        { key: 'protocol', label: 'Протокол' },
        { key: 'layer', label: 'Уровень' },
        { key: 'what', label: 'Что делает' },
        { key: 'where', label: 'Где встречается' },
        { key: 'check', label: 'Как проверить' }
      ],
      [
        {
          protocol: 'ARP',
          layer: 'L2/L3',
          what: 'Находит MAC-адрес по IPv4 внутри одной L2-сети.',
          where: 'LAN, VLAN, gateway, серверы в одной подсети.',
          check: 'ip neigh show, arp -a, MAC-table на свиче.'
        },
        {
          protocol: 'ICMP',
          layer: 'L3',
          what: 'Передает служебные сообщения сети и ошибки доставки.',
          where: 'ping, traceroute, проверка reachability и MTU.',
          check: 'ping, traceroute, tcpdump icmp.'
        },
        {
          protocol: 'TCP',
          layer: 'L4',
          what: 'Дает надежное соединение с подтверждениями и порядком байтов.',
          where: 'HTTP/HTTPS, SSH, базы данных, очереди, API.',
          check: 'ss, nc -vz, telnet, tcpdump tcp.'
        },
        {
          protocol: 'UDP',
          layer: 'L4',
          what: 'Передает датаграммы без установки соединения и гарантий доставки.',
          where: 'DNS, NTP, VoIP, streaming, service discovery.',
          check: 'dig, nc -vu, tcpdump udp.'
        },
        {
          protocol: 'DNS',
          layer: 'L7',
          what: 'Резолвит домены в адреса и другие DNS-записи.',
          where: 'Домены приложений, CDN, ingress, service discovery.',
          check: 'dig, nslookup, resolvectl.'
        },
        {
          protocol: 'HTTP',
          layer: 'L7',
          what: 'Описывает web/API запросы, статусы, заголовки и тело ответа.',
          where: 'Сайты, REST API, health-check, reverse proxy.',
          check: 'curl -I, curl -v, access/error logs.'
        },
        {
          protocol: 'TLS/SSL',
          layer: 'L6/L7',
          what: 'Шифрует соединение и подтверждает домен сертификатом.',
          where: 'HTTPS, gRPC over TLS, secure ingress, load balancer.',
          check: 'openssl s_client, curl -vI, браузерный certificate viewer.'
        },
        {
          protocol: 'SSH',
          layer: 'L7',
          what: 'Дает защищенный shell, туннели и передачу файлов.',
          where: 'Администрирование Linux, git over SSH, bastion, scp/rsync.',
          check: 'ssh -v, journalctl -u ssh, /var/log/auth.log.'
        }
      ]
    ),
    table('Команды проверки протоколов', [
      {
        command: 'ip neigh show',
        meaning: 'Показывает ARP/neighbor table.',
        example: 'Проверка, виден ли gateway или соседний сервер на L2.',
        note: 'ARP',
        result: '192.168.10.1 dev eth0 lladdr 52:54:00:12:34:56 REACHABLE'
      },
      {
        command: 'ping -c 4 8.8.8.8',
        meaning: 'Проверяет ICMP-доступность IP.',
        example: 'Быстрая проверка маршрута до внешнего адреса.',
        note: 'ICMP',
        result: '4 packets transmitted, 4 received, 0% packet loss'
      },
      {
        command: 'nc -vz example.com 443',
        meaning: 'Проверяет TCP-соединение к порту.',
        example: 'Проверка, открыт ли порт приложения, базы или proxy.',
        note: 'TCP',
        result: 'Connection to example.com 443 port [tcp/https] succeeded!'
      },
      {
        command: 'dig example.com A',
        meaning: 'Проверяет DNS A-запись.',
        example: 'Проверка, куда указывает домен.',
        note: 'DNS',
        result: 'example.com.  300  IN  A  93.184.216.34'
      },
      {
        command: 'curl -I https://example.com',
        meaning: 'Показывает HTTP-статус и заголовки.',
        example: 'Проверка web/API ответа без загрузки body.',
        note: 'HTTP',
        result: 'HTTP/2 200\ncontent-type: text/html'
      },
      {
        command: 'openssl s_client -connect example.com:443 -servername example.com',
        meaning: 'Проверяет TLS handshake, SNI и сертификат.',
        example: 'Диагностика ошибки сертификата или HTTPS.',
        note: 'TLS',
        result: 'Verify return code: 0 (ok)\nsubject=CN = example.com'
      },
      {
        command: 'ssh -v deploy@example.com',
        meaning: 'Показывает подробный процесс SSH-подключения.',
        example: 'Поиск причины отказа ключа, known_hosts или auth.',
        note: 'SSH',
        result: 'debug1: Offering public key: ~/.ssh/id_ed25519\ndebug1: Authentication succeeded (publickey).'
      }
    ])
  ]
}
