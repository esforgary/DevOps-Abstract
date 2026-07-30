import { callout, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'network-osi',
  title: 'Модель OSI',
  summary: '7 уровней сети: от кабеля и VLAN до HTTP, DNS, TLS и приложения.',
  blocks: [
    paragraph(
      'Зачем DevOps модель OSI',
      'Модель OSI нужна не для зубрежки, а чтобы диагностировать проблемы слоями. Если сайт не открывается, не надо сразу лезть в приложение: сначала проверить физическое подключение, VLAN/MAC, IP/маршрут, порт TCP/UDP, DNS/TLS/HTTP и только потом код сервиса. Так быстрее находится место поломки.'
    ),
    dataTable(
      '7 уровней OSI',
      [
        { key: 'layer', label: 'Уровень' },
        { key: 'name', label: 'Название' },
        { key: 'what', label: 'Что происходит' },
        { key: 'examples', label: 'Примеры' },
        { key: 'debug', label: 'Как проверять' }
      ],
      [
        {
          layer: 'L1',
          name: 'Physical / Физический',
          what: 'Сигнал, кабель, оптика, питание, линк, скорость порта.',
          examples: 'UTP, SFP, Wi-Fi radio, link up/down, CRC errors.',
          debug: 'Проверить кабель, порт, индикаторы, speed/duplex, ошибки интерфейса.'
        },
        {
          layer: 'L2',
          name: 'Data Link / Канальный',
          what: 'MAC-адреса, Ethernet-кадры, VLAN, trunk/access, STP.',
          examples: 'MAC table, ARP рядом с L3, VLAN 10/20, switch port.',
          debug: 'Смотреть VLAN порта, MAC-таблицу, STP, PVID, trunk allowed VLAN.'
        },
        {
          layer: 'L3',
          name: 'Network / Сетевой',
          what: 'IP-адреса, подсети, маршруты, gateway, ICMP.',
          examples: 'IPv4/IPv6, CIDR, routing table, static route, OSPF/BGP.',
          debug: 'ip addr, ip route, ping, traceroute, проверка gateway и маршрутов.'
        },
        {
          layer: 'L4',
          name: 'Transport / Транспортный',
          what: 'TCP/UDP, порты, соединения, handshake, timeout, reset.',
          examples: 'TCP 22/80/443/5432, UDP 53/123/5060.',
          debug: 'ss, nc, telnet, tcpdump, проверка открыт ли нужный порт.'
        },
        {
          layer: 'L5',
          name: 'Session / Сеансовый',
          what: 'Сессии и удержание соединения между сторонами.',
          examples: 'VPN sessions, SIP session, long-lived TCP, reconnect.',
          debug: 'Смотреть таймауты, keepalive, VPN/SIP-сессии, сбросы соединений.'
        },
        {
          layer: 'L6',
          name: 'Presentation / Представления',
          what: 'Шифрование, кодировки, сериализация, формат данных.',
          examples: 'TLS, certificates, JSON, compression, encoding.',
          debug: 'openssl s_client, проверка сертификата, SNI, цепочки доверия и формата ответа.'
        },
        {
          layer: 'L7',
          name: 'Application / Прикладной',
          what: 'Протокол приложения и бизнес-ответ сервиса.',
          examples: 'HTTP, DNS, SSH, SMTP, gRPC, health-check endpoint.',
          debug: 'curl, dig, логи приложения, HTTP-коды, заголовки, body, auth.'
        }
      ]
    ),
    list('Как применять OSI при диагностике', [
      {
        title: 'Сначала доказать, что есть физика и линк',
        text: 'Если порт down, кабель поврежден, SFP не подходит или Wi-Fi-клиент не подключился, верхние уровни бессмысленно смотреть. Симптомы L1: нет link, много CRC/errors, порт постоянно flapping, устройство не видно вообще.'
      },
      {
        title: 'Потом проверить VLAN и соседство',
        text: 'Если устройство подключено не в ту VLAN или trunk не пропускает нужный VLAN, IP может быть правильным, но трафик не дойдет. Симптомы L2: DHCP не выдает адрес, MAC не появляется на ожидаемом порту, ARP не резолвится.'
      },
      {
        title: 'Дальше IP и маршруты',
        text: 'На L3 важно, чтобы адрес, маска, gateway и route были согласованы. Частая ошибка: неправильная маска, нет default gateway, отсутствует маршрут между VLAN или asymmetric routing.'
      },
      {
        title: 'Потом порты и firewall',
        text: 'Если ping идет, но приложение не открывается, смотреть L4: слушает ли сервис нужный порт, не режет ли firewall, не отвечает ли порт reset/timeout. Тут помогают ss, nc, nmap, firewall logs.'
      },
      {
        title: 'В конце DNS, TLS, HTTP и приложение',
        text: 'Если порт открыт, но сайт не работает, проверять DNS-имя, сертификат, SNI, HTTP-код, reverse proxy, upstream и логи приложения. 502/504 чаще уже верхние уровни, а не кабель или VLAN.'
      }
    ]),
    table('Команды проверки по уровням OSI', [
      {
        command: 'ip link show',
        meaning: 'Показывает состояние интерфейсов: UP/DOWN, MTU, MAC.',
        example: 'L1/L2: понять, поднят ли сетевой интерфейс.',
        note: 'Проверка линка',
        result: '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    link/ether 52:54:00:12:34:56'
      },
      {
        command: 'ip neigh',
        meaning: 'Показывает ARP/neighbor table.',
        example: 'L2/L3: понять, видит ли хост MAC соседнего gateway.',
        note: 'Проверка ARP',
        result: '192.168.10.1 dev eth0 lladdr aa:bb:cc:dd:ee:ff REACHABLE'
      },
      {
        command: 'ip route',
        meaning: 'Показывает маршруты и default gateway.',
        example: 'L3: проверить, куда пойдет трафик до сети или интернета.',
        note: 'Проверка маршрутов',
        result: 'default via 192.168.10.1 dev eth0\n192.168.10.0/24 dev eth0 proto kernel scope link'
      },
      {
        command: 'nc -vz 192.168.20.10 443',
        meaning: 'Проверяет TCP-подключение к конкретному порту.',
        example: 'L4: понять, открыт ли порт и не режет ли firewall.',
        note: 'Проверка порта',
        result: 'Connection to 192.168.20.10 443 port [tcp/https] succeeded!'
      },
      {
        command: 'dig app.example.com',
        meaning: 'Проверяет DNS-ответ.',
        example: 'L7: понять, куда резолвится домен.',
        note: 'Проверка DNS',
        result: 'app.example.com. 300 IN A 203.0.113.15'
      },
      {
        command: 'openssl s_client -connect app.example.com:443 -servername app.example.com',
        meaning: 'Проверяет TLS handshake и сертификат.',
        example: 'L6/L7: когда браузер ругается на сертификат или HTTPS не открывается.',
        note: 'Проверка TLS',
        result: 'Verify return code: 0 (ok)\nsubject=CN = app.example.com'
      },
      {
        command: 'curl -I https://app.example.com/health',
        meaning: 'Проверяет HTTP-ответ приложения.',
        example: 'L7: увидеть статус, редирект, proxy-ошибку или health-check.',
        note: 'Проверка HTTP',
        result: 'HTTP/2 200\ncontent-type: application/json'
      }
    ]),
    callout(
      'Короткий ответ для собеседования',
      'OSI - это способ разложить сетевую проблему по уровням: физика, канальный уровень, IP-маршрутизация, TCP/UDP-порт, сессия, TLS/формат данных и приложение. Практический порядок диагностики идет снизу вверх: link, VLAN, IP/route, port/firewall, DNS/TLS/HTTP, потом логи приложения.',
      'success'
    )
  ]
}
