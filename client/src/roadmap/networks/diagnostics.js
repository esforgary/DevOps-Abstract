import { list, table } from '../helpers'

export default {
  id: 'network-diagnostics',
  title: 'Диагностика',
  summary: 'ping, traceroute/mtr, netstat/ss, telnet/curl, nc, nmap, tcpdump, wireshark, iftop и iptables.',
  blocks: [
    list('Как выбирать утилиту', [
      {
        title: 'Сначала доступность и маршрут',
        text: 'ping показывает базовую IP-доступность, traceroute и mtr показывают путь до цели и потери на маршруте. Если ICMP запрещен, дополнительно проверяется конкретный TCP-порт через nc или telnet.'
      },
      {
        title: 'Потом порты и сервисы',
        text: 'ss и netstat показывают, что слушает локальная машина. nc, telnet и nmap проверяют доступность порта снаружи. Так отделяется проблема приложения от проблемы firewall, routing или bind-address.'
      },
      {
        title: 'Затем пакеты и трафик',
        text: 'tcpdump и Wireshark нужны, когда обычные проверки не объясняют проблему: видно SYN/SYN-ACK/RST, DNS-запросы, TLS handshake, ARP, retransmits и реальные адреса источника/назначения.'
      },
      {
        title: 'Отдельно нагрузка и правила',
        text: 'iftop помогает увидеть, кто потребляет сеть на интерфейсе. iptables больше относится к настройке firewall, но для диагностики важно смотреть правила, счетчики и порядок цепочек.'
      }
    ]),
    table('Утилиты траблшутинга в Linux', [
      {
        command: 'ping -c 4 8.8.8.8',
        meaning: 'Проверяет ICMP-доступность и packet loss.',
        example: 'Быстрая проверка, есть ли базовый IP-доступ наружу.',
        note: 'ICMP reachability',
        result: '4 packets transmitted, 4 received, 0% packet loss\nrtt min/avg/max = 12.1/13.4/15.0 ms'
      },
      {
        command: 'traceroute 8.8.8.8',
        meaning: 'Показывает hop-by-hop маршрут до адреса.',
        example: 'Поиск места, где теряется маршрут или появляется большая задержка.',
        note: 'Route path',
        result: '1  192.168.10.1  0.8 ms\n2  10.10.0.1     2.3 ms\n3  8.8.8.8       18.4 ms'
      },
      {
        command: 'mtr -rw 8.8.8.8',
        meaning: 'Совмещает ping и traceroute, показывает потери и latency по hop-ам.',
        example: 'Когда проблема плавающая и нужен короткий отчет по маршруту.',
        note: 'Route loss report',
        result: 'HOST: laptop  Loss%  Snt  Last  Avg\n1. 192.168.10.1 0.0% 10 0.8 0.9\n2. 10.10.0.1    0.0% 10 2.1 2.4'
      },
      {
        command: 'ss -tulpn',
        meaning: 'Показывает слушающие TCP/UDP-порты и процессы.',
        example: 'Проверка, слушает ли сервис нужный порт локально.',
        note: 'Listening sockets',
        result: 'tcp LISTEN 0 128 0.0.0.0:22 users:(("sshd",pid=740))\ntcp LISTEN 0 511 0.0.0.0:80 users:(("nginx",pid=1270))'
      },
      {
        command: 'netstat -tulpn',
        meaning: 'Старый аналог ss для просмотра портов и процессов.',
        example: 'На старых системах, где ss недоступен или привычнее netstat.',
        note: 'Legacy sockets',
        result: 'Proto Local Address  State   PID/Program\ntcp   0.0.0.0:22     LISTEN  740/sshd\ntcp   0.0.0.0:80     LISTEN  1270/nginx'
      },
      {
        command: 'telnet example.com 443',
        meaning: 'Проверяет, открывается ли TCP-соединение к host:port.',
        example: 'Быстрая проверка TCP-порта, если nc нет под рукой.',
        note: 'TCP port check',
        result: 'Trying 93.184.216.34...\nConnected to example.com.\nEscape character is \'^]\'.'
      },
      {
        command: 'nc -vz example.com 443',
        meaning: 'Проверяет TCP-порт без ручного telnet-сеанса.',
        example: 'Проверка доступа к web, SSH, базе, Redis или внутреннему API.',
        note: 'Netcat TCP check',
        result: 'Connection to example.com 443 port [tcp/https] succeeded!'
      },
      {
        command: 'curl -I https://example.com',
        meaning: 'Показывает заголовки HTTP-ответа.',
        example: 'Проверка статуса, редиректов, server header и cache header.',
        note: 'HTTP headers',
        result: 'HTTP/2 200\ncontent-type: text/html\ncache-control: max-age=604800\nlast-modified: Thu, 17 Oct 2019 07:18:26 GMT'
      },
      {
        command: 'dig example.com',
        meaning: 'Проверяет DNS-ответ.',
        example: 'Проверка, куда указывает домен и какой TTL у записи.',
        note: 'DNS answer',
        result: 'example.com.      86400   IN   A      93.184.216.34\nexample.com.      86400   IN   AAAA   2606:2800:220:1:248:1893:25c8:1946'
      },
      {
        command: 'nmap -sV -p 22,80,443 192.168.10.50',
        meaning: 'Сканирует порты и пытается определить версии сервисов.',
        example: 'Проверка, какие сервисы реально торчат на сервере или устройстве.',
        note: 'Port scan',
        result: 'PORT    STATE SERVICE VERSION\n22/tcp  open  ssh     OpenSSH\n80/tcp  open  http    nginx\n443/tcp open  https   nginx'
      },
      {
        command: 'tcpdump -ni eth0 host 192.168.10.10 and port 443',
        meaning: 'Показывает пакеты на интерфейсе по фильтру.',
        example: 'Проверка, приходят ли SYN, ответы backend-а, RST, retransmits или TLS traffic.',
        note: 'Packet capture',
        result: 'IP 192.168.10.25.52144 > 192.168.10.10.443: Flags [S]\nIP 192.168.10.10.443 > 192.168.10.25.52144: Flags [S.]'
      },
      {
        command: 'tcpdump -ni eth0 -w issue.pcap',
        meaning: 'Записывает трафик в pcap для Wireshark.',
        example: 'Когда нужно разобрать пакетный дамп визуально: TCP handshake, DNS, TLS, retransmits.',
        note: 'Wireshark capture',
        result: 'listening on eth0, link-type EN10MB\n42 packets captured\n42 packets received by filter'
      },
      {
        command: 'iftop -i eth0',
        meaning: 'Показывает активных потребителей трафика на интерфейсе.',
        example: 'Поиск узла, который забивает канал или внезапно много качает.',
        note: 'Bandwidth usage',
        result: '192.168.10.25 => 93.184.216.34  1.20Mb  1.10Mb  980Kb\nTX: 1.28Mb  RX: 240Kb  TOTAL: 1.52Mb'
      },
      {
        command: 'iptables -L -n -v',
        meaning: 'Показывает firewall-правила, счетчики пакетов и порядок цепочек.',
        example: 'Проверка, не режет ли Linux firewall нужный трафик.',
        note: 'Firewall rules',
        result: 'Chain INPUT (policy DROP)\npkts bytes target prot opt in out source destination\n120  7200 ACCEPT tcp -- * * 0.0.0.0/0 0.0.0.0/0 tcp dpt:22'
      }
    ])
  ]
}
