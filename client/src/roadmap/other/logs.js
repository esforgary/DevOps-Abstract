import { code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-logs',
  title: 'Логи',
  summary: 'ELK, Loki + Grafana, источники логов, сборщики, parsing, retention и диагностика.',
  blocks: [
    paragraph(
      'Роль логов',
      'Логи есть почти везде: в приложениях, systemd-сервисах, nginx, базах, контейнерах, Kubernetes, CI/CD и сетевом оборудовании. Логи не единственный способ понять причину ошибки, но часто именно они дают конкретный ответ: какая ошибка произошла, в каком сервисе, для какого запроса и что было перед падением.'
    ),

    paragraph(
      'Централизация',
      'В production логи должны собираться централизованно. Локальные файлы исчезают при пересоздании контейнера, сервер может умереть, Pod может переехать на другую node, а при инциденте нужна история до и после события. Основные варианты для изучения: ELK/OpenSearch stack и Loki + Grafana.'
    ),

    list('Оглавление логирования', [
      {
        title: 'Источники логов',
        text: 'Логи приходят из файлов на серверах, stdout/stderr контейнеров, systemd journal, Docker json logs, Kubernetes Pod logs, ingress/nginx, баз данных, очередей, приложений, audit logs и CI/CD jobs. В Kubernetes стандартный подход - приложение пишет в stdout/stderr, runtime кладет это в файлы на node, а агент собирает их централизованно.'
      },
      {
        title: 'ELK stack',
        text: 'ELK - Elasticsearch, Logstash, Kibana. Elasticsearch хранит и ищет документы логов, Logstash принимает, парсит и обогащает события, Kibana дает поиск и dashboards. Сейчас вместо Elasticsearch часто встречается OpenSearch, а вместо Logstash часть parsing делает Beats или Fluent Bit.'
      },
      {
        title: 'Loki + Grafana',
        text: 'Loki хранит логи рядом с Grafana и хорошо подходит для Kubernetes. Он индексирует labels, а не весь текст логов, поэтому дешевле и проще для многих cloud-native сценариев. Поиск текста возможен, но главный принцип Loki - правильные labels и LogQL.'
      },
      {
        title: 'Сборщики логов',
        text: 'Filebeat, Fluent Bit и Fluentd читают файлы или stdout контейнеров, добавляют metadata и отправляют логи в Elasticsearch/OpenSearch, Loki, Kafka, S3 или другой backend. Fluent Bit легче и часто используется как DaemonSet в Kubernetes, Fluentd тяжелее и гибче, Filebeat часто идет рядом с Elastic stack.'
      },
      {
        title: 'Parsing',
        text: 'Parsing превращает сырой текст в поля: timestamp, level, service, request_id, status_code, duration_ms, user_agent. Для JSON-логов parsing проще, для plain text часто нужны regex, grok или parser rules. Без parsing поиск хуже и dashboards беднее.'
      },
      {
        title: 'Структурированные логи',
        text: 'Structured logging - запись логов в формате с полями, чаще всего JSON. Такой формат удобнее для Loki, Elasticsearch/OpenSearch и cloud logging: можно фильтровать по service, level, request_id, status_code и duration_ms.'
      },
      {
        title: 'Корреляция',
        text: 'Request id или correlation id связывает события одного запроса между ingress, backend, worker, очередью и базой. Без request id приходится искать по timestamp и догадкам, что сильно замедляет расследование.'
      },
      {
        title: 'Retention и стоимость',
        text: 'Логи быстро растут и стоят денег. Нужны retention policy, lifecycle/ILM, уровни логирования, sampling, фильтрация шумных сообщений и отдельное хранение audit/security логов. Debug logs в production без ограничений могут заполнить диск или поднять счет.'
      },
      {
        title: 'PII и секреты',
        text: 'В логи нельзя печатать passwords, tokens, private keys, cookies, Authorization header, полные персональные данные и платежную информацию. Нужны masking, allowlist полей, ограничение доступа к логам и регулярная проверка, что секреты не попадают в logging backend.'
      }
    ]),

    dataTable(
      'ELK и Loki + Grafana',
      [
        { key: 'stack', label: 'Стек' },
        { key: 'parts', label: 'Из чего состоит' },
        { key: 'bestFor', label: 'Когда удобен' }
      ],
      [
        {
          stack: 'ELK / OpenSearch',
          parts: 'Elasticsearch или OpenSearch, Logstash, Kibana, Beats.',
          bestFor: 'Мощный полнотекстовый поиск, сложный parsing, классические log-платформы, зрелые dashboards.'
        },
        {
          stack: 'Loki + Grafana',
          parts: 'Loki, Grafana, Promtail или Fluent Bit, LogQL.',
          bestFor: 'Kubernetes, связь метрик и логов в Grafana, дешевый label-based подход.'
        },
        {
          stack: 'Cloud logging',
          parts: 'Managed logging от облачного провайдера.',
          bestFor: 'Быстрый старт без эксплуатации backend-а, интеграция с cloud IAM и audit.'
        },
        {
          stack: 'S3 / object storage archive',
          parts: 'Сырой или сжатый log archive.',
          bestFor: 'Долгое хранение, compliance, дешевые архивы, редкий поиск.'
        }
      ]
    ),

    dataTable(
      'Компоненты ELK',
      [
        { key: 'component', label: 'Компонент' },
        { key: 'role', label: 'Роль' },
        { key: 'ops', label: 'Что важно DevOps' }
      ],
      [
        {
          component: 'Elasticsearch',
          role: 'Хранит документы логов, индексы и выполняет поиск.',
          ops: 'Disk, heap, shards, replicas, index lifecycle, slow queries, cluster health.'
        },
        {
          component: 'Logstash',
          role: 'Принимает, парсит, фильтрует и отправляет логи.',
          ops: 'Pipeline config, grok/json filters, throughput, DLQ, backpressure.'
        },
        {
          component: 'Kibana',
          role: 'UI для поиска, dashboards, index patterns/data views.',
          ops: 'Data views, saved objects, access control, dashboards.'
        },
        {
          component: 'Filebeat',
          role: 'Легкий агент чтения файлов логов.',
          ops: 'Inputs, multiline, modules, registry, output, backpressure.'
        },
        {
          component: 'OpenSearch',
          role: 'Форк Elasticsearch с OpenSearch Dashboards.',
          ops: 'Похожая эксплуатация: cluster health, shards, ILM/ISM, disk watermarks.'
        }
      ]
    ),

    dataTable(
      'Источники логов',
      [
        { key: 'source', label: 'Источник' },
        { key: 'where', label: 'Где лежит' },
        { key: 'notes', label: 'Что помнить' }
      ],
      [
        {
          source: 'Файлы серверов',
          where: '/var/log/nginx, /var/log/app, /var/log/postgresql.',
          notes: 'Нужны logrotate, права доступа, tailing agent и контроль заполнения диска.'
        },
        {
          source: 'systemd journal',
          where: 'journalctl, journald storage.',
          notes: 'Удобно для systemd-сервисов, unit status, restart и exit code.'
        },
        {
          source: 'Docker stdout/stderr',
          where: 'docker logs, json-file driver.',
          notes: 'Контейнер должен писать логи в stdout/stderr, а не только в файл внутри container FS.'
        },
        {
          source: 'Kubernetes Pod logs',
          where: 'kubectl logs, /var/log/containers на node.',
          notes: 'Агент DaemonSet собирает файлы container runtime и добавляет labels pod/namespace/container.'
        },
        {
          source: 'Ingress / nginx',
          where: 'access.log, error.log или controller logs.',
          notes: 'Главное место для HTTP status, upstream status, request time и 502/504.'
        },
        {
          source: 'Audit logs',
          where: 'Kubernetes audit, cloud audit, Vault audit, CI audit.',
          notes: 'Нужны для безопасности: кто изменил доступ, secret, infra или production.'
        }
      ]
    ),

    dataTable(
      'Сборщики логов',
      [
        { key: 'tool', label: 'Инструмент' },
        { key: 'role', label: 'Что делает' },
        { key: 'where', label: 'Где часто используется' }
      ],
      [
        {
          tool: 'Filebeat',
          role: 'Читает log files и отправляет в Elasticsearch/OpenSearch, Logstash или Kafka.',
          where: 'Классический ELK/OpenSearch stack на серверах и VM.'
        },
        {
          tool: 'Logstash',
          role: 'Тяжелый pipeline: input, filter, output, parsing, grok, enrichment.',
          where: 'Когда нужен сложный parsing и преобразование логов.'
        },
        {
          tool: 'Fluent Bit',
          role: 'Легкий агент для сбора, parsing и доставки логов.',
          where: 'Kubernetes DaemonSet, edge, контейнерная инфраструктура.'
        },
        {
          tool: 'Fluentd',
          role: 'Более тяжелый и гибкий collector с большим числом plugins.',
          where: 'Сложные pipelines и интеграции, где Fluent Bit недостаточно.'
        },
        {
          tool: 'Promtail',
          role: 'Агент Loki для чтения файлов и отправки логов с labels.',
          where: 'Классический стек Loki + Grafana.'
        }
      ]
    ),

    table('Команды для логов', [
      {
        command: 'journalctl -u nginx -n 50',
        meaning: 'Показывает последние 50 строк логов systemd-сервиса.',
        example: 'Когда сервис стартует через systemd.',
        note: 'Systemd logs',
        result: 'Jul 26 16:24:10 web-01 nginx[1270]: configuration file test is successful\nJul 26 16:24:11 web-01 systemd[1]: Started nginx.'
      },
      {
        command: 'journalctl -u app -f',
        meaning: 'Показывает поток логов сервиса в реальном времени.',
        example: 'Наблюдение за сервисом во время restart или deploy.',
        note: 'Follow logs',
        result: 'app[2112]: server started on :3000\napp[2112]: GET /health 200 4ms'
      },
      {
        command: 'tail -f /var/log/nginx/error.log',
        meaning: 'Показывает новые строки nginx error log.',
        example: 'Диагностика 502, TLS и upstream errors.',
        note: 'Nginx error log',
        result: 'connect() failed (111: Connection refused) while connecting to upstream'
      },
      {
        command: 'grep -R "ERROR" /var/log/app',
        meaning: 'Ищет ошибки во всех логах директории.',
        example: 'Когда неизвестно, в каком файле ошибка.',
        note: 'Поиск ошибки',
        result: '/var/log/app/api.log:ERROR database timeout\n/var/log/app/worker.log:ERROR queue connection lost'
      },
      {
        command: 'docker logs --tail=100 api',
        meaning: 'Показывает последние строки логов контейнера.',
        example: 'Когда сервис запущен в Docker.',
        note: 'Docker logs',
        result: 'INFO listening on :3000\nERROR failed to connect to postgres'
      },
      {
        command: 'kubectl logs deployment/api -n app --tail=100',
        meaning: 'Показывает последние логи Pod-ов Deployment.',
        example: 'Диагностика приложения в Kubernetes.',
        note: 'Kubernetes logs',
        result: 'INFO app started\nERROR redis connection refused'
      },
      {
        command: 'kubectl logs pod/api-123 -n app --previous',
        meaning: 'Показывает логи предыдущего запуска контейнера.',
        example: 'CrashLoopBackOff и быстрые падения контейнера.',
        note: 'Previous logs',
        result: 'panic: missing DATABASE_URL\ncontainer exited with code 1'
      },
      {
        command: 'kubectl get events -n app --sort-by=.metadata.creationTimestamp',
        meaning: 'Показывает события Kubernetes в порядке появления.',
        example: 'FailedScheduling, FailedMount, ImagePullBackOff, Unhealthy.',
        note: 'Kubernetes events',
        result: 'Warning  FailedPull  pod/api-123  failed to pull image\nWarning  BackOff     pod/api-123  back-off restarting failed container'
      },
      {
        command: 'logcli query \'{namespace="app", app="api"} |= "ERROR"\' --since=1h',
        meaning: 'Ищет ERROR в Loki через LogQL.',
        example: 'Поиск ошибок приложения в Loki.',
        note: 'Loki query',
        result: '2026-07-26T18:04:11Z ERROR database timeout\n2026-07-26T18:05:43Z ERROR redis connection refused'
      },
      {
        command: 'curl -s http://elasticsearch:9200/_cluster/health',
        meaning: 'Проверяет health Elasticsearch-кластера.',
        example: 'Диагностика backend-а ELK.',
        note: 'Elasticsearch health',
        result: '{"status":"green","number_of_nodes":3,"active_shards":42}'
      },
      {
        command: 'filebeat test config',
        meaning: 'Проверяет конфигурацию Filebeat.',
        example: 'Перед перезапуском агента сбора логов.',
        note: 'Filebeat config',
        result: 'Config OK'
      },
      {
        command: 'fluent-bit -c fluent-bit.conf --dry-run',
        meaning: 'Проверяет конфигурацию Fluent Bit без запуска полноценного pipeline.',
        example: 'Перед выкладкой DaemonSet или локального collector-а.',
        note: 'Fluent Bit config',
        result: 'configuration test is successful'
      }
    ]),

    code(
      'Пример JSON-лога приложения',
      `{
  "timestamp": "2026-07-26T18:04:11.120Z",
  "level": "error",
  "service": "api",
  "environment": "prod",
  "request_id": "req-8f91",
  "method": "GET",
  "path": "/orders/42",
  "status_code": 500,
  "duration_ms": 184,
  "message": "database timeout"
}`
    ),

    code(
      'Пример Fluent Bit для Kubernetes -> Loki',
      `[INPUT]
    Name              tail
    Path              /var/log/containers/*.log
    Parser            docker
    Tag               kube.*

[FILTER]
    Name              kubernetes
    Match             kube.*
    Merge_Log         On
    Keep_Log          Off

[OUTPUT]
    Name              loki
    Match             kube.*
    Host              loki.logging.svc.cluster.local
    Labels            job=fluent-bit, namespace=$kubernetes['namespace_name'], pod=$kubernetes['pod_name']`
    ),

    code(
      'Пример Logstash pipeline',
      `input {
  beats {
    port => 5044
  }
}

filter {
  json {
    source => "message"
    skip_on_invalid_json => true
  }
}

output {
  elasticsearch {
    hosts => ["http://elasticsearch:9200"]
    index => "app-logs-%{+YYYY.MM.dd}"
  }
}`
    ),

    practiceGuide('Практика по логам', [
      {
        title: 'Собрать логи приложения в Loki',
        goal: 'Приложение пишет в stdout, Fluent Bit собирает Pod logs, Grafana ищет по labels.',
        steps: [
          {
            title: 'Формат логов',
            text: 'Настроить приложение на JSON-логи в stdout/stderr. Минимальные поля: timestamp, level, service, environment, request_id, message, status_code, duration_ms.'
          },
          {
            title: 'Сборщик',
            text: 'Развернуть Fluent Bit или Promtail как DaemonSet. Агент читает /var/log/containers/*.log на каждой node и добавляет Kubernetes metadata.'
          },
          {
            title: 'Labels',
            text: 'Для Loki выбрать стабильные labels: namespace, app, container, environment. Не добавлять request_id или user_id в labels, иначе появится high cardinality.'
          },
          {
            title: 'Проверка в Grafana',
            text: 'В Explore выполнить запрос по app и namespace, затем найти тестовую ошибку по тексту ERROR или request_id.',
            commands: ['logcli query \'{namespace="app", app="api"} |= "ERROR"\' --since=1h'],
            result: 'Ошибка видна в Loki, рядом есть pod, namespace, container и request_id.'
          }
        ],
        check: 'Итоговая проверка: после рестарта Pod старые логи остаются в Loki, а новые появляются без ручного доступа к node.'
      },
      {
        title: 'Собрать ELK pipeline',
        goal: 'Filebeat читает файлы, Logstash парсит, Elasticsearch хранит, Kibana ищет.',
        steps: [
          {
            title: 'Filebeat input',
            text: 'Настроить Filebeat на чтение /var/log/app/*.log или nginx logs. Для multiline stacktrace добавить multiline rules, чтобы stacktrace не распадался на десятки событий.'
          },
          {
            title: 'Logstash filter',
            text: 'Добавить json filter для structured logs или grok для plain text. Обогатить событие service, environment и host.'
          },
          {
            title: 'Elasticsearch index',
            text: 'Отправлять события в daily index или data stream. Настроить lifecycle policy: hot storage для свежих логов, delete/archive для старых.'
          },
          {
            title: 'Kibana data view',
            text: 'Создать data view app-logs-* и проверить поиск по service, level, request_id и status_code.'
          },
          {
            title: 'Проверка pipeline',
            text: 'Сгенерировать тестовую ошибку и убедиться, что она видна в Kibana вместе с распарсенными полями.',
            commands: ['filebeat test config', 'curl -s http://elasticsearch:9200/_cluster/health']
          }
        ],
        check: 'Итоговая проверка: лог проходит путь source -> Filebeat -> Logstash -> Elasticsearch -> Kibana.'
      },
      {
        title: 'Настроить полезный формат логов',
        goal: 'Логи помогают связывать запрос между сервисами.',
        steps: [
          {
            title: 'Обязательные поля',
            text: 'Добавить timestamp, level, service, environment, request_id, method, path, status_code, duration_ms и message.'
          },
          {
            title: 'Request id',
            text: 'На входе генерировать или принимать X-Request-ID и прокидывать его в downstream-сервисы. Это связывает логи frontend, backend, proxy, очереди и базы.'
          },
          {
            title: 'Секреты',
            text: 'Настроить masking для tokens, passwords, cookies и Authorization header. Debug log не должен печатать env целиком.'
          },
          {
            title: 'Проверка поиска',
            text: 'Найти один тестовый запрос в централизованной системе по request_id.',
            result: 'Видна цепочка запроса и время на каждом участке.'
          }
        ],
        check: 'Итоговая проверка: один request_id находится во всех нужных источниках логов.'
      },
      {
        title: 'Настроить retention логов',
        goal: 'Логи не заполняют диск и не создают лишнюю стоимость.',
        steps: [
          {
            title: 'Классы логов',
            text: 'Разделить application logs, access logs, audit logs и debug logs. Для разных классов может быть разный retention.'
          },
          {
            title: 'Lifecycle',
            text: 'Для Elasticsearch/OpenSearch настроить ILM/ISM. Для Loki настроить retention через compactor. Для файлов на сервере настроить logrotate.'
          },
          {
            title: 'Архив',
            text: 'Старые audit или compliance логи можно переносить в object storage с lifecycle policy.'
          },
          {
            title: 'Проверка',
            text: 'Проверить рост индексов, свободное место, retention policy и удаление старых данных.'
          }
        ],
        check: 'Итоговая проверка: свежие логи доступны быстро, старые удаляются или архивируются по правилу.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Зачем нужна централизованная система логов?',
        text: 'Она сохраняет логи после падения сервера, пересоздания контейнера или переезда Pod-а. Также она дает единый поиск по всем сервисам, request_id, времени и уровню ошибки. Без централизации расследование часто превращается в ручной обход серверов.'
      },
      {
        title: 'Что входит в ELK stack?',
        text: 'Классический ELK состоит из Elasticsearch, Logstash и Kibana. Elasticsearch хранит и ищет логи, Logstash парсит и обогащает события, Kibana дает UI для поиска и dashboards. В реальности рядом часто используются Beats, OpenSearch или Fluent Bit.'
      },
      {
        title: 'Чем Loki отличается от Elasticsearch?',
        text: 'Elasticsearch индексирует документы и хорошо подходит для мощного полнотекстового поиска. Loki индексирует labels, а не весь текст, поэтому часто дешевле и проще для Kubernetes-логов. В Loki особенно важно правильно выбрать labels и не создать high cardinality.'
      },
      {
        title: 'Что такое Logstash?',
        text: 'Logstash - pipeline для логов: принимает события, парсит их, преобразует, обогащает и отправляет дальше. Он полезен для сложного parsing, grok, нормализации полей и маршрутизации в разные outputs.'
      },
      {
        title: 'Что такое Filebeat?',
        text: 'Filebeat - легкий агент Elastic stack для чтения файлов логов и отправки их в Elasticsearch, Logstash или другой output. Он хранит registry позиции чтения, чтобы не перечитывать файл с начала после restart.'
      },
      {
        title: 'Чем Fluent Bit отличается от Fluentd?',
        text: 'Fluent Bit легче, быстрее и часто используется как DaemonSet в Kubernetes. Fluentd тяжелее, но имеет больше plugins и возможностей для сложных pipelines. Часто Fluent Bit собирает на nodes, а Fluentd или backend выполняет более тяжелую обработку.'
      },
      {
        title: 'Откуда берутся логи в Kubernetes?',
        text: 'Приложение пишет в stdout/stderr. Container runtime сохраняет поток в файлы на node, обычно под /var/log/containers или связанными путями. kubectl logs читает эти данные через kubelet, а collector DaemonSet забирает их в централизованное хранилище.'
      },
      {
        title: 'Почему приложение в контейнере должно писать логи в stdout/stderr?',
        text: 'Это стандарт контейнерной среды. Runtime и Kubernetes умеют собирать stdout/stderr, показывать их через docker logs или kubectl logs и отдавать агентам. Если приложение пишет только в файл внутри контейнера, эти логи проще потерять при пересоздании.'
      },
      {
        title: 'Что такое structured logging?',
        text: 'Structured logging - запись логов в формате с полями, чаще всего JSON. Это позволяет фильтровать по service, level, request_id, status_code, duration_ms и строить dashboards без сложного regex.'
      },
      {
        title: 'Что такое correlation id?',
        text: 'Correlation id или request id связывает события одного запроса между сервисами. Без него сложно понять, какой лог backend относится к конкретному запросу ingress, worker или frontend.'
      },
      {
        title: 'Почему нельзя писать секреты в логи?',
        text: 'Логи часто хранятся долго, доступны большему кругу людей и отправляются во внешние системы. Попавший туда token или пароль может дать доступ к production. Секреты должны маскироваться до записи в лог.'
      },
      {
        title: 'Что такое retention логов?',
        text: 'Retention - срок хранения логов. Он нужен, чтобы управлять стоимостью, диском и требованиями безопасности. Например application logs хранятся 14-30 дней, audit logs могут храниться дольше, debug logs должны быть краткоживущими.'
      },
      {
        title: 'Что делать, если контейнер падает слишком быстро?',
        text: 'В Kubernetes используется kubectl logs --previous, потому что текущий контейнер уже мог перезапуститься. Дополнительно смотреть describe pod, events, exit code, env/config errors и startup command.'
      },
      {
        title: 'Как искать проблему по логам во время инцидента?',
        text: 'Сначала фиксируется время и симптом, затем ищется входной запрос в ingress/access logs, потом тот же request_id в приложении, очереди и базе. Параллельно проверяются метрики error rate и latency, чтобы увидеть масштаб проблемы.'
      },
      {
        title: 'Какие поля должны быть в хороших логах приложения?',
        text: 'Минимум: timestamp, level, service, environment, request_id, message. Для HTTP полезны method, path, status_code, duration_ms, upstream/service dependency и error code. Для workers полезны job_id, queue, attempt и duration.'
      }
    ])
  ]
}
