import { callout, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-databases',
  title: 'Базы',
  summary: 'PostgreSQL, Redis, MongoDB, ClickHouse, backup, restore, репликация и мониторинг.',
  blocks: [
    paragraph(
      'Роль баз для DevOps',
      'DevOps не обязан быть DBA и писать сложную бизнес-аналитику на SQL каждый день, но обязан понимать эксплуатацию баз: как приложение подключается, где лежат данные, какие параметры влияют на доступность, как делается backup/restore, как работает репликация, что мониторить и как быстро отличить проблему приложения от проблемы базы.'
    ),

    callout(
      'Главная мысль',
      'Бэкап считается рабочим только после успешной проверки восстановления. Репликация не заменяет бэкап: она может быстро скопировать ошибку, удаление данных или битую миграцию.',
      'warning'
    ),

    list('Оглавление темы', [
      {
        title: 'PostgreSQL',
        text: 'Основная база, которую чаще всего полезно знать DevOps-инженеру. Минимум: установка, service management, подключение, pg_hba.conf, postgresql.conf, роли, базы, backup/restore, репликация, monitoring и базовые SQL-команды.'
      },
      {
        title: 'Redis',
        text: 'In-memory хранилище, чаще всего используется как cache, session store, rate limit storage, broker для простых задач или быстрый key-value слой. Важно помнить, что Redis работает быстро, но требует контроля памяти, eviction policy, persistence и доступа.'
      },
      {
        title: 'MongoDB',
        text: 'Документная NoSQL-база. Встречается в проектах, где данные удобно хранить JSON-подобными документами. DevOps-минимум: подключение, users/roles, backup/restore, replica set, индексы, storage, monitoring и безопасность доступа.'
      },
      {
        title: 'ClickHouse',
        text: 'Колонночная OLAP-база для аналитики, логов, событий и больших объемов чтения. Сильная сторона - быстрые агрегирующие запросы по большим таблицам. DevOps-минимум: диски, партиции, retention, ingestion, monitoring, backup и понимание, что ClickHouse не заменяет PostgreSQL для транзакционного приложения.'
      },
      {
        title: 'Backup и restore',
        text: 'Нужно знать тип backup-а, расписание, retention, место хранения, шифрование, проверку восстановления и RPO/RTO. Восстановление должно быть задокументировано и регулярно проверяться на тестовом окружении.'
      },
      {
        title: 'Репликация',
        text: 'Репликация повышает доступность и помогает масштабировать чтение, но не является защитой от логической ошибки. Важно понимать primary/replica, lag, promotion, failover и что приложение должно знать, куда писать и откуда читать.'
      },
      {
        title: 'Мониторинг баз',
        text: 'Минимум мониторинга: доступность, latency, количество соединений, locks, replication lag, размер базы, свободное место на диске, CPU/RAM/IO, slow queries, cache hit ratio, ошибки в логах и успешность backup jobs.'
      }
    ]),

    dataTable(
      'Какая база для чего',
      [
        { key: 'name', label: 'База' },
        { key: 'role', label: 'Основная роль' },
        { key: 'ops', label: 'Что важно DevOps' }
      ],
      [
        {
          name: 'PostgreSQL',
          role: 'Реляционная OLTP-база для транзакционных приложений.',
          ops: 'Backups, restore tests, pg_hba.conf, postgresql.conf, replication, users/roles, slow queries, disk usage.'
        },
        {
          name: 'Redis',
          role: 'Cache, sessions, counters, rate limits, быстрый key-value слой.',
          ops: 'Memory limits, eviction policy, persistence RDB/AOF, AUTH/ACL, protected-mode, latency, key cardinality.'
        },
        {
          name: 'MongoDB',
          role: 'Документная база для JSON-подобных документов и гибкой схемы.',
          ops: 'Replica set, users/roles, indexes, mongodump/mongorestore, storage, slow queries, connection limits.'
        },
        {
          name: 'ClickHouse',
          role: 'Колонночная OLAP-база для аналитики, логов, метрик и событий.',
          ops: 'Disk IO, partitions, TTL/retention, ingestion, merges, replicas, backup, query load.'
        }
      ]
    ),

    list('PostgreSQL: что обязательно понимать', [
      {
        title: 'Установка и service management',
        text: 'PostgreSQL обычно ставится как системный сервис. Базовая эксплуатация начинается с проверки статуса systemd, версии, порта 5432, расположения data directory и логов. Важно понимать, что рестарт базы влияет на приложение, поэтому изменения конфигурации делаются через maintenance window или аккуратный reload, если параметр не требует restart.'
      },
      {
        title: 'pg_hba.conf',
        text: 'pg_hba.conf управляет тем, кто, откуда, к какой базе и каким методом аутентификации может подключаться. Строки читаются сверху вниз, поэтому порядок важен. Частые методы: peer для локального пользователя ОС, md5 или scram-sha-256 для пароля, reject для явного запрета. Для production нельзя открывать 0.0.0.0/0 без строгого контроля сети и паролей.'
      },
      {
        title: 'postgresql.conf',
        text: 'postgresql.conf хранит основные параметры сервера. Для DevOps особенно важны listen_addresses, port, max_connections, shared_buffers, work_mem, maintenance_work_mem, wal_level, max_wal_size, checkpoint_timeout, log_min_duration_statement и параметры autovacuum. Часть параметров применяется reload-ом, часть требует restart.'
      },
      {
        title: 'Роли, пользователи и права',
        text: 'В PostgreSQL роль может быть пользователем, группой или технической учеткой. Важно разделять owner, application user и admin user. Приложению обычно нужен минимальный набор прав на конкретную базу и schema, а не superuser. Для выдачи прав используются CREATE ROLE, GRANT, ALTER DEFAULT PRIVILEGES.'
      },
      {
        title: 'Backup и restore',
        text: 'Логический backup делается через pg_dump или pg_dumpall, удобен для отдельных баз и переносов. Физический backup делается через base backup и WAL, лучше подходит для больших production-баз и point-in-time recovery. Проверка restore важнее факта наличия файла backup-а.'
      },
      {
        title: 'Репликация',
        text: 'PostgreSQL обычно использует streaming replication через WAL. Primary принимает запись, replica получает изменения и применяет их с возможным lag. Нужно мониторить replication lag, состояние replication slot, disk usage WAL и сценарий promotion replica в primary при аварии.'
      },
      {
        title: 'Мониторинг производительности',
        text: 'Базовые признаки проблем: много active connections, locks, долгие queries, низкий cache hit ratio, высокий IO wait, заполнение диска, рост WAL, replication lag, autovacuum не успевает, slow queries в логах. Для детализации полезны pg_stat_activity, pg_stat_database, pg_locks и расширение pg_stat_statements.'
      },
      {
        title: 'Базовый SQL',
        text: 'Для DevOps достаточно уверенно читать простые SELECT, INSERT, CREATE TABLE, GRANT, понимать WHERE, JOIN, INDEX, TRANSACTION, EXPLAIN и отличие DDL от DML. Это нужно не для разработки продукта, а для диагностики, проверки данных, миграций и прав доступа.'
      }
    ]),

    dataTable(
      'Важные файлы и параметры PostgreSQL',
      [
        { key: 'item', label: 'Файл / параметр' },
        { key: 'purpose', label: 'Зачем нужен' },
        { key: 'risk', label: 'Риск ошибки' }
      ],
      [
        {
          item: 'pg_hba.conf',
          purpose: 'Правила подключения: database, user, address, auth method.',
          risk: 'Можно случайно закрыть доступ приложению или открыть базу слишком широко.'
        },
        {
          item: 'postgresql.conf',
          purpose: 'Основная конфигурация: сеть, память, WAL, логи, autovacuum, connections.',
          risk: 'Неверные параметры могут привести к restart, падению производительности или нехватке памяти.'
        },
        {
          item: 'listen_addresses',
          purpose: 'На каких интерфейсах PostgreSQL слушает подключения.',
          risk: 'localhost не даст подключиться приложению с другой машины; * без firewall опасен.'
        },
        {
          item: 'max_connections',
          purpose: 'Максимум одновременных подключений.',
          risk: 'Слишком мало - ошибки подключения; слишком много - лишняя память и нагрузка.'
        },
        {
          item: 'shared_buffers',
          purpose: 'Память под cache PostgreSQL.',
          risk: 'Слишком низко - лишний IO; слишком высоко - давление на RAM ОС.'
        },
        {
          item: 'log_min_duration_statement',
          purpose: 'Логирование медленных запросов.',
          risk: '0 может создать слишком много логов; слишком высокий порог скроет проблему.'
        },
        {
          item: 'wal_level',
          purpose: 'Уровень WAL для replication и logical decoding.',
          risk: 'Неверный уровень может сломать репликацию или увеличить объем WAL.'
        },
        {
          item: 'autovacuum',
          purpose: 'Автоматическая очистка dead tuples и поддержание статистики.',
          risk: 'Выключение или слабая настройка ведет к bloat и деградации запросов.'
        }
      ]
    ),

    table('PostgreSQL: команды эксплуатации', [
      {
        command: 'systemctl status postgresql',
        meaning: 'Показывает состояние сервиса PostgreSQL.',
        example: 'Проверка, запущена ли база после установки или изменения конфигурации.',
        note: 'Статус PostgreSQL',
        result: 'postgresql.service - PostgreSQL RDBMS\nActive: active (exited)\nMain PID: 1042'
      },
      {
        command: 'sudo -u postgres psql',
        meaning: 'Открывает psql от системного пользователя postgres.',
        example: 'Первичный доступ к локальному PostgreSQL на сервере.',
        note: 'Вход в psql',
        result: 'psql (16.3)\nType "help" for help.\npostgres=#'
      },
      {
        command: 'psql -h 127.0.0.1 -U app_user -d app_db',
        meaning: 'Подключается к конкретной базе под application user.',
        example: 'Проверка, что учетные данные приложения рабочие.',
        note: 'Проверка подключения',
        result: 'Password for user app_user:\napp_db=> SELECT 1;\n ?column?\n----------\n        1'
      },
      {
        command: 'SELECT datname, numbackends FROM pg_stat_database;',
        meaning: 'Показывает базы и количество активных подключений.',
        example: 'Диагностика переполненного connection pool.',
        note: 'Активные подключения',
        result: ' datname  | numbackends\n----------+-------------\n app_db   |          18\n postgres |           1'
      },
      {
        command: 'SELECT pid, state, wait_event_type, query FROM pg_stat_activity;',
        meaning: 'Показывает активные сессии, ожидания и запросы.',
        example: 'Поиск зависших запросов, locks и долгих операций.',
        note: 'Активность базы',
        result: ' pid  | state  | wait_event_type | query\n------+--------+-----------------+----------------\n 2281 | active |                 | SELECT * FROM orders;'
      },
      {
        command: 'pg_dump -Fc app_db > app_db.dump',
        meaning: 'Создает логический backup базы в custom format.',
        example: 'Backup перед миграцией или переносом базы.',
        note: 'Backup',
        result: 'app_db.dump создан\nformat: custom\nstatus: success'
      },
      {
        command: 'pg_restore -d app_db_restore app_db.dump',
        meaning: 'Восстанавливает базу из backup-а custom format.',
        example: 'Restore test или восстановление после аварии.',
        note: 'Restore',
        result: 'restore completed\nschemas: restored\ndata: restored\nindexes: rebuilt'
      },
      {
        command: 'SELECT * FROM pg_stat_replication;',
        meaning: 'Показывает состояние streaming replication на primary.',
        example: 'Проверка replica lag и подключения replicas.',
        note: 'Репликация',
        result: 'application_name | state     | sync_state | replay_lag\n-----------------+-----------+------------+-----------\nreplica-01       | streaming | async      | 00:00:01'
      },
      {
        command: 'EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42;',
        meaning: 'Показывает план выполнения и реальное время запроса.',
        example: 'Диагностика медленного SQL и необходимости индекса.',
        note: 'План запроса',
        result: 'Seq Scan on orders\nFilter: (user_id = 42)\nExecution Time: 184.211 ms'
      }
    ]),

    table('Базовый SQL для DevOps', [
      {
        command: 'SELECT now();',
        meaning: 'Проверяет, что SQL выполняется и база отвечает.',
        example: 'Быстрый smoke test подключения.',
        note: 'SELECT',
        result: '              now\n-------------------------------\n2026-07-26 20:44:31.183+03'
      },
      {
        command: 'CREATE TABLE deploy_checks (id serial primary key, note text);',
        meaning: 'Создает простую таблицу.',
        example: 'Понимание DDL и проверка прав на schema.',
        note: 'CREATE TABLE',
        result: 'CREATE TABLE'
      },
      {
        command: "INSERT INTO deploy_checks (note) VALUES ('ok');",
        meaning: 'Добавляет строку в таблицу.',
        example: 'Проверка прав на запись.',
        note: 'INSERT',
        result: 'INSERT 0 1'
      },
      {
        command: 'GRANT SELECT, INSERT ON deploy_checks TO app_user;',
        meaning: 'Выдает роли app_user права на чтение и запись.',
        example: 'Настройка минимальных прав приложения.',
        note: 'GRANT',
        result: 'GRANT'
      },
      {
        command: 'SELECT * FROM deploy_checks;',
        meaning: 'Читает данные из таблицы.',
        example: 'Проверка, что запись появилась.',
        note: 'Проверка данных',
        result: ' id | note\n----+------\n  1 | ok'
      }
    ]),

    list('Redis: что знать', [
      {
        title: 'Cache и TTL',
        text: 'Redis часто хранит временные данные: cache ответов, sessions, rate limits, tokens и counters. TTL ограничивает срок жизни ключа. Без TTL cache может бесконечно расти и упереться в память.'
      },
      {
        title: 'Память и eviction policy',
        text: 'Redis работает в RAM, поэтому maxmemory и maxmemory-policy критичны. При достижении лимита Redis может удалять ключи по policy или начать возвращать ошибки записи. Для cache это нормально, для важных данных - риск потери.'
      },
      {
        title: 'Persistence: RDB и AOF',
        text: 'RDB делает snapshot через интервалы, AOF пишет журнал операций. RDB быстрее и компактнее, но может потерять последние изменения. AOF надежнее по свежести данных, но тяжелее по IO. Для чистого cache persistence иногда отключают.'
      },
      {
        title: 'Безопасность Redis',
        text: 'Redis нельзя выставлять в интернет без защиты. Важны bind/protected-mode, AUTH/ACL, firewall, private network и отсутствие опасных команд для обычного приложения. Утечка Redis часто означает утечку sessions и cache-данных.'
      },
      {
        title: 'Мониторинг Redis',
        text: 'Минимум: used_memory, connected_clients, evicted_keys, keyspace_hits/keyspace_misses, blocked_clients, rejected_connections, latency и replication lag. Для диагностики полезны INFO, SLOWLOG и MONITOR, но MONITOR в production использовать осторожно.'
      }
    ]),

    table('Redis: команды эксплуатации', [
      {
        command: 'redis-cli ping',
        meaning: 'Проверяет доступность Redis.',
        example: 'Smoke test после запуска или сетевых изменений.',
        note: 'Ping Redis',
        result: 'PONG'
      },
      {
        command: 'redis-cli info memory',
        meaning: 'Показывает использование памяти Redis.',
        example: 'Диагностика роста cache и eviction.',
        note: 'Memory',
        result: 'used_memory_human:128.34M\nmaxmemory_human:512.00M\nmaxmemory_policy:allkeys-lru'
      },
      {
        command: 'redis-cli ttl session:42',
        meaning: 'Показывает TTL конкретного ключа.',
        example: 'Проверка, что временные ключи не живут бесконечно.',
        note: 'TTL',
        result: '(integer) 1798'
      },
      {
        command: 'redis-cli slowlog get 5',
        meaning: 'Показывает последние медленные операции.',
        example: 'Диагностика latency Redis.',
        note: 'Slowlog',
        result: '1) 1) (integer) 12\n   2) (integer) 3421\n   3) 1) "LRANGE"\n      2) "events"\n      3) "0"\n      4) "-1"'
      }
    ]),

    list('MongoDB: что знать', [
      {
        title: 'Документы и коллекции',
        text: 'MongoDB хранит документы в коллекциях. Документ похож на JSON/BSON и может иметь гибкую структуру. Это удобно, когда схема меняется часто, но без дисциплины можно получить хаотичные документы и сложные запросы.'
      },
      {
        title: 'Индексы',
        text: 'Индекс ускоряет чтение, но замедляет запись и занимает место. Если запросы стали медленными, проверяется explain, наличие индекса по фильтру и сортировке, selectivity и размер коллекции.'
      },
      {
        title: 'Replica set',
        text: 'Replica set дает отказоустойчивость MongoDB: primary принимает запись, secondaries реплицируют данные, при аварии происходит election нового primary. Нужно мониторить replication lag, состояние members и доступность majority.'
      },
      {
        title: 'Backup и restore',
        text: 'Для небольших баз подходят mongodump и mongorestore. Для больших production-инсталляций важны snapshots, oplog, consistent backup и проверенный restore. Как и в PostgreSQL, наличие файла backup-а без restore test не гарантирует восстановление.'
      },
      {
        title: 'Безопасность MongoDB',
        text: 'Нужны authentication, роли с минимальными правами, bindIp/private network, TLS при необходимости, firewall и запрет публичного доступа. Исторически много инцидентов происходило из-за MongoDB, открытой в интернет без auth.'
      }
    ]),

    table('MongoDB: команды эксплуатации', [
      {
        command: 'mongosh --eval "db.adminCommand({ ping: 1 })"',
        meaning: 'Проверяет доступность MongoDB.',
        example: 'Smoke test подключения.',
        note: 'Ping MongoDB',
        result: '{ ok: 1 }'
      },
      {
        command: 'mongodump --db app --out /backup/mongo',
        meaning: 'Создает logical backup базы app.',
        example: 'Backup перед обновлением или миграцией.',
        note: 'Backup MongoDB',
        result: 'done dumping app.users\ndone dumping app.orders'
      },
      {
        command: 'mongorestore --db app_restore /backup/mongo/app',
        meaning: 'Восстанавливает базу из mongodump.',
        example: 'Restore test на отдельной базе.',
        note: 'Restore MongoDB',
        result: 'finished restoring app_restore.users\nfinished restoring app_restore.orders'
      },
      {
        command: 'rs.status()',
        meaning: 'Показывает состояние replica set.',
        example: 'Проверка primary, secondaries и lag.',
        note: 'Replica set',
        result: 'members:\n  mongo-0 PRIMARY\n  mongo-1 SECONDARY\n  mongo-2 SECONDARY'
      }
    ]),

    list('ClickHouse: что знать', [
      {
        title: 'OLAP, а не OLTP',
        text: 'ClickHouse силен в аналитике, агрегациях и чтении больших объемов данных. Он не предназначен как основная транзакционная база для частых UPDATE/DELETE по одной строке. Типовые данные: события, логи, метрики, клики, аналитика продукта.'
      },
      {
        title: 'Колонночное хранение',
        text: 'Данные хранятся по колонкам, поэтому запросы, читающие несколько колонок из огромной таблицы, могут быть очень быстрыми. Цена - особое мышление о schema, partition key, order by, batch insert и компрессии.'
      },
      {
        title: 'Партиции и TTL',
        text: 'Партиции помогают управлять большими таблицами по времени или другому признаку. TTL позволяет автоматически удалять или перемещать старые данные. Для логов и аналитики retention должен быть задан явно, иначе диск будет расти бесконечно.'
      },
      {
        title: 'Merges и disk IO',
        text: 'ClickHouse много работает с фоновыми merges. Если диски медленные или места мало, queries и inserts деградируют. В мониторинге важны размер таблиц, free disk, background merges, parts count, replication queue и slow queries.'
      },
      {
        title: 'Backup ClickHouse',
        text: 'Backup зависит от способа установки и storage. Важны consistent snapshots, backup metadata, проверка restore, retention и отдельное хранение копий. Для ReplicatedMergeTree репликация помогает доступности, но не заменяет backup.'
      }
    ]),

    table('ClickHouse: команды эксплуатации', [
      {
        command: 'clickhouse-client --query "SELECT 1"',
        meaning: 'Проверяет, что ClickHouse отвечает на запрос.',
        example: 'Smoke test после запуска сервиса.',
        note: 'Ping ClickHouse',
        result: '1'
      },
      {
        command: 'clickhouse-client --query "SHOW DATABASES"',
        meaning: 'Показывает базы данных.',
        example: 'Проверка доступа и окружения.',
        note: 'Databases',
        result: 'default\nsystem\nlogs'
      },
      {
        command: 'clickhouse-client --query "SELECT table, total_rows FROM system.tables WHERE database = \'logs\'"',
        meaning: 'Показывает таблицы и число строк по system.tables.',
        example: 'Быстрая оценка объема данных.',
        note: 'System tables',
        result: 'nginx_access\t42819312\napp_events\t9128841'
      },
      {
        command: 'clickhouse-client --query "SELECT * FROM system.merges"',
        meaning: 'Показывает активные background merges.',
        example: 'Диагностика нагрузки на диск и фоновых процессов.',
        note: 'Merges',
        result: 'database table elapsed progress\nlogs nginx_access 12.4 0.37'
      }
    ]),

    practiceGuide('Практика по базам', [
      {
        title: 'Поднять PostgreSQL и подключить приложение',
        goal: 'Полный путь от установки до проверки доступа application user.',
        steps: [
          {
            title: 'Установка сервера',
            text: 'Установить PostgreSQL из репозитория ОС или официального PostgreSQL-репозитория. После установки проверить systemd-сервис и порт 5432.',
            commands: ['sudo apt update', 'sudo apt install postgresql postgresql-contrib', 'systemctl status postgresql', 'ss -tulpn | grep 5432'],
            result: 'Сервис PostgreSQL активен, порт 5432 слушает локально или на нужном интерфейсе.'
          },
          {
            title: 'Создание базы и роли приложения',
            text: 'Создать отдельную роль для приложения, отдельную базу и выдать минимальные права. Superuser для приложения не использовать.',
            commands: ['sudo -u postgres psql', 'CREATE ROLE app_user LOGIN PASSWORD \'strong-password\';', 'CREATE DATABASE app_db OWNER app_user;', 'GRANT CONNECT ON DATABASE app_db TO app_user;'],
            result: 'У приложения есть отдельная база и отдельная учетная запись.'
          },
          {
            title: 'Настройка pg_hba.conf',
            text: 'Добавить правило доступа только с нужного адреса приложения или private subnet. Метод аутентификации выбирать scram-sha-256 или другой принятый в проекте безопасный вариант.',
            commands: ['sudo nano /etc/postgresql/16/main/pg_hba.conf', 'host app_db app_user 10.0.10.0/24 scram-sha-256', 'sudo systemctl reload postgresql'],
            verify: 'psql -h <db-host> -U app_user -d app_db должен подключаться с сервера приложения и не подключаться с постороннего адреса.'
          },
          {
            title: 'Настройка postgresql.conf',
            text: 'Проверить listen_addresses, max_connections, logging_collector, log_min_duration_statement и базовые memory-параметры. Для внешнего подключения база должна слушать нужный private interface, а firewall должен разрешать только доверенный источник.',
            commands: ['sudo nano /etc/postgresql/16/main/postgresql.conf', 'sudo systemctl reload postgresql'],
            warning: 'Изменения параметров памяти и WAL лучше применять аккуратно: часть параметров требует restart.'
          },
          {
            title: 'Проверка подключения приложения',
            text: 'Собрать DSN из host, port, database, username, password и SSL-параметров. Пароль хранить в secret manager, CI variable или Kubernetes Secret, а не в коде.',
            commands: ['psql -h <db-host> -U app_user -d app_db -c "SELECT now();"'],
            result: 'Команда возвращает текущее время, значит сетевой путь, учетные данные и права базово работают.'
          }
        ],
        check: 'Итоговая проверка: приложение стартует, выполняет healthcheck, в логах нет ошибок connection refused, password authentication failed или permission denied.'
      },
      {
        title: 'Настроить backup и restore PostgreSQL',
        goal: 'Backup, отдельное хранилище, restore test и понятные RPO/RTO.',
        steps: [
          {
            title: 'Выбор типа backup-а',
            text: 'Для небольшой базы выбрать pg_dump в custom format. Для большой production-базы планировать физический backup с WAL и возможностью point-in-time recovery.',
            commands: ['pg_dump -Fc app_db > /backup/app_db_$(date +%F).dump'],
            result: 'Создан файл backup-а в формате, пригодном для pg_restore.'
          },
          {
            title: 'Хранение backup-а вне сервера',
            text: 'Копировать backup в отдельное хранилище: object storage, backup-сервер или защищенный network share. Локальный backup на том же диске не спасает при потере сервера или диска.',
            commands: ['aws s3 cp /backup/app_db_2026-07-26.dump s3://company-backups/postgres/app/'],
            verify: 'Файл виден в удаленном хранилище, доступ ограничен, включено шифрование или защищенный bucket policy.'
          },
          {
            title: 'Проверка восстановления',
            text: 'Восстановить backup в отдельную тестовую базу, не поверх production. Проверить таблицы, количество строк и запуск приложения на восстановленной базе.',
            commands: ['createdb app_db_restore', 'pg_restore -d app_db_restore /backup/app_db_2026-07-26.dump', 'psql -d app_db_restore -c "\\dt"'],
            result: 'Тестовая база восстановлена, схема и данные доступны.'
          },
          {
            title: 'Регламент',
            text: 'Зафиксировать расписание, retention, владельца проверки, время последнего успешного restore test, RPO и RTO. Без регламента backup быстро превращается в неизвестный файл.',
            result: 'Понятно, сколько данных можно потерять и за какое время база должна быть восстановлена.'
          }
        ],
        check: 'Итоговая проверка: есть backup-файл, он лежит вне сервера базы, restore выполнен на тестовой базе, результат задокументирован.'
      },
      {
        title: 'Разобрать проблему с подключением к базе',
        goal: 'Диагностика от приложения до PostgreSQL без хаотичного перебора.',
        steps: [
          {
            title: 'Проверка ошибки приложения',
            text: 'Из логов приложения определить тип ошибки: DNS, timeout, connection refused, password authentication failed, database does not exist, too many connections или permission denied.',
            commands: ['journalctl -u app -n 100', 'docker logs --tail=100 app', 'kubectl logs deployment/app -n app --tail=100']
          },
          {
            title: 'Проверка сети',
            text: 'Проверить DNS-имя, порт и сетевые правила. Если порт недоступен, смотреть firewall, security group, Kubernetes Service, NetworkPolicy или listen_addresses.',
            commands: ['nc -vz <db-host> 5432', 'ss -tulpn | grep 5432']
          },
          {
            title: 'Проверка учетных данных',
            text: 'Подключиться тем же user/database, которые использует приложение. Если psql не подключается, проблема не в коде приложения.',
            commands: ['psql -h <db-host> -U app_user -d app_db -c "SELECT 1;"']
          },
          {
            title: 'Проверка лимита соединений',
            text: 'Если ошибка связана с too many connections, смотреть pg_stat_activity, max_connections, pool приложения и висящие idle connections.',
            commands: ['SELECT state, count(*) FROM pg_stat_activity GROUP BY state;', 'SHOW max_connections;'],
            result: 'Видно, сколько соединений активно, простаивает и где может быть утечка connection pool.'
          },
          {
            title: 'Проверка прав',
            text: 'Если ошибка permission denied, проверить owner schema/table, GRANT на таблицы, sequences и default privileges для будущих объектов.',
            commands: ['\\du', '\\dn+', '\\dp', 'GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;']
          }
        ],
        check: 'Итоговая проверка: одна конкретная причина подтверждена командой, исправление применено, приложение успешно выполняет healthcheck.'
      },
      {
        title: 'Поднять Redis как cache',
        goal: 'Базовая настройка Redis с памятью, TTL и защитой доступа.',
        steps: [
          {
            title: 'Установка и запуск',
            text: 'Установить Redis, проверить сервис и ответ PONG.',
            commands: ['sudo apt install redis-server', 'systemctl status redis-server', 'redis-cli ping'],
            result: 'Redis отвечает PONG.'
          },
          {
            title: 'Ограничение доступа',
            text: 'Проверить bind, protected-mode, firewall и AUTH/ACL. Redis должен быть доступен только приложению или private subnet.',
            commands: ['sudo nano /etc/redis/redis.conf', 'redis-cli ACL LIST'],
            warning: 'Открытый Redis без auth в интернете - критическая уязвимость.'
          },
          {
            title: 'Настройка памяти',
            text: 'Задать maxmemory и policy, соответствующую роли Redis. Для cache часто подходит allkeys-lru или volatile-lru, но выбор зависит от приложения.',
            commands: ['CONFIG GET maxmemory', 'CONFIG GET maxmemory-policy', 'INFO memory'],
            result: 'Понятно, сколько памяти Redis может занять и что произойдет при лимите.'
          },
          {
            title: 'Проверка TTL',
            text: 'Проверить, что временные ключи имеют TTL и не живут бесконечно.',
            commands: ['SET session:42 ok EX 1800', 'TTL session:42'],
            verify: 'TTL возвращает положительное число, а не -1.'
          }
        ],
        check: 'Итоговая проверка: Redis доступен приложению, защищен от внешнего доступа, лимит памяти задан, временные ключи имеют TTL.'
      },
      {
        title: 'Проверить базовый мониторинг баз',
        goal: 'Единый минимум метрик для PostgreSQL, Redis, MongoDB и ClickHouse.',
        steps: [
          {
            title: 'Доступность',
            text: 'Для каждой базы должен быть healthcheck или exporter metric: PostgreSQL SELECT 1, Redis PING, MongoDB ping, ClickHouse SELECT 1.',
            result: 'Мониторинг отличает живой процесс от реально отвечающей базы.'
          },
          {
            title: 'Ресурсы',
            text: 'Собрать CPU, RAM, disk usage, disk IO, network, open files и количество соединений. Для баз особенно критичен диск: заполнение диска часто приводит к аварии быстрее, чем высокий CPU.'
          },
          {
            title: 'База-специфичные метрики',
            text: 'PostgreSQL: connections, locks, slow queries, replication lag. Redis: memory, evicted_keys, hit ratio, latency. MongoDB: replica set status, opcounters, locks, indexes. ClickHouse: merges, parts, query latency, disk usage.'
          },
          {
            title: 'Алерты',
            text: 'Минимальные алерты: база недоступна, диск почти заполнен, backup job failed, replication lag высокий, connection limit близко к пределу, много ошибок аутентификации, slow queries резко выросли.',
            result: 'Алерт должен вести к действию и иметь runbook.'
          }
        ],
        check: 'Итоговая проверка: для каждой базы есть dashboard, alerts и понятный порядок первой диагностики.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Почему DevOps должен понимать базы, даже если не пишет сложный SQL?',
        text: 'DevOps отвечает за надежную эксплуатацию приложения. База часто является центральной точкой отказа: подключение, сеть, диск, backup, миграции, права, репликация и monitoring напрямую влияют на доступность. Даже без глубокого DBA-уровня нужно уметь быстро локализовать проблему и не потерять данные.'
      },
      {
        title: 'Что такое pg_hba.conf?',
        text: 'pg_hba.conf - файл правил доступа PostgreSQL. Он определяет, кто, откуда, к какой базе и каким методом auth может подключиться. Правила читаются сверху вниз, поэтому порядок строк важен. Типовая ошибка - забытое правило для IP приложения или слишком широкое правило для всех адресов.'
      },
      {
        title: 'Что такое postgresql.conf?',
        text: 'postgresql.conf - основной файл конфигурации PostgreSQL. В нем настраиваются сеть, порт, память, WAL, логи, autovacuum, лимит соединений и другие параметры. Часть изменений применяется reload-ом, часть требует restart, поэтому перед изменением важно понимать влияние на доступность.'
      },
      {
        title: 'Чем logical backup отличается от physical backup?',
        text: 'Logical backup сохраняет SQL-структуру и данные через pg_dump, удобен для переносов и отдельных баз. Physical backup копирует файлы кластера PostgreSQL и WAL, подходит для больших баз и point-in-time recovery. Logical restore часто медленнее на больших объемах, physical backup требует более строгой процедуры.'
      },
      {
        title: 'Почему репликация не заменяет backup?',
        text: 'Репликация копирует изменения с primary на replica, включая ошибочные DELETE, DROP TABLE или испорченную миграцию. Backup хранит состояние на прошлый момент времени и позволяет вернуться назад. Для надежности нужны и репликация для доступности, и backup для восстановления данных.'
      },
      {
        title: 'Что такое replication lag?',
        text: 'Replication lag - отставание replica от primary. Если lag большой, чтение с replica может возвращать старые данные, а при failover можно потерять последние изменения. Lag растет из-за нагрузки, медленного диска, сети, больших транзакций или проблем применения WAL.'
      },
      {
        title: 'Что делать при ошибке too many connections?',
        text: 'Проверяются pg_stat_activity, max_connections, application pool, idle connections и количество экземпляров приложения. Часто решение не в бесконечном увеличении max_connections, а в настройке connection pool, pgbouncer, закрытии утечек соединений и лимитах на приложение.'
      },
      {
        title: 'Что делать, если база медленно отвечает?',
        text: 'Проверяются ресурсы сервера, диск, IO wait, locks, slow queries, pg_stat_activity, pg_stat_statements, планы EXPLAIN, количество соединений и недавние миграции. Важно отделить медленный SQL от проблемы инфраструктуры: диск, память, сеть, throttling или исчерпанный pool.'
      },
      {
        title: 'Что такое индекс и чем он опасен?',
        text: 'Индекс ускоряет чтение по определенным условиям, но занимает место и замедляет запись, потому что его нужно обновлять. Слишком мало индексов приводит к seq scan и медленному чтению, слишком много - к дорогим INSERT/UPDATE и росту storage. Индекс должен соответствовать реальным запросам.'
      },
      {
        title: 'Что такое transaction?',
        text: 'Transaction объединяет несколько операций в один атомарный блок: либо все изменения применяются, либо откатываются. Важны ACID, locks, isolation levels и риск долгих транзакций. Долгая транзакция может держать locks и мешать vacuum или другим запросам.'
      },
      {
        title: 'Что такое migration и почему она может сломать релиз?',
        text: 'Migration меняет schema или данные. Опасность: lock таблицы, несовместимость старой и новой версии приложения, долгое выполнение, потеря данных, невозможность rollback. Безопасная практика - backward-compatible migrations, expand/contract подход и отдельная проверка на staging.'
      },
      {
        title: 'Что мониторить в PostgreSQL?',
        text: 'Доступность, latency, active/idle connections, locks, long transactions, deadlocks, cache hit ratio, slow queries, size tables/indexes, disk usage, WAL size, replication lag, autovacuum, backup success и ошибки в логах.'
      },
      {
        title: 'Для чего нужен Redis?',
        text: 'Redis чаще всего нужен как cache, session storage, rate limiter, временное key-value хранилище или простой broker. Его задача - быстро отдавать данные из памяти. Но Redis требует лимитов памяти, TTL, безопасности доступа и понимания persistence, если данные важны.'
      },
      {
        title: 'Что такое eviction policy в Redis?',
        text: 'Eviction policy определяет, какие ключи Redis удаляет при достижении maxmemory. Например allkeys-lru удаляет наименее недавно использованные ключи из всех ключей, volatile-lru - только ключи с TTL. Неверная policy может привести к потере важных данных или ошибкам записи.'
      },
      {
        title: 'Чем MongoDB отличается от PostgreSQL?',
        text: 'PostgreSQL - реляционная база со строгими таблицами, SQL, транзакциями и сильной моделью связей. MongoDB - документная база с JSON-подобными документами и гибкой схемой. MongoDB удобна для документов с изменяемой структурой, но индексы, schema discipline и backup все равно обязательны.'
      },
      {
        title: 'Для чего нужен ClickHouse?',
        text: 'ClickHouse нужен для OLAP: аналитика, события, логи, метрики, агрегирующие запросы по большим объемам. Он быстро читает колонки и считает агрегаты, но не является заменой PostgreSQL для транзакционного приложения. Важны partitioning, TTL, disk IO и ingestion-процесс.'
      },
      {
        title: 'Что такое RPO и RTO?',
        text: 'RPO показывает, сколько данных допустимо потерять при аварии. RTO показывает, за какое время сервис должен быть восстановлен. Backup-стратегия без RPO/RTO неполная, потому что неизвестно, насколько часто делать копии и какой restore-процесс нужен.'
      },
      {
        title: 'Как понять, что backup действительно рабочий?',
        text: 'Нужен restore test: backup восстанавливается в отдельную среду, проверяется схема, данные, права, запуск приложения и время восстановления. Если restore никогда не выполнялся, backup существует только как надежда, а не как проверенная защита.'
      },
      {
        title: 'Что делать при заполнении диска базы?',
        text: 'Сначала не удалять файлы базы вручную. Проверить, что занимает место: data, WAL, logs, temp files, backups на том же диске. Далее безопасно освободить логи/старые backup-ы, расширить диск, проверить retention, replication slots, autovacuum и рост таблиц.'
      },
      {
        title: 'Какие права нужны приложению в базе?',
        text: 'Приложению нужны только права, необходимые для работы: подключение к конкретной базе, usage на schema, SELECT/INSERT/UPDATE/DELETE на нужные таблицы, usage на sequences. Superuser и широкие admin-права приложению не выдаются.'
      }
    ])
  ]
}
