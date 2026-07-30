import { callout, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-reliability',
  title: 'Надежность',
  summary: 'SLA/SLO/SLI, availability, HA, backups, RTO/RPO, capacity, graceful degradation и отказоустойчивость.',
  blocks: [
    paragraph(
      'Что такое надежность',
      'Надежность - способность системы продолжать выполнять важные функции при нагрузке, ошибках, отказах отдельных компонентов и релизах. DevOps отвечает не только за “запустилось”, а за предсказуемое восстановление, понятные риски и снижение влияния отказов на пользователей.'
    ),

    callout(
      'Фокус Junior+',
      'На собеседовании важно не изображать SRE-архитектора, а уверенно объяснять базу: что измерять, как не иметь single point of failure, зачем backup проверять restore-ом и чем RTO отличается от RPO.',
      'info'
    ),

    list('Оглавление надежности', [
      {
        title: 'Availability',
        text: 'Availability показывает, какую долю времени сервис доступен пользователю. Например 99.9% за месяц допускает около 43 минут недоступности. Важно понимать, что “сервер работает” не равно “сервис доступен”: если API отвечает 500, пользовательский сервис недоступен.'
      },
      {
        title: 'SLA, SLO, SLI',
        text: 'SLI - измеряемый показатель: successful requests, latency p95, uptime. SLO - внутренняя цель по этому показателю. SLA - внешнее обещание клиенту с последствиями. Обычно сначала строят SLI, потом SLO, и только зрелые сервисы обещают SLA.'
      },
      {
        title: 'Error budget',
        text: 'Error budget - допустимый объем ошибок в рамках SLO. Если бюджет расходуется слишком быстро, команда снижает риск: тормозит релизы, чинит надежность, улучшает тесты и мониторинг.'
      },
      {
        title: 'Single Point of Failure',
        text: 'SPOF - компонент, отказ которого ломает весь сервис. Примеры: один сервер приложения, один load balancer, одна база без реплики, один диск, один DNS provider. Задача надежности - выявлять SPOF и понимать стоимость их устранения.'
      },
      {
        title: 'High Availability',
        text: 'HA достигается несколькими экземплярами сервиса, балансировкой, health checks, репликацией данных, автоматическим restart, несколькими зонами доступности и регулярной проверкой failover. HA без мониторинга и теста failover часто оказывается иллюзией.'
      },
      {
        title: 'Backup и restore',
        text: 'Backup нужен не сам по себе, а как путь восстановления. Важно хранить копии отдельно, шифровать, ограничивать доступ, проверять restore и знать, какие данные не попали в backup: secrets, uploads, registry, WAL, metadata.'
      },
      {
        title: 'RTO и RPO',
        text: 'RTO - сколько времени допустимо восстанавливать сервис. RPO - сколько данных допустимо потерять. Например RTO 1 час и RPO 15 минут означает: сервис нужно поднять за час, а потери данных не должны быть больше 15 минут.'
      },
      {
        title: 'Capacity planning',
        text: 'Capacity planning - понимание запаса ресурсов: CPU, RAM, disk, network, connections, queue throughput, database IOPS. Нужно видеть тренд до того, как ресурс закончится.'
      },
      {
        title: 'Graceful degradation',
        text: 'Graceful degradation означает, что при проблеме часть функций отключается, но ядро сервиса продолжает работать. Например отключение рекомендаций, read-only mode, fallback cache, очередь вместо синхронного вызова.'
      },
      {
        title: 'Dependency resilience',
        text: 'Сервис должен учитывать сбои зависимостей: timeouts, retries с backoff, circuit breaker, connection pools, bulkheads, idempotency и ограничения rate. Бесконечные retry часто усиливают аварию.'
      },
      {
        title: 'Change safety',
        text: 'Релизы, миграции, feature flags, canary, smoke tests и rollback напрямую влияют на надежность. Большая часть инцидентов начинается не с железа, а с изменения.'
      }
    ]),

    dataTable(
      'Понятия надежности',
      [
        { key: 'term', label: 'Понятие' },
        { key: 'meaning', label: 'Смысл' },
        { key: 'example', label: 'Пример' }
      ],
      [
        {
          term: 'SLI',
          meaning: 'Измеряемый показатель надежности.',
          example: 'Доля успешных HTTP-запросов, p95 latency, uptime.'
        },
        {
          term: 'SLO',
          meaning: 'Цель по SLI за период.',
          example: '99.9% успешных запросов за 30 дней.'
        },
        {
          term: 'SLA',
          meaning: 'Внешнее обещание клиенту.',
          example: '99.5% доступности с компенсацией при нарушении.'
        },
        {
          term: 'RTO',
          meaning: 'Максимальное время восстановления.',
          example: 'База должна быть восстановлена за 1 час.'
        },
        {
          term: 'RPO',
          meaning: 'Максимально допустимая потеря данных.',
          example: 'Можно потерять не больше 15 минут транзакций.'
        },
        {
          term: 'MTTR',
          meaning: 'Среднее время восстановления после инцидента.',
          example: 'От алерта до восстановления сервиса прошло 18 минут.'
        }
      ]
    ),

    dataTable(
      'Проверки надежности по слоям',
      [
        { key: 'layer', label: 'Слой' },
        { key: 'risk', label: 'Типовой риск' },
        { key: 'reliability', label: 'Что улучшает надежность' }
      ],
      [
        {
          layer: 'Load balancer',
          risk: 'Один входной узел или неверный health check.',
          reliability: 'Два экземпляра/LB provider, health checks, rollback config, TLS renewal alerts.'
        },
        {
          layer: 'Application',
          risk: 'Один instance, нет readiness, нет graceful shutdown.',
          reliability: 'Несколько replicas, readiness/liveness, rolling update, autoscaling, graceful shutdown.'
        },
        {
          layer: 'Database',
          risk: 'Нет backup, нет replica, диск переполнен.',
          reliability: 'Backup+restore drill, replication, monitoring, capacity, controlled migrations.'
        },
        {
          layer: 'Queue',
          risk: 'Растущий lag, нет DLQ, consumer падает.',
          reliability: 'DLQ, retries with backoff, consumer autoscaling, idempotent handlers.'
        },
        {
          layer: 'Secrets',
          risk: 'Истекший token или потерянный key ломает deploy.',
          reliability: 'Rotation calendar, secret manager, alerting, documented renewal.'
        },
        {
          layer: 'CI/CD',
          risk: 'Нельзя быстро откатиться или воспроизвести релиз.',
          reliability: 'Immutable artifacts, release notes, rollback job, protected deploy, smoke tests.'
        }
      ]
    ),

    table('Команды и проверки надежности', [
      {
        command: 'curl -fsS https://app.example.com/health',
        meaning: 'Проверяет технический health endpoint.',
        example: 'Smoke-check после deploy или failover.',
        note: 'Health',
        result: '{"status":"ok","version":"1.4.2"}'
      },
      {
        command: 'kubectl rollout status deployment/api -n prod',
        meaning: 'Проверяет, завершился ли rollout.',
        example: 'Контроль выкладки новой версии.',
        note: 'Rollout',
        result: 'deployment "api" successfully rolled out'
      },
      {
        command: 'pg_isready -h db.internal -p 5432',
        meaning: 'Проверяет доступность PostgreSQL.',
        example: 'Быстрый health-check базы.',
        note: 'DB ready',
        result: 'db.internal:5432 - accepting connections'
      },
      {
        command: 'df -h /var/lib/postgresql',
        meaning: 'Проверяет запас места под данные.',
        example: 'Capacity check для базы.',
        note: 'Capacity',
        result: '/dev/sdb1  500G  320G  180G  65% /var/lib/postgresql'
      },
      {
        command: 'restic snapshots',
        meaning: 'Показывает доступные backup snapshots.',
        example: 'Проверка наличия свежих backups.',
        note: 'Backups',
        result: '2026-07-26 02:00 prod-db /var/lib/postgresql'
      }
    ]),

    practiceGuide('Практика надежности', [
      {
        title: 'Оценить надежность сервиса',
        goal: 'Понять слабые места до инцидента.',
        steps: [
          {
            title: 'Карта сервиса',
            text: 'Описать путь запроса: DNS, load balancer, Nginx/Ingress, application, database, cache, queue, external APIs.'
          },
          {
            title: 'SPOF',
            text: 'Отметить компоненты, где отказ одного экземпляра ломает весь сервис: single VM, one database, one Redis, one network route, one secret.'
          },
          {
            title: 'Восстановление',
            text: 'Для каждого критичного компонента записать: как обнаружить отказ, как восстановить, сколько это займет, какие данные можно потерять.'
          },
          {
            title: 'Приоритет',
            text: 'Сначала закрывать риски с высоким impact и простой коррекцией: backup restore test, disk alerts, two replicas, readiness, rollback job.'
          }
        ],
        check: 'Итог: есть список рисков, первые улучшения и понятные RTO/RPO для ключевых данных.'
      },
      {
        title: 'Проверить backup через restore',
        goal: 'Доказать, что backup реально восстанавливается.',
        steps: [
          {
            title: 'Inventory',
            text: 'Составить список данных: база, uploads, registry, config, secrets, Terraform state, GitLab artifacts. Уточнить, что именно входит в backup.'
          },
          {
            title: 'Test restore',
            text: 'В отдельном окружении восстановить backup и выполнить базовые проверки приложения. Не использовать production как место теста.'
          },
          {
            title: 'RTO/RPO',
            text: 'Измерить время восстановления и свежесть данных. Сравнить с целевыми RTO/RPO.'
          },
          {
            title: 'Документация',
            text: 'Зафиксировать команды, доступы, расположение backup, частые ошибки и ответственных.'
          }
        ],
        check: 'Итог: restore проверен практически, а не только “backup job зеленый”.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Чем SLA отличается от SLO?',
        text: 'SLO - внутренняя цель надежности, SLA - внешнее обязательство перед клиентом. Нарушение SLA может иметь юридические или финансовые последствия, а SLO помогает команде управлять качеством сервиса.'
      },
      {
        title: 'Что такое RTO и RPO?',
        text: 'RTO отвечает на вопрос “за сколько восстановить сервис”, RPO - “сколько данных можно потерять”. Backup-раз в сутки может дать RPO до 24 часов, даже если восстановление занимает 30 минут.'
      },
      {
        title: 'Почему backup без restore-проверки не считается надежным?',
        text: 'Backup может быть неполным, поврежденным, слишком старым или без нужных ключей/secrets. Только тестовое восстановление доказывает, что данные можно вернуть.'
      },
      {
        title: 'Что такое graceful degradation?',
        text: 'Это сохранение ключевой функции при отказе части системы. Например API продолжает принимать заказы, но временно отключает рекомендации или переводит часть операций в очередь.'
      },
      {
        title: 'Почему retry может навредить?',
        text: 'Если зависимость уже перегружена, агрессивные retry увеличивают нагрузку и продлевают инцидент. Нужны timeout, backoff, jitter, лимиты попыток и circuit breaker.'
      }
    ])
  ]
}
