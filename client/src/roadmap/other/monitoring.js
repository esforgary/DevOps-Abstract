import { dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-monitoring',
  title: 'Мониторинг',
  summary: 'Prometheus, Grafana, Alertmanager, exporters, Zabbix, SLO, RED/USE и практика.',
  blocks: [
    paragraph(
      'Мониторинг как база',
      'Мониторинг должен быть почти в любом проекте. Без него непонятно, работает ли сервис, когда началась проблема, что именно деградирует и как проверить результат исправления. Метрики показывают численное состояние системы, логи объясняют события, traces связывают путь запроса, а алерты зовут человека при проблеме, требующей действия.'
    ),

    paragraph(
      'Стандартный набор DevOps',
      'Для junior+ обязательно понимать Prometheus, Grafana, Alertmanager, exporters, базовый PromQL, типы метрик, подходы Golden Signals, USE и RED. Дополнительно полезно знать Zabbix, потому что он часто встречается в старой и классической инфраструктуре.'
    ),

    list('Prometheus: что знать обязательно', [
      {
        title: 'Сбор и работа с метриками',
        text: 'Prometheus собирает числовые временные ряды. Каждая метрика имеет имя, набор labels, timestamp и значение. Например http_requests_total{service="api",status="500"} 42. Дальше эти данные используются для графиков, alert rules и расследования инцидентов.'
      },
      {
        title: 'Pull model',
        text: 'Prometheus обычно работает pull-моделью: сам ходит на HTTP endpoint /metrics у targets и забирает значения. Если target не отвечает, Prometheus видит это через метрику up == 0. Это удобно для диагностики: видно не только значение метрик, но и факт, что источник метрик доступен.'
      },
      {
        title: 'Target, job и scrape interval',
        text: 'Target - конкретный endpoint, который Prometheus опрашивает. Job - логическая группа targets, например node-exporter или api. Scrape interval задает, как часто Prometheus ходит за метриками. Слишком редкий scrape скрывает короткие пики, слишком частый увеличивает нагрузку и объем данных.'
      },
      {
        title: 'Labels',
        text: 'Labels позволяют фильтровать и агрегировать метрики: service, instance, job, namespace, pod, status. Хорошие labels помогают искать проблему. Плохие labels с user_id, request_id или session_id создают high cardinality и могут положить Prometheus по памяти.'
      },
      {
        title: 'Типы метрик',
        text: 'Базовые типы: counter, gauge, histogram и summary. Counter только растет и подходит для количества событий. Gauge может расти и падать, например CPU temperature или active connections. Histogram и summary нужны для latency и распределений.'
      },
      {
        title: 'Основы PromQL',
        text: 'PromQL - язык запросов Prometheus. Минимум: фильтры по labels, rate для counters, sum/avg/max by для агрегаций, histogram_quantile для latency percentiles, сравнения для алертов и понимание range vector вида [5m].'
      },
      {
        title: 'Exporters',
        text: 'Exporter превращает состояние сервиса в Prometheus metrics. Node exporter дает Linux-метрики, blackbox exporter проверяет endpoints, postgres exporter дает PostgreSQL-метрики, redis exporter - Redis, kube-state-metrics - Kubernetes objects.'
      },
      {
        title: 'Alert rules',
        text: 'Alert rule - PromQL-условие, которое превращается в firing alert. В правиле важны expression, for, labels и annotations. Хороший алерт содержит service, environment, severity, краткое описание и ссылку на dashboard/runbook.'
      },
      {
        title: 'Alertmanager',
        text: 'Alertmanager получает alerts от Prometheus, группирует их, подавляет дубли, применяет silence, inhibition и routing, затем отправляет уведомления в нужный канал. Он не собирает метрики сам, а управляет доставкой алертов.'
      },
      {
        title: 'Service discovery',
        text: 'Вместо ручного списка targets Prometheus может находить их через Kubernetes, Consul, cloud APIs или static configs. В Kubernetes часто используются ServiceMonitor/PodMonitor через Prometheus Operator.'
      },
      {
        title: 'Retention и remote write',
        text: 'Retention определяет, как долго Prometheus хранит данные локально. Для долгого хранения или большой инфраструктуры используют remote write в Thanos, Cortex, Mimir или VictoriaMetrics. Важно понимать, что локальный Prometheus не бесконечное хранилище.'
      },
      {
        title: 'Pushgateway',
        text: 'Pushgateway нужен для короткоживущих batch jobs, которые не успевает scrape-ить Prometheus. Обычные long-running сервисы лучше мониторить pull-моделью. Pushgateway не должен превращаться в общий способ пушить любые метрики.'
      }
    ]),

    dataTable(
      'Типы метрик Prometheus',
      [
        { key: 'type', label: 'Тип' },
        { key: 'meaning', label: 'Что означает' },
        { key: 'example', label: 'Пример' }
      ],
      [
        {
          type: 'Counter',
          meaning: 'Значение только растет и может сброситься при restart процесса.',
          example: 'http_requests_total, errors_total, jobs_processed_total.'
        },
        {
          type: 'Gauge',
          meaning: 'Значение может расти и падать.',
          example: 'memory_usage_bytes, active_connections, queue_depth.'
        },
        {
          type: 'Histogram',
          meaning: 'Распределение значений по buckets, удобно для percentiles.',
          example: 'http_request_duration_seconds_bucket.'
        },
        {
          type: 'Summary',
          meaning: 'Percentiles считаются на стороне клиента.',
          example: 'request_duration_seconds{quantile="0.95"}.'
        },
        {
          type: 'Info',
          meaning: 'Метрика с информационными labels, обычно значение 1.',
          example: 'build_info{version="1.4.2",commit="abc"} 1.'
        }
      ]
    ),

    dataTable(
      'Основные exporters',
      [
        { key: 'exporter', label: 'Exporter' },
        { key: 'source', label: 'Что собирает' },
        { key: 'use', label: 'Когда нужен' }
      ],
      [
        {
          exporter: 'node_exporter',
          source: 'CPU, RAM, disk, network, load average, filesystem, system metrics.',
          use: 'Почти на каждом Linux-сервере.'
        },
        {
          exporter: 'blackbox_exporter',
          source: 'HTTP/TCP/ICMP проверки снаружи.',
          use: 'Проверка endpoints, TLS, status code, latency.'
        },
        {
          exporter: 'postgres_exporter',
          source: 'Connections, locks, replication lag, database size, slow indicators.',
          use: 'PostgreSQL в production или staging.'
        },
        {
          exporter: 'redis_exporter',
          source: 'Memory, clients, evictions, hit ratio, keyspace, replication.',
          use: 'Redis cache/session/rate limit.'
        },
        {
          exporter: 'kube-state-metrics',
          source: 'Kubernetes objects: Deployments, Pods, HPA, PVC, Jobs.',
          use: 'Мониторинг состояния Kubernetes-ресурсов.'
        },
        {
          exporter: 'cAdvisor / kubelet metrics',
          source: 'Container CPU, memory, filesystem и network usage.',
          use: 'Мониторинг контейнеров и Pod-ов.'
        },
        {
          exporter: 'nginx_exporter',
          source: 'Nginx status metrics.',
          use: 'Контроль reverse proxy или ingress edge.'
        },
        {
          exporter: 'clickhouse_exporter',
          source: 'Queries, merges, parts, replication, disk, errors.',
          use: 'ClickHouse для логов/аналитики.'
        }
      ]
    ),

    list('Grafana: что знать обязательно', [
      {
        title: 'Визуализация и dashboards',
        text: 'Grafana превращает метрики, логи и traces в dashboard. Хороший dashboard отвечает на рабочие вопросы: сервис жив, error rate растет, latency нормальная, диски не заполнены, база отвечает, очередь не копится, Kubernetes rollout не завис.'
      },
      {
        title: 'Источники данных',
        text: 'Datasource - источник данных для Grafana: Prometheus, Loki, Tempo, PostgreSQL, ClickHouse, Elasticsearch/OpenSearch, cloud monitoring. Один dashboard может показывать данные из разных источников.'
      },
      {
        title: 'Panels',
        text: 'Panel - отдельный график, таблица, stat, gauge, heatmap или logs-view. Тип panel выбирается по вопросу. Для текущего значения подходит Stat, для тренда - Time series, для percentiles - график, для статусов targets - Table.'
      },
      {
        title: 'Переменные',
        text: 'Variables позволяют переключать environment, service, namespace, pod, instance или datasource без копирования dashboard. Например один dashboard приложения может работать для dev, staging и prod через переменную $environment.'
      },
      {
        title: 'Annotations',
        text: 'Annotations отмечают важные события на графиках: deploy, incident, maintenance, restart. Они помогают понять, совпал ли рост ошибок с релизом или изменением инфраструктуры.'
      },
      {
        title: 'Dashboard hygiene',
        text: 'Dashboard должен быть читаемым: верхний ряд - пользовательское влияние, ниже ресурсы и зависимости, затем детали. Слишком много графиков без структуры замедляет диагностику.'
      },
      {
        title: 'Provisioning',
        text: 'Grafana dashboards, datasources и alert rules можно хранить как код через provisioning, Helm chart или Terraform provider. Это полезно, чтобы dashboards не терялись и проходили review.'
      }
    ]),

    list('Alertmanager: что знать обязательно', [
      {
        title: 'Routing',
        text: 'Routing отправляет алерты в разные каналы по labels: team, service, severity, environment. Например production critical идет в on-call, warning - в рабочий чат, dev - только команде разработки.'
      },
      {
        title: 'Grouping',
        text: 'Grouping объединяет похожие алерты в одно уведомление. Если упала node и с нее исчезли десятки targets, человек не должен получить десятки одинаковых сообщений.'
      },
      {
        title: 'Silence',
        text: 'Silence временно подавляет ожидаемые алерты, например во время maintenance. Silence должен иметь автора, причину и срок окончания, иначе легко скрыть настоящую проблему.'
      },
      {
        title: 'Inhibition',
        text: 'Inhibition подавляет вторичные алерты при первичной причине. Например если node down, можно подавить алерты target down для сервисов на этой node.'
      },
      {
        title: 'Runbook',
        text: 'Runbook - инструкция рядом с алертом: что проверить, где dashboard, какие команды выполнить, когда эскалировать. Алерт без runbook часто превращается в шум.'
      }
    ]),

    list('Подходы: что вообще мониторить', [
      {
        title: '4 золотых сигнала',
        text: 'Golden Signals: latency, traffic, errors, saturation. Это базовый подход из SRE-практики. Latency показывает время ответа, traffic - объем запросов, errors - долю ошибок, saturation - близость системы к пределу ресурсов.'
      },
      {
        title: 'USE-метод',
        text: 'USE: Utilization, Saturation, Errors. Подходит для ресурсов: CPU, RAM, disk, network. Нужно понимать, насколько ресурс занят, есть ли очередь/ожидание и есть ли ошибки.'
      },
      {
        title: 'RED-метод',
        text: 'RED: Rate, Errors, Duration. Подходит для сервисов, которые обрабатывают запросы. Rate - сколько запросов идет, Errors - сколько падает, Duration - сколько длится обработка.'
      },
      {
        title: 'SLO и error budget',
        text: 'SLO - измеримая цель надежности, например 99.9% успешных запросов за 30 дней. Error budget показывает, сколько ошибок еще допустимо. Это помогает решать, фокусироваться на скорости релизов или стабилизации.'
      },
      {
        title: 'Symptom-based alerts',
        text: 'Алерты лучше строить на симптомах влияния: высокий 5xx, endpoint down, latency выше нормы, диск почти заполнен, backup failed. CPU 90% сам по себе не всегда авария, если сервис работает нормально.'
      },
      {
        title: 'Alert fatigue',
        text: 'Alert fatigue появляется, когда уведомлений слишком много и они не требуют действия. Люди начинают игнорировать мониторинг. Хороший алерт редкий, понятный, важный и ведет к конкретной проверке.'
      }
    ]),

    dataTable(
      'Что мониторить по слоям',
      [
        { key: 'layer', label: 'Слой' },
        { key: 'metrics', label: 'Метрики' },
        { key: 'alerts', label: 'Типовые алерты' }
      ],
      [
        {
          layer: 'Linux node',
          metrics: 'CPU, RAM, load average, disk usage, disk IO, network, open files, systemd services.',
          alerts: 'Node down, disk > 85%, high IO wait, memory pressure, service failed.'
        },
        {
          layer: 'HTTP application',
          metrics: 'Request rate, 4xx/5xx, latency p50/p95/p99, saturation, restarts.',
          alerts: 'High 5xx, endpoint down, p95 latency high, crash loop.'
        },
        {
          layer: 'Database',
          metrics: 'Connections, locks, slow queries, replication lag, disk, cache hit, backup result.',
          alerts: 'DB down, replication lag, disk full, backup failed, too many connections.'
        },
        {
          layer: 'Redis',
          metrics: 'Used memory, maxmemory, evicted_keys, hit/miss ratio, connected clients, latency.',
          alerts: 'Redis down, memory near limit, evictions grow, rejected connections.'
        },
        {
          layer: 'Queue',
          metrics: 'Queue depth, consumer lag, publish/consume rate, processing time, DLQ size.',
          alerts: 'Lag grows, DLQ not empty, consumers zero, queue depth too high.'
        },
        {
          layer: 'Kubernetes',
          metrics: 'Pod Ready, restarts, node status, HPA, PVC usage, rollout, requests/limits.',
          alerts: 'Pod unavailable, node NotReady, Pending pods, rollout stuck, PVC full.'
        },
        {
          layer: 'Network',
          metrics: 'Endpoint availability, DNS, TLS expiry, packet loss, response code, latency.',
          alerts: 'TLS expires soon, healthcheck failed, DNS target wrong, high packet loss.'
        },
        {
          layer: 'CI/CD',
          metrics: 'Pipeline duration, failure rate, deploy frequency, rollback count.',
          alerts: 'Production deploy failed, pipeline stuck, artifact publish failed.'
        }
      ]
    ),

    table('PromQL и проверки', [
      {
        command: 'up == 0',
        meaning: 'Показывает targets, которые Prometheus не смог scrape-ить.',
        example: 'Проверка доступности exporter-ов и endpoints.',
        note: 'Target down',
        result: 'up{job="api",instance="10.0.1.20:9100"} 0'
      },
      {
        command: 'rate(http_requests_total[5m])',
        meaning: 'Считает скорость роста counter за 5 минут.',
        example: 'Базовый расчет request rate.',
        note: 'Rate',
        result: 'api: 24.7 req/s'
      },
      {
        command: 'sum by (status) (rate(http_requests_total[5m]))',
        meaning: 'Группирует request rate по HTTP status.',
        example: 'Быстро увидеть долю 2xx/4xx/5xx.',
        note: 'Status groups',
        result: 'status=200 22.9 req/s\nstatus=500 0.8 req/s'
      },
      {
        command: 'rate(http_requests_total{status=~"5.."}[5m])',
        meaning: 'Считает скорость 5xx-ошибок за 5 минут.',
        example: 'Алерт на рост серверных ошибок.',
        note: 'Error rate',
        result: 'api 0.42 req/s'
      },
      {
        command: 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))',
        meaning: 'Считает p95 latency по histogram buckets.',
        example: 'Проверка деградации ответа приложения.',
        note: 'p95 latency',
        result: 'api p95 = 0.84s'
      },
      {
        command: '100 - (node_filesystem_avail_bytes / node_filesystem_size_bytes * 100)',
        meaning: 'Показывает процент занятого места на диске.',
        example: 'Алерт до заполнения диска.',
        note: 'Disk used',
        result: '/var/lib/postgresql used = 87.6%'
      },
      {
        command: 'sum by (pod) (rate(container_cpu_usage_seconds_total[5m]))',
        meaning: 'Показывает CPU usage Pod-ов.',
        example: 'Поиск нагруженного Pod в Kubernetes.',
        note: 'Pod CPU',
        result: 'api-7c9b 0.42 cores\nworker-55d2 1.18 cores'
      }
    ]),

    list('Zabbix: что знать дополнительно', [
      {
        title: 'Где встречается Zabbix',
        text: 'Zabbix часто встречается в классической инфраструктуре: серверы, сетевое оборудование, VM, базы, SNMP, legacy-сервисы. Prometheus чаще идет рядом с cloud-native и Kubernetes, но Zabbix все еще распространен в компаниях.'
      },
      {
        title: 'Agent и Server',
        text: 'Zabbix Agent ставится на сервер и собирает локальные метрики. Zabbix Server хранит данные, считает triggers и отправляет notifications. Есть active и passive checks: либо server опрашивает agent, либо agent сам отправляет данные server-у.'
      },
      {
        title: 'Items',
        text: 'Item - конкретная метрика или проверка: CPU load, free disk, process status, response time. Items могут приходить от agent, SNMP, HTTP check, external script, database check и других источников.'
      },
      {
        title: 'Triggers',
        text: 'Trigger - условие проблемы. Например disk free < 10% или service unavailable. В Zabbix важно настраивать severity, dependencies и recovery expression, чтобы не получать лишний шум.'
      },
      {
        title: 'Templates',
        text: 'Template - набор items, triggers, graphs и discovery rules для одинаковых хостов. Например Linux by Zabbix agent или PostgreSQL template. Templates помогают стандартизировать мониторинг.'
      },
      {
        title: 'Discovery',
        text: 'Discovery автоматически находит сетевые интерфейсы, диски, процессы, базы или hosts. Это полезно, чтобы не добавлять вручную каждый filesystem или interface.'
      },
      {
        title: 'Zabbix и Prometheus',
        text: 'Zabbix сильнее в традиционном host/network monitoring и SNMP. Prometheus сильнее в time-series, labels, cloud-native и Kubernetes. На практике они могут сосуществовать: Zabbix для железа и legacy, Prometheus для сервисов и Kubernetes.'
      }
    ]),

    practiceGuide('Практика по мониторингу', [
      {
        title: 'Поднять минимальный стек',
        goal: 'Prometheus, Grafana, node exporter и Alertmanager.',
        steps: [
          {
            title: 'Prometheus',
            text: 'Настроить scrape targets: сам Prometheus, node exporter и приложение с /metrics. Проверить страницу targets и ошибки scrape.',
            commands: ['prometheus --config.file=prometheus.yml', 'curl http://localhost:9090/-/ready']
          },
          {
            title: 'Node exporter',
            text: 'Запустить node exporter на Linux-сервере и добавить его target в prometheus.yml. Проверить, что метрики node_cpu_seconds_total и node_filesystem_* появились.',
            commands: ['curl http://node-01:9100/metrics | head']
          },
          {
            title: 'Grafana',
            text: 'Добавить Prometheus datasource и собрать dashboard с CPU, RAM, disk, request rate, error rate и latency.',
            result: 'Dashboard показывает живые данные, а переменная environment позволяет переключать окружение.'
          },
          {
            title: 'Alertmanager',
            text: 'Подключить Alertmanager к Prometheus, настроить receiver и группировку алертов.',
            result: 'Prometheus видит Alertmanager в Status -> Runtime & Build Information или через config.'
          },
          {
            title: 'Проверка алерта',
            text: 'Остановить тестовый exporter или сервис и убедиться, что alert переходит в pending, затем firing, после чего приходит уведомление.',
            result: 'Алерт сработал, сообщение содержит service, environment, severity, dashboard и runbook.'
          }
        ],
        check: 'Итоговая проверка: targets зеленые, dashboard показывает данные, alert доставляется, silence работает.'
      },
      {
        title: 'Собрать dashboard приложения',
        goal: 'Dashboard должен помогать во время инцидента.',
        steps: [
          {
            title: 'Верхний ряд',
            text: 'Показать availability, request rate, error rate и latency p95/p99. Это отвечает на вопрос, страдают ли пользователи.'
          },
          {
            title: 'Ресурсы',
            text: 'Добавить CPU, memory, restarts, replicas, HPA и saturation. Это помогает понять, связано ли падение с ресурсами.'
          },
          {
            title: 'Зависимости',
            text: 'Добавить panels по базе, Redis, очередям, внешним API и Kubernetes rollout, если они есть в сервисе.'
          },
          {
            title: 'Переменные',
            text: 'Добавить variables для environment, namespace, service, pod и instance. Один dashboard должен переиспользоваться, а не копироваться под каждый сервис.'
          },
          {
            title: 'Ссылки',
            text: 'Добавить ссылки на логи, runbook, ArgoCD Application, Kubernetes namespace и dashboard инфраструктуры.'
          }
        ],
        check: 'Итоговая проверка: по dashboard можно за 1-2 минуты понять, где вероятный источник проблемы.'
      },
      {
        title: 'Настроить полезный алерт',
        goal: 'Алерт должен требовать действия, а не просто шуметь.',
        steps: [
          {
            title: 'Выбор симптома',
            text: 'Выбрать пользовательский симптом: endpoint down, высокий 5xx, p95 latency выше нормы, диск почти заполнен, backup failed или replication lag.'
          },
          {
            title: 'Порог и окно',
            text: 'Выбрать threshold и for, чтобы не ловить секундные всплески. Например error rate высокий 10 минут подряд.'
          },
          {
            title: 'Labels',
            text: 'Добавить labels severity, team, service и environment, чтобы Alertmanager правильно маршрутизировал уведомление.'
          },
          {
            title: 'Annotations',
            text: 'В alert добавить summary, description, dashboard link, logs link и runbook link.'
          },
          {
            title: 'Тест',
            text: 'Искусственно создать условие и убедиться, что алерт пришел в правильный канал, а после восстановления закрылся.'
          }
        ],
        check: 'Итоговая проверка: получатель понимает, что сломалось, где смотреть и почему это важно.'
      },
      {
        title: 'Добавить мониторинг базы',
        goal: 'PostgreSQL или Redis видны в Grafana и имеют базовые алерты.',
        steps: [
          {
            title: 'Exporter',
            text: 'Запустить postgres_exporter или redis_exporter с учетными данными только для мониторинга.'
          },
          {
            title: 'Scrape target',
            text: 'Добавить exporter в Prometheus и проверить up == 1.'
          },
          {
            title: 'Dashboard',
            text: 'Добавить panels по connections, latency, memory/disk, replication lag, slow indicators и availability.'
          },
          {
            title: 'Alerts',
            text: 'Добавить алерты database down, disk high, replication lag, too many connections или Redis memory near limit.'
          }
        ],
        check: 'Итоговая проверка: проблема базы видна до того, как приложение массово начнет падать.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Чем monitoring отличается от observability?',
        text: 'Monitoring чаще отвечает на заранее известные вопросы через метрики и алерты. Observability шире: система дает достаточно данных, чтобы исследовать неизвестные проблемы через метрики, логи, traces и контекст.'
      },
      {
        title: 'Как работает Prometheus pull model?',
        text: 'Prometheus сам опрашивает targets по HTTP endpoint /metrics. Это упрощает обнаружение недоступных targets: если scrape не прошел, метрика up становится 0. В push-модели источник сам отправляет метрики, но для обычных сервисов Prometheus чаще используют именно pull.'
      },
      {
        title: 'Какие типы метрик есть в Prometheus?',
        text: 'Counter только растет и используется для количества событий. Gauge может расти и падать. Histogram собирает распределение по buckets и подходит для percentiles. Summary считает quantiles на стороне клиента. Info хранит metadata через labels.'
      },
      {
        title: 'Что такое PromQL rate?',
        text: 'rate считает скорость роста counter за окно времени. Он нужен, потому что counter постоянно растет, а для графика чаще нужна скорость: запросов в секунду, ошибок в секунду, обработанных задач в секунду.'
      },
      {
        title: 'Что такое labels в Prometheus?',
        text: 'Labels - измерения временного ряда: job, instance, service, namespace, status. Они позволяют фильтровать и агрегировать метрики. Слишком много уникальных labels приводит к high cardinality и нагрузке на Prometheus.'
      },
      {
        title: 'Почему high cardinality опасна?',
        text: 'Каждая уникальная комбинация labels создает отдельный time series. Если в label попадает user_id, request_id или session_id, число рядов взрывается, Prometheus начинает потреблять много памяти и может деградировать.'
      },
      {
        title: 'Что такое exporter?',
        text: 'Exporter отдает метрики сервиса или системы в формате Prometheus. Он нужен, если сам сервис не умеет отдавать /metrics. Примеры: node_exporter, postgres_exporter, redis_exporter, blackbox_exporter.'
      },
      {
        title: 'Что такое Alertmanager?',
        text: 'Alertmanager принимает alerts от Prometheus, группирует, подавляет, маршрутизирует и отправляет уведомления. Он помогает не заваливать людей дублями и отправлять разные alerts разным командам.'
      },
      {
        title: 'Что такое Grafana datasource?',
        text: 'Datasource - источник данных для Grafana. Например Prometheus для метрик, Loki для логов, Tempo для traces, ClickHouse или PostgreSQL для SQL-данных. Dashboard строит panels поверх одного или нескольких datasources.'
      },
      {
        title: 'Зачем нужны переменные в Grafana?',
        text: 'Variables позволяют делать один переиспользуемый dashboard. Например переключать environment, namespace, service или pod без копирования dashboard под каждую сущность.'
      },
      {
        title: 'Что такое Golden Signals?',
        text: 'Golden Signals - latency, traffic, errors, saturation. Они дают быстрый обзор состояния сервиса: скорость запросов, ошибки, время ответа и близость к пределу ресурсов.'
      },
      {
        title: 'Чем RED отличается от USE?',
        text: 'RED применяется к request-driven сервисам: Rate, Errors, Duration. USE применяется к ресурсам: Utilization, Saturation, Errors. Для приложения лучше RED, для CPU/RAM/disk/network лучше USE.'
      },
      {
        title: 'Что такое SLO?',
        text: 'SLO - измеримая цель надежности, например 99.9% успешных запросов с latency ниже 500 ms за месяц. SLO помогает строить алерты вокруг пользовательского влияния и управлять error budget.'
      },
      {
        title: 'Каким должен быть хороший алерт?',
        text: 'Хороший алерт требует действия, отражает влияние на сервис, имеет понятное описание, severity, dashboard link и runbook. Он не должен срабатывать на каждое шумное отклонение, которое само проходит и никому не нужно.'
      },
      {
        title: 'Чем Zabbix отличается от Prometheus?',
        text: 'Zabbix чаще используется для классического мониторинга hosts, сетевого оборудования, SNMP и legacy-инфраструктуры. Prometheus сильнее в cloud-native, labels, Kubernetes и PromQL. В реальных компаниях оба инструмента могут существовать одновременно.'
      }
    ])
  ]
}
