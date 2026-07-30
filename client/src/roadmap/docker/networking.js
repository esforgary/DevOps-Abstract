import { dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'docker-networking',
  title: 'Сеть',
  summary: 'bridge, host, none, overlay, macvlan, порты, DNS и docker network.',
  blocks: [
    paragraph(
      'Как работает сеть в Docker',
      'По умолчанию контейнер получает отдельный network namespace, виртуальный интерфейс и IP в docker bridge-сети. Контейнеры в одной user-defined bridge network видят друг друга по DNS-имени контейнера или service name в Compose. Доступ с хоста наружу обычно делается через публикацию портов.'
    ),
    dataTable(
      'Типы Docker-сетей',
      [
        { key: 'type', label: 'Тип' },
        { key: 'meaning', label: 'Как работает' },
        { key: 'when', label: 'Когда использовать' }
      ],
      [
        {
          type: 'bridge',
          meaning: 'Изолированная L2-сеть на одном Docker host через virtual bridge и NAT.',
          when: 'Обычный локальный запуск контейнеров и Compose на одной машине.'
        },
        {
          type: 'host',
          meaning: 'Контейнер использует network namespace хоста без отдельного IP.',
          when: 'Нужна максимальная простота или производительность, но изоляция сети уменьшается.'
        },
        {
          type: 'none',
          meaning: 'Контейнер запускается без сетевого интерфейса, кроме loopback.',
          when: 'Полная изоляция сети или специальные batch-задачи.'
        },
        {
          type: 'overlay',
          meaning: 'Сеть поверх нескольких Docker hosts, обычно в Docker Swarm.',
          when: 'Связь контейнеров между разными нодами.'
        },
        {
          type: 'macvlan',
          meaning: 'Контейнер получает MAC и выглядит как отдельное устройство в физической сети.',
          when: 'Нужно подключить контейнер напрямую к LAN, например для legacy-сервисов.'
        }
      ]
    ),
    list('Что помнить про Docker network', [
      {
        title: 'localhost внутри контейнера',
        text: 'localhost внутри контейнера указывает на сам контейнер, а не на хост и не на соседний контейнер. Для связи между сервисами в Compose используется имя сервиса, например postgres:5432.'
      },
      {
        title: 'Публикация портов',
        text: '-p 8080:80 означает: порт 8080 на хосте прокидывается в порт 80 контейнера. Если публикации нет, сервис может работать внутри сети Docker, но быть недоступным снаружи.'
      },
      {
        title: 'DNS внутри Docker',
        text: 'User-defined bridge и Compose дают встроенный DNS. Контейнеры обращаются друг к другу по имени, а не по случайному IP. Это удобнее и стабильнее.'
      },
      {
        title: 'Firewall и NAT',
        text: 'Docker добавляет правила iptables/nftables для NAT и публикации портов. При проблемах доступа важно проверять docker network inspect, published ports, firewall хоста и правила FORWARD.'
      }
    ]),
    table('Команды Docker network', [
      {
        command: 'docker network ls',
        meaning: 'Показывает Docker-сети.',
        example: 'Проверка bridge, host, none и сетей Compose.',
        note: 'Список сетей',
        result: 'NETWORK ID   NAME      DRIVER\n1a2b3c4d     bridge    bridge\n7e8f9a0b     host      host\n9b8c7d6e     app_net   bridge'
      },
      {
        command: 'docker network create app-net',
        meaning: 'Создает user-defined bridge network.',
        example: 'Отдельная сеть для app, postgres и redis.',
        note: 'Создание bridge',
        result: 'f2d7c9b1a0e4'
      },
      {
        command: 'docker run -d --name app --network app-net app:1.0.0',
        meaning: 'Запускает контейнер в конкретной Docker-сети.',
        example: 'Подключение приложения к сети с базой и redis.',
        note: 'Run in network',
        result: '91a2b4c7d8e9'
      },
      {
        command: 'docker network inspect app-net',
        meaning: 'Показывает настройки сети и подключенные контейнеры.',
        example: 'Проверка IP контейнера и DNS-имени в сети.',
        note: 'Inspect network',
        result: '"Name": "app-net"\n"Driver": "bridge"\n"Containers": {"91a2b4c": {"Name": "app", "IPv4Address": "172.20.0.2/16"}}'
      },
      {
        command: 'docker run --network host nginx',
        meaning: 'Запускает контейнер в сетевом namespace хоста.',
        example: 'Тест сервиса без bridge/NAT, только если понятны риски.',
        note: 'Host network',
        result: 'nginx started with host networking'
      },
      {
        command: 'docker run --network none alpine ip addr',
        meaning: 'Запускает контейнер без внешней сети.',
        example: 'Проверка полной сетевой изоляции.',
        note: 'No network',
        result: '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536'
      },
      {
        command: 'docker port app',
        meaning: 'Показывает опубликованные порты контейнера.',
        example: 'Проверка, какой порт хоста ведет в контейнер.',
        note: 'Published ports',
        result: '3000/tcp -> 0.0.0.0:8080\n3000/tcp -> [::]:8080'
      }
    ])
  ]
}
