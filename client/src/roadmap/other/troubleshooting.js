import { callout, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-troubleshooting',
  title: 'Troubleshooting',
  summary: 'Метод диагностики: симптом, слой, последние изменения, метрики, логи, проверки и фиксация вывода.',
  blocks: [
    paragraph(
      'Как думать при поломке',
      'Troubleshooting - это не набор случайных команд, а последовательное сужение области проблемы. Сначала фиксируется симптом и влияние на пользователей, затем проверяется слой входа, приложение, зависимости, инфраструктура и последние изменения. Хороший DevOps не просто чинит, а оставляет понятный вывод: что сломалось, почему, чем подтверждено и как предотвратить повтор.'
    ),

    callout(
      'Главный принцип',
      'Каждая проверка должна отвечать на вопрос. Команда без гипотезы часто создает шум. Хороший путь: симптом -> гипотеза -> проверка -> вывод -> следующая гипотеза или исправление.',
      'success'
    ),

    list('Оглавление диагностики', [
      {
        title: 'Симптом',
        text: 'Симптом описывает, что видит пользователь или система: 502, высокий latency, pod restarts, диск заполнен, pipeline failed, база недоступна. Формулировка должна быть конкретной: где, когда началось, кого затронуло, насколько часто повторяется.'
      },
      {
        title: 'Impact',
        text: 'Impact показывает серьезность: весь production, часть пользователей, один endpoint, staging, background jobs. От impact зависит срочность, необходимость rollback, коммуникация и эскалация.'
      },
      {
        title: 'Timeline',
        text: 'Timeline связывает симптомы с событиями: deploy, config change, certificate renewal, traffic spike, migration, restart, cloud incident. Последнее изменение не всегда причина, но это первая точка проверки.'
      },
      {
        title: 'Layered approach',
        text: 'Проблему удобно раскладывать по слоям: client/DNS/TLS/LB/Nginx/app/dependencies/database/cache/queue/host/Kubernetes/cloud. Если внешний запрос падает 502, сначала проверяется входной proxy и upstream, а не сразу база.'
      },
      {
        title: 'Metrics first',
        text: 'Метрики быстро показывают масштаб и направление: error rate, latency, traffic, CPU, memory, disk, queue depth, restarts, saturation. Они отвечают на вопрос: проблема растет, закончилась или стабильна.'
      },
      {
        title: 'Logs for cause',
        text: 'Логи помогают найти конкретную причину: exception, timeout, permission denied, connection refused, migration error, failed auth. По возможности искать по request id или точному окну времени.'
      },
      {
        title: 'Reproduce',
        text: 'Повторение проблемы контролируемым запросом помогает доказать причину. Например curl с Host header, тест DNS, запрос к health endpoint, запуск job локально или kubectl exec внутрь pod.'
      },
      {
        title: 'Mitigation',
        text: 'Mitigation - быстрое снижение ущерба: rollback, отключение feature flag, увеличение replicas, переключение traffic, очистка диска, restart stuck service. Это не всегда финальное исправление.'
      },
      {
        title: 'Root cause',
        text: 'Root cause описывает техническую причину и системный фактор. Например не просто “упал nginx”, а “reload применил конфиг с неверным upstream, потому что не было обязательного nginx -t в pipeline”.'
      }
    ]),

    dataTable(
      'Симптомы и первые проверки',
      [
        { key: 'symptom', label: 'Симптом' },
        { key: 'firstChecks', label: 'Сначала проверить' },
        { key: 'likelyLayers', label: 'Вероятные слои' }
      ],
      [
        {
          symptom: 'Сайт не открывается',
          firstChecks: 'DNS, TLS, load balancer, Nginx/Ingress, health endpoint, external uptime check.',
          likelyLayers: 'Network, Nginx, Kubernetes Service, backend app.'
        },
        {
          symptom: '502 / 504',
          firstChecks: 'Proxy error log, upstream status, backend port, readiness, app logs, timeouts.',
          likelyLayers: 'Nginx/Ingress, backend, Service endpoints, dependencies.'
        },
        {
          symptom: '500 после релиза',
          firstChecks: 'Deploy timeline, app logs, migrations, env variables, dependencies, rollback option.',
          likelyLayers: 'Application, database, config, release.'
        },
        {
          symptom: 'Pod CrashLoopBackOff',
          firstChecks: 'kubectl describe, logs --previous, exit code, env, config, image, probes.',
          likelyLayers: 'Kubernetes, container image, application startup.'
        },
        {
          symptom: 'Диск заполнен',
          firstChecks: 'df -h, du, logs, Docker images/volumes, database WAL, backups, inode usage.',
          likelyLayers: 'Linux host, storage, logs, database.'
        },
        {
          symptom: 'Pipeline failed',
          firstChecks: 'Failed job log, changed files, runner status, variables, registry auth, artifact/cache.',
          likelyLayers: 'GitLab/Jenkins, runner, Docker, tests, credentials.'
        },
        {
          symptom: 'Очередь растет',
          firstChecks: 'Consumer count, consumer logs, queue depth, processing latency, DLQ, downstream errors.',
          likelyLayers: 'Queue, workers, database, external API.'
        }
      ]
    ),

    table('Команды первого круга', [
      {
        command: 'curl -v https://app.example.com/health',
        meaning: 'Проверяет внешний HTTP/TLS путь и status endpoint.',
        example: 'Первичная проверка доступности сервиса.',
        note: 'External check',
        result: '< HTTP/2 200\n{"status":"ok"}'
      },
      {
        command: 'dig app.example.com +short',
        meaning: 'Показывает, куда указывает DNS.',
        example: 'Проверка, что домен ведет на нужный load balancer.',
        note: 'DNS',
        result: '203.0.113.20'
      },
      {
        command: 'journalctl -u nginx --since "15 min ago"',
        meaning: 'Показывает свежие события systemd-сервиса.',
        example: 'Проверка reload, start failure и ошибок сервиса.',
        note: 'Systemd',
        result: 'nginx[1270]: reload complete'
      },
      {
        command: 'kubectl get pods -A | grep -v Running',
        meaning: 'Показывает Pod-ы не в Running.',
        example: 'Быстрый обзор проблем в Kubernetes.',
        note: 'Kubernetes',
        result: 'prod api-7f8c CrashLoopBackOff 5 8m'
      },
      {
        command: 'df -h && df -ih',
        meaning: 'Проверяет место и inodes на файловых системах.',
        example: 'Диагностика No space left on device.',
        note: 'Disk',
        result: '/dev/sda1  92% used\n/dev/sda1  18% inodes used'
      },
      {
        command: 'git log --oneline -n 5',
        meaning: 'Показывает последние изменения.',
        example: 'Связать инцидент с release/config change.',
        note: 'Recent changes',
        result: 'a81c20f release 1.4.2\n9c12db1 update nginx upstream'
      }
    ]),

    practiceGuide('Практика Troubleshooting', [
      {
        title: 'Разобрать недоступность сервиса',
        goal: 'Найти слой, на котором ломается запрос.',
        steps: [
          {
            title: 'Сформулировать симптом',
            text: 'Зафиксировать точный URL, статус/ошибку, время начала, окружение и количество затронутых пользователей.'
          },
          {
            title: 'Проверить внешний путь',
            text: 'Выполнить DNS lookup, curl -v, TLS check и проверку load balancer/Nginx access logs.',
            commands: ['dig app.example.com +short', 'curl -v https://app.example.com/health']
          },
          {
            title: 'Проверить backend',
            text: 'Если proxy отвечает 502/504, проверить upstream, порт backend-а, readiness/endpoints и логи приложения.'
          },
          {
            title: 'Сверить timeline',
            text: 'Проверить последние deploy, config changes, certificate changes, scaling events и изменения инфраструктуры.'
          },
          {
            title: 'Снизить ущерб',
            text: 'Если причина связана с релизом или конфигом, выполнить rollback или вернуть предыдущую рабочую настройку.'
          }
        ],
        check: 'Итог: есть доказанный слой сбоя, применено исправление или rollback, сервис снова отвечает.'
      },
      {
        title: 'Разобрать деградацию latency',
        goal: 'Понять, где появляется задержка.',
        steps: [
          {
            title: 'Метрики входа',
            text: 'Проверить p95/p99 latency, request rate, 5xx, saturation и сравнить с предыдущим периодом.'
          },
          {
            title: 'Логи и traces',
            text: 'По request id или trace id найти медленные запросы и участок, где больше всего времени: app, database, cache, external API, queue.'
          },
          {
            title: 'Зависимости',
            text: 'Проверить connection pool, slow queries, Redis latency, очередь, DNS и upstream response time.'
          },
          {
            title: 'Изоляция',
            text: 'Сравнить latency по endpoint, region, pod, version и dependency. Это помогает отличить общий resource pressure от одной проблемной функции.'
          },
          {
            title: 'Фиксация',
            text: 'После исправления приложить график до/после и кратко записать root cause.'
          }
        ],
        check: 'Итог: известно, какой компонент добавлял задержку, и есть измеримое улучшение.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'С чего начинать troubleshooting?',
        text: 'С фиксации симптома, impact и времени начала. Потом проверяется внешний путь и последние изменения. Без этого легко уйти в случайные команды и потратить время не на тот слой.'
      },
      {
        title: 'Почему важно смотреть последние изменения?',
        text: 'Большая часть production-проблем связана с deploy, config change, миграцией, изменением секрета, сертификата или инфраструктуры. Последнее изменение не гарантирует причину, но дает сильную стартовую гипотезу.'
      },
      {
        title: 'Что такое mitigation?',
        text: 'Mitigation - действие, которое быстро снижает ущерб: rollback, отключение функции, scale out, переключение трафика, очистка диска. Оно может быть временным и не обязано сразу устранять root cause.'
      },
      {
        title: 'Чем root cause отличается от симптома?',
        text: 'Симптом - то, что видно: 502, timeouts, падение Pod-а. Root cause - причина: неверный upstream, истекший сертификат, несовместимая миграция, недостаток памяти или ошибка конфигурации.'
      }
    ])
  ]
}
