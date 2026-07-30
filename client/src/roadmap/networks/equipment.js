import { callout, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'network-equipment',
  title: 'Настройка оборудования',
  summary: 'Серверы, роутеры, свичи, фаерволы, Wi-Fi, видеонаблюдение, IP-телефония, МФУ, NAS и UPS.',
  blocks: [
    paragraph(
      'Что DevOps может трогать в железе',
      'В небольших и средних командах DevOps часто не только пишет CI/CD и Kubernetes-манифесты, но и помогает с базовой сетевой инфраструктурой: серверы, роутеры, свичи, фаерволы, точки доступа, камеры, телефония, принтеры, NAS и UPS. Главная идея одна: дать устройству понятный IP, безопасный админ-доступ, правильную сеть/VLAN, нужные правила доступа, мониторинг, логи и резервную копию конфигурации.'
    ),
    callout(
      'Важно',
      'У разных производителей названия меню отличаются, но порядок почти всегда одинаковый: сначала доступ и бэкап текущей конфигурации, потом IP/VLAN/маршруты, потом правила безопасности, потом проверка с клиента и просмотр логов/счетчиков. На production-оборудовании всегда нужен rollback-план: как вернуть старую конфигурацию, если связь пропадет.',
      'warning'
    ),
    list('Оглавление настройки оборудования', [
      {
        title: 'Сервер',
        text: 'Базовая настройка сервера включает management-порт IPMI/iDRAC/iLO, обновление прошивок, RAID/JBOD, установку ОС, статический IP, SSH, firewall, мониторинг, NTP и резервную копию важных конфигов.'
      },
      {
        title: 'Роутер',
        text: 'Роутер соединяет локальную сеть с провайдером или другими сетями. Обычно настраивают WAN, LAN, gateway, NAT, DHCP, DNS forwarder, маршруты, VPN и базовый firewall.'
      },
      {
        title: 'Свич',
        text: 'Свич распределяет устройства по портам и VLAN. Частая задача: management IP, access-порты для рабочих мест, trunk-порты до роутера/фаервола/виртуализации, STP и описание портов.'
      },
      {
        title: 'Фаервол',
        text: 'Фаервол задает границы доступа: что можно из LAN в интернет, что можно из VPN в серверную сеть, какие сайты и ресурсы блокируются, какие порты проброшены наружу, где включено логирование.'
      },
      {
        title: 'Wi-Fi',
        text: 'В Wi-Fi обычно разделяют корпоративную и гостевую сеть, привязывают SSID к VLAN, настраивают WPA2/WPA3, каналы, мощность, роуминг и изоляцию гостей.'
      },
      {
        title: 'Видеонаблюдение',
        text: 'Камеры и NVR лучше держать в отдельной VLAN. Настраивают статические IP, NTP, поток RTSP/ONVIF, учетные записи, запись по расписанию, доступ только с нужных рабочих мест и мониторинг места на диске.'
      },
      {
        title: 'IP-телефон',
        text: 'IP-телефон регистрируется на SIP-сервере, часто живет в voice VLAN, получает настройки через DHCP option, использует NTP и QoS, а проверяется по статусу регистрации и тестовому звонку.'
      },
      {
        title: 'МФУ',
        text: 'Для МФУ важны статический IP, печать по сети, сканирование в SMB-папку или на почту через SMTP, адресная книга, ограничения доступа и отключение лишних небезопасных протоколов.'
      },
      {
        title: 'NAS',
        text: 'NAS дает сетевое хранилище через SMB/NFS/iSCSI. База: RAID/пулы, пользователи, права, snapshots, backup, уведомления, отдельная storage-сеть и мониторинг дисков.'
      },
      {
        title: 'UPS/PDU',
        text: 'UPS и PDU должны иметь management IP, SNMP, уведомления, пороги батареи/нагрузки и сценарий корректного выключения серверов при долгом отключении питания.'
      }
    ]),
    table('Команды проверки настройки', [
      {
        command: 'ping 192.168.10.1',
        meaning: 'Проверяет, отвечает ли устройство по IP.',
        example: 'После выдачи management IP роутеру, свичу, фаерволу, камере, МФУ или NAS.',
        note: 'Проверка доступности',
        result: '64 bytes from 192.168.10.1: icmp_seq=1 ttl=64 time=0.8 ms\n64 bytes from 192.168.10.1: icmp_seq=2 ttl=64 time=0.7 ms'
      },
      {
        command: 'traceroute 8.8.8.8',
        meaning: 'Показывает путь пакета до внешнего адреса.',
        example: 'Когда нужно понять, уходит ли трафик через правильный gateway.',
        note: 'Путь до интернета',
        result: '1  192.168.10.1  0.8 ms\n2  10.10.0.1     2.4 ms\n3  8.8.8.8       18.7 ms'
      },
      {
        command: 'ip route',
        meaning: 'Показывает маршруты на Linux-клиенте или сервере.',
        example: 'Проверить default gateway и маршруты до VLAN/серверных подсетей.',
        note: 'Таблица маршрутов',
        result: 'default via 192.168.10.1 dev eth0\n192.168.10.0/24 dev eth0 proto kernel scope link src 192.168.10.25'
      },
      {
        command: 'dig @192.168.10.1 example.com',
        meaning: 'Проверяет DNS через конкретный роутер, фаервол или DNS-сервер.',
        example: 'После настройки DNS forwarder, фильтрации доменов или локальной DNS-зоны.',
        note: 'Проверка DNS',
        result: 'example.com.  300  IN  A  93.184.216.34'
      },
      {
        command: 'curl -I https://example.com',
        meaning: 'Проверяет HTTP/TLS-доступ и статус ответа.',
        example: 'После настройки фаервола, блокировки сайта, proxy или DNS-фильтра.',
        note: 'Проверка сайта',
        result: 'HTTP/2 200\ncontent-type: text/html'
      },
      {
        command: 'nmap -sV 192.168.10.50',
        meaning: 'Показывает открытые порты и версии сервисов.',
        example: 'Проверить, что у МФУ, NAS, камеры или сервера не торчат лишние сервисы.',
        note: 'Проверка открытых портов',
        result: 'PORT    STATE SERVICE\n22/tcp  open  ssh\n80/tcp  open  http\n443/tcp open  https'
      },
      {
        command: 'snmpwalk -v2c -c monitoring 192.168.10.2 sysName.0',
        meaning: 'Проверяет, отвечает ли устройство по SNMP.',
        example: 'После подключения свича, UPS, NAS или МФУ к мониторингу.',
        note: 'SNMP-проверка',
        result: 'SNMPv2-MIB::sysName.0 = STRING: core-switch-01'
      }
    ]),
    dataTable(
      'Что фиксировать после настройки',
      [
        { key: 'field', label: 'Поле' },
        { key: 'what', label: 'Что записать' },
        { key: 'why', label: 'Зачем' }
      ],
      [
        {
          field: 'Имя и роль',
          what: 'core-router-01, access-switch-02, mfu-office-01, nvr-cctv-01.',
          why: 'Чтобы по имени сразу было понятно, что это за устройство и где оно стоит.'
        },
        {
          field: 'IP и VLAN',
          what: 'Management IP, основная VLAN, voice VLAN, guest VLAN, camera VLAN, storage VLAN.',
          why: 'Без этого сложно понять маршруты, правила фаервола и область проблемы.'
        },
        {
          field: 'Админ-доступ',
          what: 'Адрес web UI/SSH, кто имеет доступ, где лежит пароль или секрет в менеджере паролей.',
          why: 'Чтобы не терять управление устройством и не хранить пароли в заметках открытым текстом.'
        },
        {
          field: 'Правила и сервисы',
          what: 'Открытые порты, NAT, firewall rules, DHCP ranges, DNS, SMTP, SNMP, SIP.',
          why: 'Чтобы понимать, почему доступ разрешен или запрещен.'
        },
        {
          field: 'Проверка',
          what: 'Какие команды выполнялись, какой результат считается успешным, где смотреть логи.',
          why: 'Чтобы после изменения быстро доказать, что настройка работает.'
        },
        {
          field: 'Бэкап конфигурации',
          what: 'Дата, версия прошивки, файл export/backup, кто делал изменение.',
          why: 'Чтобы можно было откатиться после ошибки или восстановить устройство после замены.'
        }
      ]
    ),
    dataTable(
      'Производители, которые часто встретятся',
      [
        { key: 'vendor', label: 'Производитель' },
        { key: 'os', label: 'Где обычно настраивать' },
        { key: 'common', label: 'Что обычно настраивают' },
        { key: 'verify', label: 'Как увидеть результат' }
      ],
      [
        {
          vendor: 'MikroTik',
          os: 'RouterOS, WinBox, WebFig, SSH/CLI.',
          common: 'WAN/LAN, DHCP, NAT masquerade, firewall filter, address-list, VLAN, VPN, DNS static/sinkhole, export/backup.',
          verify: '/ip address print, /ip route print, /ip firewall filter print stats, /log print, ping/curl с клиента.'
        },
        {
          vendor: 'Cisco',
          os: 'IOS, IOS XE, Small Business web UI, иногда controller.',
          common: 'VLAN, access/trunk, ACL, NAT, SSH, DHCP, routing, save running-config, show-команды.',
          verify: 'show ip interface brief, show vlan brief, show interfaces trunk, show access-lists, show logging.'
        },
        {
          vendor: 'TP-Link',
          os: 'Omada Controller, JetStream web UI/CLI, SOHO web UI.',
          common: 'WAN/LAN, DHCP, VLAN, ACL, guest Wi-Fi, URL filtering, NAT, port forwarding, config backup.',
          verify: 'Controller status, DHCP clients, VLAN/Port config, System Log, ping/dig/curl/nmap с клиента.'
        },
        {
          vendor: 'D-Link',
          os: 'DGS/DES web UI/CLI, DIR web UI.',
          common: 'Management IP, 802.1Q VLAN, PVID, trunk/access, ACL, DHCP, NAT, URL/domain filter, save config.',
          verify: 'show vlan, show config, port status, log, DHCP leases, ping/curl/nmap с клиента.'
        },
        {
          vendor: 'Huawei',
          os: 'VRP CLI, web management, eSight/iMaster/NCE в больших сетях.',
          common: 'VLAN batch, access/trunk/hybrid ports, ACL, traffic-filter, SSH stelnet, static route, SNMP, save.',
          verify: 'display ip interface brief, display vlan, display port vlan, display acl, display logbuffer.'
        }
      ]
    ),
    practiceGuide('Практика по производителям', [
      {
        title: 'MikroTik',
        goal: 'Базово настроить MikroTik RouterOS: backup, админ-доступ, WAN/LAN, DHCP, NAT, firewall, блокировка ресурсов и проверка счетчиков.',
        steps: [
          {
            title: 'Сделать backup и export',
            text: 'Перед изменениями сохранить бинарный backup и текстовый export. Backup удобен для полного восстановления на похожем устройстве, export удобен для просмотра и переноса логики руками.',
            commands: ['/system backup save name=before-change', '/export file=before-change', '/file print'],
            result: 'В Files появились before-change.backup и before-change.rsc.',
            verify: 'Скачать оба файла с устройства и подписать дату изменения.'
          },
          {
            title: 'Задать имя устройства и админ-доступ',
            text: 'Назвать роутер по роли, создать личного администратора, отключить лишние сервисы и ограничить WinBox/SSH только management-сетью.',
            commands: [
              '/system identity set name=mt-core-01',
              '/user add name=netadmin group=full password=STRONG_PASSWORD',
              '/ip service disable telnet,ftp,www',
              '/ip service set ssh address=192.168.100.0/24',
              '/ip service set winbox address=192.168.100.0/24',
              '/ip service print'
            ],
            result: 'Telnet/FTP/HTTP выключены, SSH и WinBox доступны только из management VLAN.',
            verify: 'Из обычной пользовательской сети WinBox/SSH не открываются, из management-сети открываются.'
          },
          {
            title: 'Поднять WAN, LAN, DHCP и NAT',
            text: 'Типовой малый офис: ether1 смотрит в провайдера, bridge-lan объединяет LAN-порты, DHCP раздает адреса, NAT выпускает клиентов в интернет.',
            commands: [
              '/ip dhcp-client add interface=ether1 disabled=no',
              '/interface bridge add name=bridge-lan',
              '/interface bridge port add bridge=bridge-lan interface=ether2',
              '/interface bridge port add bridge=bridge-lan interface=ether3',
              '/ip address add address=192.168.10.1/24 interface=bridge-lan',
              '/ip pool add name=lan-pool ranges=192.168.10.100-192.168.10.200',
              '/ip dhcp-server add name=dhcp-lan interface=bridge-lan address-pool=lan-pool disabled=no',
              '/ip dhcp-server network add address=192.168.10.0/24 gateway=192.168.10.1 dns-server=192.168.10.1',
              '/ip firewall nat add chain=srcnat out-interface=ether1 action=masquerade'
            ],
            result: 'Клиенты получают IP из 192.168.10.0/24 и выходят в интернет через NAT.',
            verify: '/ip dhcp-server lease print показывает клиентов, /ip firewall nat print stats показывает растущий счетчик masquerade.'
          },
          {
            title: 'Сделать базовый firewall',
            text: 'Минимум: разрешить established/related, отбрасывать invalid, разрешить управление только из management, закрыть вход с WAN, forward делать только по явным правилам. На живом роутере порядок правил критичен.',
            commands: [
              '/ip firewall filter add chain=input connection-state=established,related action=accept',
              '/ip firewall filter add chain=input connection-state=invalid action=drop',
              '/ip firewall filter add chain=input src-address=192.168.100.0/24 protocol=tcp dst-port=22,8291 action=accept comment=management',
              '/ip firewall filter add chain=input in-interface=ether1 action=drop comment=drop-wan-input',
              '/ip firewall filter print stats'
            ],
            result: 'Вход с WAN закрыт, управление разрешено только из management-сети.',
            verify: 'С WAN или обычной LAN админка недоступна, из management доступ работает.'
          },
          {
            title: 'Заблокировать сайт или ресурс',
            text: 'Для IP-ресурса использовать address-list и drop в forward. Для домена можно сделать DNS sinkhole через static DNS или L7/SNI-фильтрацию, но HTTPS/CDN часто меняют адреса, поэтому надежнее DNS/web-filter на отдельном шлюзе или firewall с UTM.',
            commands: [
              '/ip firewall address-list add list=blocked-resources address=203.0.113.10 comment=blocked-example',
              '/ip firewall filter add chain=forward dst-address-list=blocked-resources action=drop comment=block-resource',
              '/ip dns static add name=bad.example address=0.0.0.0 comment=dns-sinkhole',
              '/ip firewall filter print stats where comment=block-resource',
              '/log print'
            ],
            result: 'Клиент не открывает заблокированный ресурс, счетчик правила block-resource растет.',
            verify: 'С клиента выполнить curl -I https://bad.example и dig @192.168.10.1 bad.example. В RouterOS проверить stats и logs.'
          }
        ],
        check: 'MikroTik готов, если есть backup/export, управление ограничено, DHCP/NAT работают, firewall закрывает вход с WAN, блокировка ресурса проверена с клиента и видна в счетчиках.'
      },
      {
        title: 'Cisco',
        goal: 'Базово настроить Cisco IOS/IOS XE: hostname, SSH, VLAN, access/trunk, NAT/ACL, блокировку ресурса и show-проверки.',
        steps: [
          {
            title: 'Сохранить текущий конфиг и зайти в режим настройки',
            text: 'На Cisco важно понимать разницу running-config и startup-config. Изменения живут в running-config и пропадут после перезагрузки, пока они не сохранены в startup-config.',
            commands: ['show running-config', 'copy running-config startup-config', 'configure terminal'],
            result: 'Есть сохраненная отправная точка, можно вносить изменения.',
            verify: 'show startup-config содержит текущую конфигурацию до изменения.'
          },
          {
            title: 'Настроить имя, пользователя и SSH',
            text: 'Для безопасного управления включить SSH, локального пользователя, доменное имя и запретить telnet на vty. На реальном устройстве лучше AAA/RADIUS/TACACS+, но локальная учетка нужна как базовый сценарий.',
            commands: [
              'hostname core-sw-01',
              'ip domain-name lab.local',
              'username netadmin privilege 15 secret STRONG_PASSWORD',
              'crypto key generate rsa modulus 2048',
              'ip ssh version 2',
              'line vty 0 4',
              'login local',
              'transport input ssh'
            ],
            result: 'Устройство принимает SSH и не принимает telnet.',
            verify: 'ssh netadmin@DEVICE_IP открывается, telnet DEVICE_IP не подключается.'
          },
          {
            title: 'Создать VLAN и access-порты',
            text: 'Создать VLAN по ролям и назначить порты конечным устройствам. Access-порт несет одну VLAN, обычно для ПК, камеры, телефона, принтера.',
            commands: [
              'vlan 10',
              'name USERS',
              'vlan 20',
              'name SERVERS',
              'interface range gigabitEthernet0/1-12',
              'switchport mode access',
              'switchport access vlan 10',
              'spanning-tree portfast',
              'show vlan brief'
            ],
            result: 'Порты 1-12 находятся в VLAN 10 USERS.',
            verify: 'Клиент на access-порту получает IP из нужной подсети.'
          },
          {
            title: 'Настроить trunk',
            text: 'Trunk нужен до роутера, фаервола, второго свича или гипервизора. Разрешать только нужные VLAN, чтобы случайно не протащить лишние сети.',
            commands: [
              'interface gigabitEthernet0/24',
              'description TRUNK_TO_ROUTER',
              'switchport mode trunk',
              'switchport trunk allowed vlan 10,20,99',
              'show interfaces trunk'
            ],
            result: 'Trunk поднят и пропускает только VLAN 10,20,99.',
            verify: 'show interfaces trunk показывает ожидаемый allowed/active VLAN list.'
          },
          {
            title: 'Настроить NAT на Cisco-роутере',
            text: 'Если это Cisco-роутер на границе, пометить WAN как outside, LAN как inside, создать ACL для внутренней подсети и включить overload NAT.',
            commands: [
              'interface gigabitEthernet0/0',
              'ip address dhcp',
              'ip nat outside',
              'interface gigabitEthernet0/1',
              'ip address 192.168.10.1 255.255.255.0',
              'ip nat inside',
              'access-list 1 permit 192.168.10.0 0.0.0.255',
              'ip nat inside source list 1 interface gigabitEthernet0/0 overload',
              'show ip nat translations'
            ],
            result: 'Клиенты LAN выходят в интернет через WAN-интерфейс.',
            verify: 'show ip nat translations показывает активные трансляции после curl/ping с клиента.'
          },
          {
            title: 'Заблокировать ресурс через ACL',
            text: 'Классическая Cisco ACL хорошо блокирует IP/подсеть/порт. Домены через обычную ACL блокировать неудобно, потому что DNS/CDN меняют адреса. Для доменной фильтрации нужен DNS-фильтр, proxy, Umbrella или firewall с L7.',
            commands: [
              'ip access-list extended BLOCK_RESOURCES',
              'deny ip any host 203.0.113.10',
              'permit ip any any',
              'interface gigabitEthernet0/1',
              'ip access-group BLOCK_RESOURCES in',
              'show access-lists BLOCK_RESOURCES'
            ],
            result: 'Трафик к 203.0.113.10 блокируется, остальные направления разрешены.',
            verify: 'С клиента ресурс не открывается, а show access-lists показывает растущий счетчик deny.'
          },
          {
            title: 'Сохранить изменения',
            text: 'После проверки сохранить running-config в startup-config. Иначе после reboot все изменения исчезнут.',
            commands: ['end', 'write memory', 'show startup-config'],
            result: 'Конфигурация сохранена.',
            verify: 'После перезагрузки hostname, VLAN, trunk, ACL и SSH остались на месте.'
          }
        ],
        check: 'Cisco готова, если SSH работает, telnet закрыт, VLAN/access/trunk настроены, ACL/NAT проверены show-командами, счетчики правил растут, конфиг сохранен.'
      },
      {
        title: 'TP-Link',
        goal: 'Базово настроить TP-Link/Omada/JetStream/SOHO: доступ, WAN/LAN, VLAN, Wi-Fi/guest, ACL/URL filtering, backup и проверку.',
        steps: [
          {
            title: 'Сделать backup и обновить учетку',
            text: 'В Omada или web UI открыть System Tools / Backup & Restore, сохранить конфиг, сменить admin-пароль, включить HTTPS/SSH где доступно и отключить remote management с WAN.',
            commands: ['Menu: System Tools -> Backup & Restore -> Backup', 'Menu: System Tools -> Administration -> Account / HTTPS / SSH'],
            result: 'Есть файл backup, дефолтный пароль не работает, управление с WAN закрыто.',
            verify: 'curl -k https://DEVICE_IP открывает UI из management-сети, с guest/WAN UI недоступен.'
          },
          {
            title: 'Настроить WAN/LAN/DHCP',
            text: 'На роутерах TP-Link настроить Internet/WAN: DHCP/static/PPPoE. В LAN указать IP шлюза, DHCP pool, DNS, reservation для серверов, МФУ, камер и сетевого оборудования.',
            commands: ['Menu: Network -> Internet/WAN', 'Menu: Network -> LAN/DHCP Server', 'ipconfig /all', 'dig @ROUTER_IP example.com'],
            result: 'Клиент получает IP, gateway и DNS, интернет открывается.',
            verify: 'В Clients/DHCP leases виден клиент, curl -I https://example.com возвращает HTTP-ответ.'
          },
          {
            title: 'Настроить VLAN на Omada/JetStream',
            text: 'В Omada создать Wired Networks / LAN с VLAN ID. На JetStream включить 802.1Q VLAN, назначить untagged/access порты и tagged/trunk uplink. PVID access-порта должен совпадать с VLAN клиента.',
            commands: ['Menu: Settings -> Wired Networks -> LAN -> Create VLAN', 'Menu: 802.1Q VLAN -> VLAN Config / Port Config / PVID Config'],
            result: 'Порты и SSID привязаны к нужным VLAN.',
            verify: 'Клиент в users/guest/camera VLAN получает адрес из своей подсети, trunk пропускает нужные VLAN.'
          },
          {
            title: 'Настроить гостевой Wi-Fi',
            text: 'Для гостевого SSID включить guest network/client isolation, отдельную guest VLAN, лимиты скорости при необходимости и запрет доступа в LAN через ACL.',
            commands: ['Menu: Wireless Networks -> Create SSID -> Guest Network', 'Menu: Gateway ACL -> Deny Guest to LAN', 'ping LAN_GATEWAY', 'curl -I https://example.com'],
            result: 'Гости ходят в интернет, но не видят внутренние сети.',
            verify: 'Из guest Wi-Fi пинг LAN/servers не проходит, сайт в интернете открывается.'
          },
          {
            title: 'Заблокировать сайты и ресурсы',
            text: 'В Omada ищи URL Filtering, Gateway ACL, Content Filter или DNS filtering. На SOHO-моделях это может называться Access Control, Parental Controls, Website Filter. Для IP-адресов использовать ACL, для доменов - URL/DNS-фильтр.',
            commands: ['Menu: Security -> URL Filtering / Content Filter', 'Menu: Gateway ACL -> Create Rule -> Deny', 'dig @ROUTER_IP blocked.example', 'curl -I https://blocked.example'],
            result: 'Заблокированный сайт не открывается, в логах/статистике видно deny/filter event.',
            verify: 'Проверить с обычного клиента и из guest Wi-Fi. Разрешенные рабочие сайты должны продолжать открываться.'
          },
          {
            title: 'Сохранить и проверить логи',
            text: 'После изменений сохранить конфиг, экспортировать backup и посмотреть System Log/Events. В контроллере Omada изменения должны быть применены на устройство, а не только сохранены в контроллере.',
            commands: ['Menu: System -> Logs / Events', 'Menu: Backup & Restore -> Backup', 'ping ROUTER_IP', 'nmap -sV DEVICE_IP'],
            result: 'Устройство применило конфиг, логи показывают изменения и подключения клиентов.',
            verify: 'В Omada статус устройства Connected/Provisioned, нет pending или failed config.'
          }
        ],
        check: 'TP-Link готов, если backup есть, управление закрыто, клиенты получают DHCP, VLAN/SSID работают, блокировка проверена, а Omada/лог устройства показывает примененный конфиг.'
      },
      {
        title: 'D-Link',
        goal: 'Базово настроить D-Link DGS/DES/DIR: management IP, VLAN/PVID, trunk/access, ACL, URL/domain filter, save config и проверку.',
        steps: [
          {
            title: 'Сохранить конфиг и закрыть дефолтный доступ',
            text: 'В web UI или CLI сделать Save/Backup Settings, сменить пароль администратора, отключить telnet/http если есть SSH/HTTPS, ограничить управление management VLAN.',
            commands: ['Menu: Maintenance -> Save/Backup Settings', 'Menu: System -> User Accounts', 'save config', 'show config'],
            result: 'Есть backup, дефолтный пароль заменен, управление ограничено.',
            verify: 'Web UI/SSH доступны из management-сети и недоступны из guest/user VLAN.'
          },
          {
            title: 'Настроить management IP',
            text: 'На свичах D-Link указать IP interface для management VLAN, default gateway и DNS/NTP если поддерживается.',
            commands: ['Menu: System -> IP Interface', 'ping SWITCH_MGMT_IP', 'show ipif'],
            result: 'Свич отвечает по management IP.',
            verify: 'Админская машина открывает UI, обычный пользователь не открывает.'
          },
          {
            title: 'Настроить 802.1Q VLAN и PVID',
            text: 'Создать VLAN, добавить access-порты как untagged, uplink/trunk как tagged. PVID access-порта должен быть VLAN пользователя. На D-Link это часто делается в 802.1Q VLAN и Port VLAN/PVID settings.',
            commands: ['Menu: L2 Features -> VLAN -> 802.1Q VLAN', 'Menu: VLAN -> Port VLAN / PVID', 'show vlan'],
            result: 'VLAN созданы, access-порты untagged, trunk-порты tagged.',
            verify: 'Клиенты на access-портах получают адреса из нужных подсетей.'
          },
          {
            title: 'Подписать порты и проверить линк',
            text: 'Описание портов сильно помогает при авариях. Подписать uplink, серверы, камеры, телефоны, точки доступа и МФУ. Проверить speed/duplex/errors.',
            commands: ['show ports', 'show interfaces status', 'show error ports'],
            result: 'Порты подписаны, ошибки и flapping отсутствуют.',
            verify: 'По описанию понятно, куда подключен кабель, счетчики ошибок не растут.'
          },
          {
            title: 'Настроить ACL или фильтрацию',
            text: 'На L2/L3-свичах D-Link можно использовать ACL для IP/портов, на роутерах DIR чаще есть Firewall, Website Filter, URL Filter или Parental Control. IP блокировать ACL, домены - URL/DNS-фильтром.',
            commands: ['Menu: ACL -> Access Profile / CPU Interface Filtering', 'Menu: Firewall -> URL Filter / Website Filter', 'show access_profile', 'show log'],
            result: 'Нежелательный ресурс блокируется, правило видно в ACL/filter list.',
            verify: 'С клиента ресурс не открывается, а в log/counters видно срабатывание.'
          },
          {
            title: 'Сохранить running config',
            text: 'На D-Link часто нужно отдельно сохранить конфиг, иначе после reboot изменения пропадут.',
            commands: ['save config', 'reboot', 'show config'],
            result: 'Конфигурация переживает перезагрузку.',
            verify: 'После reboot management IP, VLAN, PVID, ACL и описания портов остались.'
          }
        ],
        check: 'D-Link готов, если backup есть, management IP работает, VLAN/PVID/trunk настроены, ACL или URL filter проверены, порты подписаны и save config выполнен.'
      },
      {
        title: 'Huawei',
        goal: 'Базово настроить Huawei VRP: sysname, SSH stelnet, VLAN, access/trunk, ACL, traffic-filter, SNMP, save и display-проверки.',
        steps: [
          {
            title: 'Сохранить текущий конфиг',
            text: 'На Huawei сначала посмотреть current-configuration и сохранить его. После изменения команда save записывает конфиг, иначе после перезагрузки он может потеряться.',
            commands: ['display current-configuration', 'save', 'system-view'],
            result: 'Есть текущий конфиг и точка возврата.',
            verify: 'display saved-configuration показывает сохраненную конфигурацию.'
          },
          {
            title: 'Настроить имя и SSH',
            text: 'Huawei VRP использует stelnet для SSH. Создать пользователя, включить SSH-сервер, задать права и запретить небезопасные варианты доступа.',
            commands: [
              'sysname core-sw-01',
              'stelnet server enable',
              'aaa',
              'local-user netadmin password irreversible-cipher STRONG_PASSWORD',
              'local-user netadmin privilege level 15',
              'local-user netadmin service-type ssh',
              'ssh user netadmin authentication-type password',
              'user-interface vty 0 4',
              'authentication-mode aaa',
              'protocol inbound ssh'
            ],
            result: 'SSH включен, вход идет через локального пользователя netadmin.',
            verify: 'ssh netadmin@DEVICE_IP работает, telnet не используется.'
          },
          {
            title: 'Создать VLAN и access-порты',
            text: 'На Huawei можно создать несколько VLAN через vlan batch. Access-порт получает одну VLAN через port default vlan.',
            commands: [
              'vlan batch 10 20 99',
              'interface GigabitEthernet0/0/1',
              'description USER_PC_01',
              'port link-type access',
              'port default vlan 10',
              'display vlan'
            ],
            result: 'VLAN созданы, порт пользователя находится в VLAN 10.',
            verify: 'display port vlan показывает правильную VLAN на порту.'
          },
          {
            title: 'Настроить trunk',
            text: 'Trunk-порт до роутера, фаервола, другого свича или гипервизора должен пропускать только нужные VLAN.',
            commands: [
              'interface GigabitEthernet0/0/24',
              'description TRUNK_TO_FIREWALL',
              'port link-type trunk',
              'port trunk allow-pass vlan 10 20 99',
              'display port vlan GigabitEthernet0/0/24'
            ],
            result: 'Trunk пропускает VLAN 10,20,99.',
            verify: 'На соседнем устройстве эти VLAN видны и клиенты получают IP в своих сетях.'
          },
          {
            title: 'Заблокировать ресурс через ACL',
            text: 'На Huawei ACL может применяться как traffic-filter на интерфейс или использоваться в policy. Для доменных блокировок обычная ACL не подходит, потому что она работает по IP/портам; домены лучше блокировать DNS/web-filter/firewall.',
            commands: [
              'acl number 3000',
              'rule 5 deny ip destination 203.0.113.10 0',
              'rule 100 permit ip',
              'interface GigabitEthernet0/0/1',
              'traffic-filter inbound acl 3000',
              'display acl 3000'
            ],
            result: 'Трафик к 203.0.113.10 блокируется на входе пользовательского порта.',
            verify: 'display acl 3000 показывает match-счетчики deny, клиент не открывает ресурс.'
          },
          {
            title: 'Подключить SNMP и логи',
            text: 'Для мониторинга включить SNMP read-only или SNMPv3, задать sysname/location/contact, проверить logbuffer. В больших сетях Huawei часто управляется через eSight/iMaster/NCE.',
            commands: [
              'snmp-agent',
              'snmp-agent community read cipher MONITORING_COMMUNITY',
              'snmp-agent sys-info location SERVER_ROOM',
              'display snmp-agent sys-info',
              'display logbuffer'
            ],
            result: 'Мониторинг может читать устройство по SNMP, логи доступны на устройстве.',
            verify: 'snmpwalk с сервера мониторинга возвращает sysName, display logbuffer показывает события.'
          },
          {
            title: 'Сохранить и проверить конфиг',
            text: 'После всех изменений выполнить display-проверки и save. В Huawei важно выйти из system-view или подтвердить сохранение, чтобы конфиг пережил reboot.',
            commands: ['display ip interface brief', 'display vlan', 'display acl 3000', 'save'],
            result: 'IP, VLAN и ACL видны в display-командах, конфиг сохранен.',
            verify: 'После перезагрузки display current-configuration содержит нужные изменения.'
          }
        ],
        check: 'Huawei готов, если stelnet работает, VLAN/access/trunk настроены, ACL применена и имеет счетчики, SNMP отвечает, логи читаются, save выполнен.'
      }
    ]),
    practiceGuide('Практика настройки оборудования', [
      {
        title: 'Сервер',
        goal: 'Базово подготовить физический или виртуальный сервер: management, BIOS/RAID, ОС, сеть, доступ, firewall, мониторинг и проверка.',
        steps: [
          {
            title: 'Подключить management-интерфейс',
            text: 'Если это физический сервер, сначала настроить IPMI/iDRAC/iLO: отдельный management IP, маску, gateway, DNS, NTP и сильный пароль администратора. Management-сеть лучше держать отдельно от пользовательской и серверной сети.',
            commands: ['ping 192.168.100.10', 'curl -k https://192.168.100.10'],
            result: 'Management-интерфейс отвечает по IP, web UI открывается по HTTPS.',
            verify: 'В инвентаре есть management IP, модель сервера, серийный номер и кто имеет доступ.'
          },
          {
            title: 'Проверить прошивки и базовые настройки BIOS',
            text: 'Обновить firmware только по регламенту, проверить boot mode, порядок загрузки, виртуализацию CPU, режим дисков и состояние вентиляторов/температур. Для учебной среды достаточно понимать, где это находится и как выглядит health status.',
            commands: ['ipmitool -I lanplus -H 192.168.100.10 -U admin sensor', 'ipmitool -I lanplus -H 192.168.100.10 -U admin chassis status'],
            result: 'Датчики отвечают, питание и охлаждение в норме.',
            verify: 'В web UI нет critical/warning-событий, дата/время корректные.'
          },
          {
            title: 'Настроить диски',
            text: 'Выбрать схему хранения: RAID1 для системного диска, RAID10 для производительности, RAID5/6 осторожно для емкости, JBOD для ZFS/Ceph/Storage Spaces. Важно понимать, кто отвечает за отказоустойчивость: RAID-контроллер, ОС или распределенное хранилище.',
            commands: ['lsblk', 'sudo smartctl -a /dev/sda'],
            result: 'ОС видит ожидаемые диски, SMART не показывает критичных ошибок.',
            verify: 'В документации записана схема дисков и что делать при замене накопителя.',
            warning: 'RAID не заменяет backup. RAID переживает отказ диска, но не спасает от удаления данных, шифровальщика или ошибки администратора.'
          },
          {
            title: 'Установить ОС и задать hostname',
            text: 'После установки ОС задать понятное имя сервера, обновить систему, настроить часовой пояс и NTP. Имя должно отражать роль: app-01, db-01, gitlab-runner-01, monitoring-01.',
            commands: ['sudo hostnamectl set-hostname app-01', 'timedatectl', 'sudo apt update && sudo apt upgrade -y'],
            result: 'Сервер имеет понятный hostname, время синхронизировано, пакеты обновлены.',
            verify: 'hostnamectl показывает новое имя, timedatectl показывает NTP service: active.'
          },
          {
            title: 'Настроить статический IP',
            text: 'Для сервера лучше статический IP или DHCP reservation. Указать IP, mask/CIDR, gateway, DNS и search domain. После изменения обязательно проверить подключение из второй SSH-сессии.',
            commands: ['ip addr', 'ip route', 'resolvectl status', 'ping -c 3 192.168.10.1', 'ping -c 3 8.8.8.8'],
            result: 'У сервера правильный IP, default route и DNS.',
            verify: 'С другого компьютера сервер пингуется, SSH открывается, DNS-имя резолвится.'
          },
          {
            title: 'Закрыть лишний доступ и включить firewall',
            text: 'Разрешить только нужные порты: SSH с админской/VPN-сети, HTTP/HTTPS для web-сервиса, monitoring agent только с мониторинга. Все остальное должно быть закрыто.',
            commands: ['sudo ufw allow from 192.168.50.0/24 to any port 22 proto tcp', 'sudo ufw allow 80/tcp', 'sudo ufw allow 443/tcp', 'sudo ufw enable', 'sudo ufw status verbose'],
            result: 'Firewall active, открыты только нужные порты.',
            verify: 'nmap с клиентской машины показывает только ожидаемые порты.'
          },
          {
            title: 'Подключить мониторинг и логи',
            text: 'Поставить agent или exporter, добавить сервер в систему мониторинга, включить алерты по CPU, RAM, disk, load average, доступности SSH/HTTP и системным ошибкам.',
            commands: ['systemctl status node_exporter', 'curl http://127.0.0.1:9100/metrics | head', 'journalctl -p warning -n 30'],
            result: 'Метрики отдаются, мониторинг видит сервер, алерты настроены.',
            verify: 'В dashboard видны CPU/RAM/disk/network, в алертах есть правила на disk full и service down.'
          }
        ],
        check: 'Готово, если сервер имеет понятный hostname, стабильный IP, SSH только с разрешенной сети, firewall включен, мониторинг видит метрики, а вся конфигурация записана в инвентарь.'
      },
      {
        title: 'Роутер',
        goal: 'Настроить базовый роутер: WAN, LAN, DHCP, DNS, NAT, маршруты, админ-доступ, бэкап и проверка выхода в интернет.',
        steps: [
          {
            title: 'Сохранить текущую конфигурацию',
            text: 'Перед любым изменением сделать export/backup. На роутерах ошибка в IP, NAT или firewall может отрезать доступ всем пользователям.',
            commands: ['show running-config', 'export file=before-router-change', 'backup save name=before-router-change'],
            result: 'Есть файл или текстовый export текущей конфигурации.',
            verify: 'Файл backup скачан в безопасное место, дата и причина изменения записаны.'
          },
          {
            title: 'Настроить админ-доступ',
            text: 'Сменить пароль администратора, создать личную учетку, отключить админку с WAN, разрешить управление только из management/VPN-сети. По возможности включить SSH/HTTPS вместо telnet/http.',
            commands: ['ssh admin@192.168.10.1', 'curl -k https://192.168.10.1'],
            result: 'Роутер доступен только из доверенной сети.',
            verify: 'С пользовательской сети web UI не открывается, из management-сети открывается.'
          },
          {
            title: 'Настроить WAN',
            text: 'Указать тип подключения провайдера: DHCP, static IP, PPPoE или другой. Для static IP нужны address, mask, gateway, DNS. Для PPPoE нужны логин/пароль и MTU, если провайдер требует.',
            commands: ['show interfaces wan', 'ping 8.8.8.8 source WAN'],
            result: 'WAN поднят, роутер видит gateway провайдера и пингует внешний IP.',
            verify: 'В статусе интерфейса есть link up, IP-адрес и отсутствие ошибок.'
          },
          {
            title: 'Настроить LAN и DHCP',
            text: 'Задать LAN IP, например 192.168.10.1/24, DHCP pool, gateway, DNS и lease time. Зарезервировать адреса для серверов, принтеров, камер и сетевого оборудования.',
            commands: ['ipconfig /all', 'ip addr', 'dhclient -v eth0'],
            result: 'Клиент получает IP из нужной подсети, gateway и DNS.',
            verify: 'На клиенте default gateway указывает на роутер, DNS отвечает, конфликтов адресов нет.'
          },
          {
            title: 'Включить NAT для выхода в интернет',
            text: 'Для офисной сети обычно нужен source NAT/masquerade: приватные адреса LAN выходят наружу через WAN IP. Без NAT клиенты могут видеть роутер, но не интернет.',
            commands: ['traceroute 8.8.8.8', 'curl -I https://example.com'],
            result: 'Трафик клиентов выходит через роутер, сайты открываются.',
            verify: 'На роутере растет счетчик NAT-правила, на клиенте работает ping внешнего IP и HTTP.'
          },
          {
            title: 'Добавить маршруты между подсетями',
            text: 'Если есть отдельные VLAN или VPN, добавить статические маршруты или включить маршрутизацию на L3-устройстве. Для каждой сети должно быть понятно, через какой next-hop она доступна.',
            commands: ['ip route', 'traceroute 192.168.30.10'],
            result: 'Маршрут до соседней подсети проходит через ожидаемый gateway.',
            verify: 'Клиент из LAN достучался до разрешенного сервера в другой VLAN, запрещенные сети остались недоступны.'
          },
          {
            title: 'Проверить DNS forwarder',
            text: 'Роутер часто раздает себя как DNS-сервер и пересылает запросы дальше. Проверить upstream DNS, локальные записи и кеш.',
            commands: ['dig @192.168.10.1 example.com', 'nslookup example.com 192.168.10.1'],
            result: 'DNS через роутер возвращает корректный ответ.',
            verify: 'Если DNS не работает, клиент может пинговать 8.8.8.8, но не открывает домены.'
          }
        ],
        check: 'Готово, если клиенты получают IP по DHCP, видят gateway, резолвят DNS, выходят в интернет, нужные подсети маршрутизируются, а управление роутером закрыто от WAN.'
      },
      {
        title: 'Свич',
        goal: 'Настроить управляемый свич: management IP, VLAN, access/trunk-порты, описание портов, STP, сохранение конфига и проверка.',
        steps: [
          {
            title: 'Задать management IP',
            text: 'Свичу нужен IP в management VLAN, чтобы им можно было управлять по SSH/HTTPS/SNMP. Gateway нужен, если управление будет из другой подсети.',
            commands: ['ping 192.168.100.2', 'ssh admin@192.168.100.2'],
            result: 'Свич отвечает по management IP и доступен из management-сети.',
            verify: 'Из пользовательской сети управление закрыто, из management/VPN открыто.'
          },
          {
            title: 'Создать VLAN',
            text: 'Разделить сети по назначению: users, servers, voice, cameras, guest, management. VLAN не дает всем устройствам быть в одной большой плоской сети.',
            commands: ['show vlan brief'],
            result: 'В списке видны нужные VLAN ID и имена.',
            verify: 'VLAN names понятные: 10-users, 20-servers, 30-voice, 40-cameras, 99-mgmt.'
          },
          {
            title: 'Назначить access-порты',
            text: 'Access-порт отдает одну VLAN конечному устройству: компьютер, принтер, камера, телефон без trunk. В описании порта указать кабинет/устройство.',
            commands: ['show interfaces status', 'show vlan brief'],
            result: 'Порт пользователя находится в users VLAN, порт камеры - в cameras VLAN.',
            verify: 'Клиент получает IP из правильной подсети, описание порта помогает понять, кто подключен.'
          },
          {
            title: 'Настроить trunk-порты',
            text: 'Trunk несет несколько VLAN между свичом, роутером, фаерволом, гипервизором или точкой доступа. Разрешать только нужные VLAN, не оставлять “all”, если это не осознанно.',
            commands: ['show interfaces trunk', 'show interfaces switchport'],
            result: 'На uplink/trunk виден список разрешенных VLAN.',
            verify: 'Сервер виртуализации или роутер видит нужные VLAN, лишние VLAN не проходят.'
          },
          {
            title: 'Включить защиту от петель',
            text: 'STP/RSTP помогает пережить случайно замкнутый кабель. На пользовательских портах обычно включают edge/portfast и BPDU guard, чтобы один ошибочный кабель не положил сеть.',
            commands: ['show spanning-tree', 'show spanning-tree blockedports'],
            result: 'STP включен, root bridge ожидаемый, заблокированных неожиданных портов нет.',
            verify: 'После включения пользовательского порта сеть не уходит в шторм, CPU свича не растет.'
          },
          {
            title: 'Сохранить конфигурацию',
            text: 'На многих свичах running config не переживет перезагрузку, пока ее не сохранить. После изменений обязательно save/write memory/copy running-config startup-config.',
            commands: ['copy running-config startup-config', 'write memory'],
            result: 'Конфигурация сохранена.',
            verify: 'После перезагрузки VLAN, IP и порты остались на месте.'
          }
        ],
        check: 'Готово, если management доступен только из нужной сети, VLAN созданы, access/trunk-порты подписаны, STP включен, клиенты получают IP из правильных VLAN, конфиг сохранен.'
      },
      {
        title: 'Фаервол',
        goal: 'Настроить базовую политику безопасности: зоны, allow/deny, NAT, VPN-доступ, блокировка сайтов/ресурсов, логи и проверка.',
        steps: [
          {
            title: 'Опиши зоны и подсети',
            text: 'Перед правилами зафиксировать зоны: WAN, LAN, servers, management, guest, voice, cameras, VPN. Для каждой зоны определи, кому и куда можно ходить.',
            commands: ['ip route', 'show interface', 'show address-objects'],
            result: 'Понятна карта подсетей и какие интерфейсы к ним привязаны.',
            verify: 'В конфигурации нет правил “any-any allow” без причины.'
          },
          {
            title: 'Сделать базовую модель default deny',
            text: 'Хорошая модель: запрещено все, что явно не разрешено. Сначала разрешить критичное: LAN -> internet, admin/VPN -> management, monitoring -> devices, users -> нужные сервисы.',
            commands: ['show firewall rules', 'show policy'],
            result: 'Правила идут от специфичных к общим, deny стоит ниже allow или как политика по умолчанию.',
            verify: 'Счетчики правил растут на ожидаемых allow, а лишний доступ попадает в deny/log.'
          },
          {
            title: 'Настроить NAT',
            text: 'Source NAT нужен для выхода внутренних сетей в интернет. Destination NAT/port forwarding нужен осторожно, когда внешний трафик должен попадать на внутренний сервис.',
            commands: ['show nat rules', 'curl -I https://example.com'],
            result: 'Пользователи выходят в интернет, опубликованные сервисы доступны только на нужных портах.',
            verify: 'Снаружи открыт только ожидаемый порт, например 443, а SSH/админки наружу не торчат.'
          },
          {
            title: 'Заблокировать сайты или ресурсы',
            text: 'Есть три частых способа: L3/L4 блокировка IP/подсетей/портов, DNS-фильтрация доменов и L7/web-filter по категориям или SNI. Для обычных сайтов доменная блокировка через DNS/web-filter надежнее, чем вручную блокировать IP, потому что CDN часто меняет адреса.',
            commands: [
              'dig @192.168.10.1 blocked.example',
              'curl -I https://blocked.example',
              'sudo nft list ruleset'
            ],
            result: 'DNS возвращает sinkhole/deny или curl получает timeout/403/block page, а в логах фаервола видно сработавшее правило.',
            verify: 'Проверить с обычного клиента, из guest-сети и из разрешенной admin-сети. Убедиться, что нужные рабочие сервисы не сломались.',
            warning: 'Не блокировать весь CDN или крупную подсеть без проверки: можно случайно сломать легитимные сервисы.'
          },
          {
            title: 'Включить логирование правил',
            text: 'Логи нужны не для всех правил подряд, иначе будет шум. Логировать deny, новые важные allow, VPN, публикацию наружу и блокировки сайтов.',
            commands: ['show log firewall', 'journalctl -k -n 50'],
            result: 'В логах видно source IP, destination, port, protocol, rule name и action.',
            verify: 'Когда клиент открывает заблокированный сайт, появляется запись именно нужного правила.'
          },
          {
            title: 'Проверить матрицу доступа',
            text: 'Проверять не только “работает”, но и “лишнее не работает”. Например: user VLAN не должна ходить в management, guest не должен видеть LAN, monitoring должен видеть SNMP, VPN-admin должен видеть оборудование.',
            commands: ['ping 192.168.100.2', 'nc -vz 192.168.20.10 443', 'curl -I https://internal.example.local'],
            result: 'Разрешенные направления открываются, запрещенные дают timeout/refused/blocked.',
            verify: 'Счетчики allow/deny на фаерволе совпадают с тестами.'
          },
          {
            title: 'Сохранить и подписать конфиг',
            text: 'После изменения сохранить конфигурацию, сделать backup/export и подписать, что изменилось: дата, автор, цель, номера правил, rollback.',
            commands: ['export file=firewall-after-blocking', 'show config diff'],
            result: 'Есть backup после изменения и понятно, чем он отличается от предыдущего.',
            verify: 'Если правило придется откатить, понятно, какое правило удалить или выключить.'
          }
        ],
        check: 'Готово, если нужный доступ работает, лишний доступ запрещен, блокировка сайтов проверена с клиента, в логах видны срабатывания, а конфиг сохранен и может быть откатан.'
      },
      {
        title: 'Wi-Fi',
        goal: 'Настроить точку доступа или контроллер: SSID, VLAN, безопасность, гостевую сеть, каналы, роуминг и проверку клиентов.',
        steps: [
          {
            title: 'Разделить сети по SSID',
            text: 'Обычно делают минимум два SSID: корпоративный и гостевой. Корпоративный ведет в users VLAN, гостевой - в guest VLAN без доступа к LAN.',
            commands: ['show wlan summary', 'show vlan brief'],
            result: 'SSID привязаны к правильным VLAN.',
            verify: 'Клиент в guest Wi-Fi получает IP из guest-подсети, а корпоративный клиент - из users-подсети.'
          },
          {
            title: 'Настроить безопасность',
            text: 'Для базы использовать WPA2/WPA3-Personal с сильным паролем. Для офиса лучше WPA2/WPA3-Enterprise через RADIUS, где доступ можно выдавать по пользователям.',
            commands: ['nmcli dev wifi list', 'nmcli connection show'],
            result: 'Клиент видит SSID и подключается с выбранным типом защиты.',
            verify: 'Старый слабый пароль не работает, гостевой пароль не дает доступа к внутренним серверам.'
          },
          {
            title: 'Настроить гостевую изоляцию',
            text: 'Гости должны ходить в интернет, но не видеть LAN, management, камеры, телефоны, NAS и МФУ. Это делается VLAN + firewall rules + client isolation на AP.',
            commands: ['ping 192.168.10.1', 'ping 192.168.20.10', 'curl -I https://example.com'],
            result: 'Интернет работает, внутренние адреса недоступны.',
            verify: 'Фаервол показывает deny из guest VLAN в LAN/servers/management.'
          },
          {
            title: 'Подбери каналы и мощность',
            text: 'На 2.4 GHz обычно используют каналы 1/6/11, на 5 GHz больше вариантов. Слишком высокая мощность может ухудшить роуминг: клиент цепляется за дальнюю точку, хотя рядом есть лучшая.',
            commands: ['iw dev wlan0 scan | grep -E "SSID|signal|freq"'],
            result: 'Точки не мешают друг другу настолько, насколько это возможно в помещении.',
            verify: 'У клиента стабильный сигнал, нет постоянных переподключений, скорость не падает рядом с AP.'
          },
          {
            title: 'Проверить DHCP, DNS и роуминг',
            text: 'После подключения клиент должен быстро получать IP, DNS и gateway. При перемещении между точками связь не должна надолго пропадать.',
            commands: ['ip addr', 'ip route', 'dig example.com', 'ping -c 20 192.168.10.1'],
            result: 'Клиент получает корректную сеть, DNS работает, потери при роуминге минимальны.',
            verify: 'В контроллере видно клиента, точку доступа, уровень сигнала, VLAN и скорость.'
          }
        ],
        check: 'Готово, если корпоративный и гостевой Wi-Fi разведены по VLAN, гостям закрыта внутренняя сеть, клиенты получают IP/DNS, а в контроллере видны подключения и качество сигнала.'
      },
      {
        title: 'Видеонаблюдение',
        goal: 'Базово настроить камеры и NVR: отдельная VLAN, IP, ONVIF/RTSP, запись, доступ, время, хранение и проверка.',
        steps: [
          {
            title: 'Выделить отдельную camera VLAN',
            text: 'Камеры лучше не держать в одной сети с пользователями. Им обычно нужен доступ до NVR, NTP и иногда до monitoring, но не нужен интернет и доступ в LAN.',
            commands: ['show vlan brief', 'ip route'],
            result: 'Есть отдельная подсеть для камер, например 192.168.40.0/24.',
            verify: 'Камера пингуется с NVR/management, но не доступна из guest/users VLAN.'
          },
          {
            title: 'Задать IP камер',
            text: 'Для камер удобны DHCP reservations или статические IP по понятной схеме: cam-floor-room-number. Записать место установки, MAC, IP, логин и модель.',
            commands: ['ping 192.168.40.21', 'nmap -sV 192.168.40.21'],
            result: 'Камера отвечает по IP, открыты только нужные web/RTSP/ONVIF порты.',
            verify: 'В инвентаре понятно, какая камера где находится.'
          },
          {
            title: 'Настроить время и учетные записи',
            text: 'NTP важен для расследования инцидентов: записи должны иметь правильное время. Завести отдельные учетные записи для просмотра и для администрирования.',
            commands: ['curl -I http://192.168.40.21', 'date'],
            result: 'Камера показывает корректное время, админский пароль изменен.',
            verify: 'В NVR время камеры совпадает с серверным временем.'
          },
          {
            title: 'Подключить камеру к NVR',
            text: 'Добавить камеру по ONVIF или RTSP, выбрать основной и дополнительный поток, настроить качество, FPS и расписание записи. Основной поток нужен для записи, дополнительный - для просмотра с меньшей нагрузкой.',
            commands: ['ffprobe rtsp://user:pass@192.168.40.21/stream1'],
            result: 'NVR видит поток и пишет видео.',
            verify: 'В NVR есть live-view, запись за последние минуты и нет ошибок авторизации.'
          },
          {
            title: 'Ограничить доступ фаерволом',
            text: 'Разрешить камерам ходить только к NVR/NTP/monitoring. Запретить прямой интернет, доступ в LAN и управление из пользовательских сетей.',
            commands: ['curl -I http://192.168.40.21', 'ping 8.8.8.8'],
            result: 'Из management камера доступна, из обычной сети нет, в интернет камера не ходит.',
            verify: 'В логах фаервола видно deny для лишних направлений.'
          },
          {
            title: 'Проверить хранение',
            text: 'На NVR проверить свободное место, retention, запись по движению или постоянную запись. Если диск заполнится неожиданно, записи начнут перетираться или остановятся.',
            commands: ['df -h', 'smartctl -a /dev/sda'],
            result: 'Место на диске контролируется, SMART без critical ошибок.',
            verify: 'Понятно, сколько дней хранится архив и когда придет алерт о заполнении.'
          }
        ],
        check: 'Готово, если камеры изолированы, NVR пишет видео, время корректное, доступ ограничен, место на диске мониторится, а тестовая запись открывается.'
      },
      {
        title: 'IP-телефон',
        goal: 'Настроить IP-телефон или базовую VoIP-точку: voice VLAN, SIP-аккаунт, DHCP options, NTP, QoS, регистрация и тестовый звонок.',
        steps: [
          {
            title: 'Подготовить voice VLAN',
            text: 'Телефоны лучше держать в отдельной voice VLAN. На порту свича часто настраивают data VLAN для ПК и voice VLAN для телефона, если ПК подключается через телефон.',
            commands: ['show vlan brief', 'show interfaces switchport'],
            result: 'Порт телефона имеет voice VLAN, телефон получает IP из голосовой подсети.',
            verify: 'На экране телефона или в DHCP leases виден IP из voice VLAN.'
          },
          {
            title: 'Настроить DHCP и адрес сервера телефонии',
            text: 'Телефон должен узнать gateway, DNS, NTP и адрес SIP/PBX или provisioning-сервера. Часто используют DHCP option 66/150, но это зависит от модели.',
            commands: ['show dhcp leases', 'dig pbx.local'],
            result: 'Телефон получает IP и знает, куда обращаться за конфигурацией.',
            verify: 'В логах DHCP видна выдача адреса телефону по MAC.'
          },
          {
            title: 'Ввести SIP-учетку',
            text: 'На телефоне указать SIP server/proxy, extension, username, auth password, display name и transport UDP/TCP/TLS. Пароль храни в менеджере секретов, а не в открытой заметке.',
            commands: ['tcpdump -ni any host 192.168.30.25 and port 5060'],
            result: 'Телефон отправляет REGISTER на PBX.',
            verify: 'В PBX статус extension становится Registered/Online.'
          },
          {
            title: 'Настроить время, кодеки и QoS',
            text: 'NTP нужен для логов и сертификатов. Кодеки выбирать по требованиям PBX, часто G.711/G.729/Opus. QoS/DSCP помогает голосу не задыхаться при нагрузке сети.',
            commands: ['show mls qos interface', 'tcpdump -vv -ni any host 192.168.30.25'],
            result: 'Голосовой трафик маркируется и проходит через сеть.',
            verify: 'Во время звонка нет потерь/роботизации, jitter в норме.'
          },
          {
            title: 'Сделать тестовый звонок',
            text: 'Проверить исходящий, входящий, перевод вызова, удержание и звонок на внутренний номер. Если есть NAT, проверить односторонний звук: это частая VoIP-проблема.',
            commands: ['sngrep', 'tcpdump -ni any udp portrange 10000-20000'],
            result: 'SIP registration успешна, RTP-трафик идет в обе стороны.',
            verify: 'На PBX виден call established, звук есть у обеих сторон.'
          }
        ],
        check: 'Готово, если телефон получил IP из voice VLAN, зарегистрировался на PBX, время верное, тестовый звонок проходит, а в логах видны SIP/RTP без ошибок.'
      },
      {
        title: 'МФУ',
        goal: 'Настроить сетевой принтер/МФУ: IP, печать, сканирование в папку/почту, доступы, SMTP/SMB, SNMP и проверку.',
        steps: [
          {
            title: 'Назначить постоянный IP',
            text: 'Для МФУ лучше DHCP reservation: устройство получает один и тот же IP, но адрес управляется централизованно. Записать MAC, модель, место установки и имя.',
            commands: ['ping 192.168.10.60', 'curl -I http://192.168.10.60'],
            result: 'Web UI МФУ открывается по постоянному IP.',
            verify: 'В DHCP leases видно имя/MAC МФУ, адрес не конфликтует с другими устройствами.'
          },
          {
            title: 'Сменить пароль администратора и отключить лишнее',
            text: 'Отключить telnet, старый HTTP без необходимости, WSD/Bonjour, если они не нужны. Оставить HTTPS, печатные протоколы и SNMP только в нужных сетях.',
            commands: ['nmap -sV 192.168.10.60'],
            result: 'Открыты только ожидаемые порты: web UI, печать, SNMP при необходимости.',
            verify: 'Админка не доступна из guest VLAN, пароль по умолчанию не работает.'
          },
          {
            title: 'Настроить печать',
            text: 'Добавить принтер на print server или напрямую на рабочую станцию. Частые протоколы: IPP, LPR/LPD, RAW 9100. Для офиса лучше print server, чтобы централизованно управлять драйверами.',
            commands: ['lpstat -v', 'nc -vz 192.168.10.60 9100'],
            result: 'Порт печати доступен, очередь печати создана.',
            verify: 'Тестовая страница печатается, в очереди нет stuck jobs.'
          },
          {
            title: 'Настроить сканирование в SMB-папку',
            text: 'Создать отдельного пользователя scanner, папку scans, права только на запись/чтение нужным людям. В МФУ указать server, share, path, username, password и domain/workgroup.',
            commands: ['smbclient -L //fileserver.local -U scanner', 'smbclient //fileserver.local/scans -U scanner'],
            result: 'МФУ может положить файл в сетевую папку.',
            verify: 'Тестовый скан появился в папке, права не дают scanner читать лишние каталоги.'
          },
          {
            title: 'Настроить сканирование на почту',
            text: 'Указать SMTP-сервер, порт 587/465, TLS, логин, пароль, from address и ограничения отправки. Проверить, не требует ли почтовый сервис app password.',
            commands: ['openssl s_client -starttls smtp -connect smtp.example.com:587'],
            result: 'SMTP handshake проходит, сертификат валиден.',
            verify: 'Тестовый скан приходит на почту, SPF/relay policy не блокируют отправку.'
          },
          {
            title: 'Подключить SNMP и расходники',
            text: 'Для мониторинга включить SNMP read-only community или SNMPv3. Мониторить доступность, счетчики страниц, тонер, ошибки бумаги и состояние узлов.',
            commands: ['snmpwalk -v2c -c monitoring 192.168.10.60 sysName.0'],
            result: 'МФУ отвечает по SNMP, мониторинг видит устройство.',
            verify: 'В dashboard есть toner/paper/error/status, а алерт приходит при offline.'
          }
        ],
        check: 'Готово, если МФУ имеет постоянный IP, печатает тестовую страницу, сканирует в папку/почту, закрыто от guest VLAN, SNMP виден мониторингу, а пароль по умолчанию сменен.'
      },
      {
        title: 'NAS',
        goal: 'Базово настроить сетевое хранилище: IP, RAID/pool, users, SMB/NFS, snapshots, backup, мониторинг и проверку доступа.',
        steps: [
          {
            title: 'Настроить management и обновления',
            text: 'Задать management IP, hostname, DNS, NTP, админ-пароль и обновить систему по регламенту. Для NAS особенно важно сразу включить уведомления о дисках.',
            commands: ['ping 192.168.20.20', 'curl -k https://192.168.20.20'],
            result: 'NAS доступен по management IP, время корректное.',
            verify: 'В инвентаре записаны модель, диски, IP, версия прошивки и место установки.'
          },
          {
            title: 'Создать storage pool',
            text: 'Выбрать RAID/ZFS-схему под задачу. Для важных данных нужны snapshots и backup на другое устройство или в облако. Один NAS без внешнего backup - это не полноценная защита.',
            commands: ['zpool status', 'lsblk'],
            result: 'Пул создан, диски healthy.',
            verify: 'В UI NAS нет degraded/failed дисков, SMART без critical ошибок.'
          },
          {
            title: 'Настроить пользователей и права',
            text: 'Создать группы по ролям: admins, dev, office, scan. Права выдавать группе, а не отдельным людям. Для сервисов заводить отдельные учетные записи.',
            commands: ['smbclient -L //nas.local -U user'],
            result: 'Пользователь видит только разрешенные shares.',
            verify: 'Обычный пользователь не может открыть admin backup share.'
          },
          {
            title: 'Настроить SMB/NFS shares',
            text: 'SMB обычно нужен Windows/офису, NFS - Linux/виртуализации. Для NFS ограничивать клиентов по IP/подсети, для SMB проверять ACL.',
            commands: ['mount -t nfs nas.local:/exports/app /mnt/test', 'smbclient //nas.local/shared -U user'],
            result: 'Шара монтируется, чтение/запись работают.',
            verify: 'Тестовый файл создается и удаляется только тем пользователем, кому это разрешено.'
          },
          {
            title: 'Включить snapshots и backup',
            text: 'Snapshots помогают быстро откатить случайное удаление, но не спасают от потери самого NAS. Backup должен быть на другом устройстве, площадке или в облаке.',
            commands: ['zfs list -t snapshot', 'rsync -av --dry-run /data/ backup:/data/'],
            result: 'Snapshots создаются по расписанию, backup job запускается.',
            verify: 'Проведен тест восстановления одного файла, а не только тест создания backup.'
          },
          {
            title: 'Подключить мониторинг',
            text: 'Мониторить доступность, заполнение, SMART, температуру, статус RAID/pool, скорость сети и ошибки backup.',
            commands: ['snmpwalk -v2c -c monitoring 192.168.20.20 sysName.0', 'df -h'],
            result: 'Мониторинг видит NAS и ключевые метрики.',
            verify: 'Есть алерты на disk failed, pool degraded, free space low, backup failed.'
          }
        ],
        check: 'Готово, если NAS доступен, права проверены, shares работают, snapshots включены, backup восстановлен тестом, а мониторинг ловит диски и место.'
      },
      {
        title: 'UPS/PDU',
        goal: 'Настроить питание и управляемые розетки: IP, SNMP, уведомления, graceful shutdown, алерты и проверку состояния.',
        steps: [
          {
            title: 'Назначить management IP',
            text: 'UPS/PDU должны быть доступны из management VLAN. Указать IP, mask, gateway, DNS, NTP и сменить пароль администратора.',
            commands: ['ping 192.168.100.30', 'curl -k https://192.168.100.30'],
            result: 'Web UI UPS/PDU открывается из management-сети.',
            verify: 'Из пользовательской сети доступ закрыт.'
          },
          {
            title: 'Включить SNMP или API',
            text: 'Для мониторинга чаще всего используют SNMP. Лучше SNMPv3, но в учебных и простых сетях часто встречается SNMPv2c с read-only community.',
            commands: ['snmpwalk -v2c -c monitoring 192.168.100.30 sysName.0'],
            result: 'Устройство отвечает по SNMP.',
            verify: 'В мониторинге есть input voltage, battery charge, load, status.'
          },
          {
            title: 'Настроить уведомления',
            text: 'Включить email/webhook/SNMP traps на события: on battery, low battery, overload, replace battery, outlet off, communication lost.',
            commands: ['logger "test UPS alert path"', 'journalctl -n 20'],
            result: 'Тестовое уведомление приходит в канал мониторинга.',
            verify: 'Дежурный понимает, какое устройство, где стоит и что случилось.'
          },
          {
            title: 'Настроить graceful shutdown',
            text: 'Если UPS питает серверы, настроить агент, который корректно завершит ОС при долгом отключении питания. Порог выбирать так, чтобы осталось время на shutdown.',
            commands: ['systemctl status nut-monitor', 'upsc ups@localhost'],
            result: 'Сервер видит UPS и его состояние.',
            verify: 'Тест без отключения нагрузки показывает, что событие обрабатывается агентом.'
          },
          {
            title: 'Проверить розетки PDU',
            text: 'Для PDU подписать розетки: какой сервер или свич куда подключен. Если есть удаленное управление outlet, ограничить его только администраторам.',
            commands: ['snmpwalk -v2c -c monitoring 192.168.100.31 | grep -i outlet'],
            result: 'Розетки видны по именам, состояние читается мониторингом.',
            verify: 'Нельзя случайно выключить core-свич пользователю без прав.'
          }
        ],
        check: 'Готово, если UPS/PDU видны мониторингу, уведомления приходят, graceful shutdown настроен, розетки подписаны, а доступ к управлению ограничен.'
      }
    ])
  ]
}
