import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-runbooks',
  title: 'Runbooks',
  summary: 'Шаблоны инструкций для аварий и рутинных операций: что проверить, как исправить, когда эскалировать.',
  blocks: [
    paragraph(
      'Что такое runbook',
      'Runbook - это короткая рабочая инструкция для повторяемой ситуации: алерт сработал, диск заполняется, pod падает, сертификат истекает, очередь растет, релиз нужно откатить. Хороший runbook помогает не вспоминать все с нуля во время стресса.'
    ),

    callout(
      'Как писать runbook',
      'Runbook должен быть конкретным: симптом, где смотреть, команды проверки, безопасные действия, критерий восстановления, когда эскалировать. Если инструкция не проверялась на практике, она остается черновиком.',
      'success'
    ),

    list('Оглавление Runbooks', [
      {
        title: 'Trigger',
        text: 'Trigger объясняет, почему runbook открыт: alert name, dashboard, log pattern, support ticket или ручное наблюдение. Например High5xxRate, DiskWillFillIn24h, PodCrashLooping.'
      },
      {
        title: 'Impact',
        text: 'Impact описывает, на что влияет проблема: весь сервис, один endpoint, background jobs, staging, один клиент, внутренняя система. Это помогает выбрать срочность и канал коммуникации.'
      },
      {
        title: 'Checks',
        text: 'Checks - минимальный набор проверок, которые подтверждают проблему и локализуют слой. Команды должны быть безопасными для production.'
      },
      {
        title: 'Mitigation',
        text: 'Mitigation - проверенные действия для снижения ущерба. В runbook не должно быть опасных команд без условия, backup и понимания последствий.'
      },
      {
        title: 'Escalation',
        text: 'Escalation отвечает, кого звать и когда: backend owner, DBA, security, network, cloud support, incident commander. Это особенно важно ночью и для junior-инженера.'
      },
      {
        title: 'Verification',
        text: 'Verification показывает, что проблема действительно ушла: health 200, error rate normal, queue lag decreases, disk usage below threshold, certificate valid, pipeline green.'
      },
      {
        title: 'Aftercare',
        text: 'Aftercare - запись результата: причина, временная мера, ticket на permanent fix, обновление runbook и postmortem при production impact.'
      }
    ]),

    code(
      'Шаблон runbook',
      `# Runbook: <симптом или alert>

Trigger:
Impact:
Owner:
Dashboard:
Logs:

1. Confirm
2. Scope
3. Check recent changes
4. Mitigate
5. Verify
6. Escalate if
7. Follow-up`
    ),

    dataTable(
      'Типовые runbooks',
      [
        { key: 'runbook', label: 'Runbook' },
        { key: 'trigger', label: 'Когда открывать' },
        { key: 'success', label: 'Критерий восстановления' }
      ],
      [
        {
          runbook: 'Сайт не открывается',
          trigger: 'External check failed, жалобы пользователей, 5xx на входе.',
          success: 'Health endpoint 200, error rate вернулся к норме, внешний synthetic check зеленый.'
        },
        {
          runbook: '502/504 на API',
          trigger: 'High 502/504, Nginx/Ingress upstream errors.',
          success: 'Proxy возвращает 2xx/ожидаемые 4xx, upstream errors исчезли.'
        },
        {
          runbook: 'Pod CrashLoopBackOff',
          trigger: 'Kubernetes alert, pod restarts растут.',
          success: 'Pod Ready, restart count не растет, logs без startup errors.'
        },
        {
          runbook: 'Диск заполнен',
          trigger: 'Disk usage > threshold, No space left on device.',
          success: 'Свободное место выше порога, причина роста известна, retention/cleanup настроены.'
        },
        {
          runbook: 'Очередь растет',
          trigger: 'Queue depth или consumer lag растет.',
          success: 'Consumers работают, lag снижается, DLQ контролируется.'
        },
        {
          runbook: 'Сертификат истекает',
          trigger: 'TLS expiry alert или ошибка certificate.',
          success: 'Новый certificate применен, chain валиден, expiry alert закрыт.'
        },
        {
          runbook: 'Deploy failed',
          trigger: 'Pipeline/deploy job failed, rollout stuck.',
          success: 'Deployment stable или rollback выполнен, причина failed job понятна.'
        }
      ]
    ),

    table('Команды для runbooks', [
      {
        command: 'curl -I https://app.example.com/health',
        meaning: 'Проверяет внешний health endpoint.',
        example: 'Runbook “сайт не открывается”.',
        note: 'Health',
        result: 'HTTP/2 200\ncontent-type: application/json'
      },
      {
        command: 'openssl s_client -connect app.example.com:443 -servername app.example.com',
        meaning: 'Проверяет TLS certificate и chain.',
        example: 'Runbook “сертификат истекает” или TLS ошибка.',
        note: 'TLS',
        result: 'Verify return code: 0 (ok)\nnotAfter=Aug 25 12:00:00 2026 GMT'
      },
      {
        command: 'kubectl describe pod api-123 -n prod',
        meaning: 'Показывает events, probes, image, env и состояние Pod.',
        example: 'Runbook CrashLoopBackOff или Pending.',
        note: 'Pod describe',
        result: 'Last State: Terminated\nReason: Error\nExit Code: 1'
      },
      {
        command: 'kubectl logs pod/api-123 -n prod --previous',
        meaning: 'Показывает логи предыдущего упавшего контейнера.',
        example: 'Быстрые рестарты контейнера.',
        note: 'Previous logs',
        result: 'panic: missing required env DATABASE_URL'
      },
      {
        command: 'du -xh /var/log | sort -h | tail',
        meaning: 'Ищет самые большие директории логов в пределах filesystem.',
        example: 'Runbook “диск заполнен”.',
        note: 'Disk usage',
        result: '1.8G /var/log/nginx\n12G /var/log/app'
      },
      {
        command: 'kubectl rollout undo deployment/api -n prod',
        meaning: 'Откатывает Deployment на предыдущую revision.',
        example: 'Runbook deploy failed или bad release.',
        note: 'Rollback',
        result: 'deployment.apps/api rolled back'
      }
    ]),

    practiceGuide('Практика Runbooks', [
      {
        title: 'Написать runbook для 502/504',
        goal: 'Инструкция помогает найти слой между proxy и upstream.',
        steps: [
          {
            title: 'Trigger',
            text: 'Указать alert: высокий процент 502/504 на Nginx/Ingress или synthetic check failed.'
          },
          {
            title: 'Confirm',
            text: 'Проверить внешний запрос, access log, error log, upstream_status и request_id.',
            commands: ['curl -I https://app.example.com/health', 'tail -n 100 /var/log/nginx/error.log']
          },
          {
            title: 'Backend',
            text: 'Проверить, что backend слушает порт, Pod Ready, Service endpoints существуют, приложение не падает.'
          },
          {
            title: 'Mitigation',
            text: 'Если проблема началась после релиза, выполнить rollback. Если backend перегружен, scale out или отключить проблемную функцию.'
          },
          {
            title: 'Verify',
            text: 'Убедиться, что 502/504 ушли, health 200, error rate нормальный, логи без новых upstream errors.'
          }
        ],
        check: 'Итог: runbook содержит команды, критерий восстановления и условия эскалации.'
      },
      {
        title: 'Написать runbook для заполнения диска',
        goal: 'Безопасно освободить место и найти причину роста.',
        steps: [
          {
            title: 'Confirm',
            text: 'Проверить df -h и df -ih, чтобы отличить нехватку места от нехватки inodes.',
            commands: ['df -h', 'df -ih']
          },
          {
            title: 'Find',
            text: 'Найти крупные директории через du. Не удалять файлы базы, WAL, registry storage или Docker volumes без понимания владельца.'
          },
          {
            title: 'Safe cleanup',
            text: 'Рассмотреть logrotate, удаление старых архивов, docker image prune по правилам, очистку временных файлов и остановку источника роста.'
          },
          {
            title: 'Prevent',
            text: 'Добавить retention, alert заранее, quota или cleanup job.'
          }
        ],
        check: 'Итог: место освобождено безопасно, источник роста понятен, повторение предотвращено.'
      },
      {
        title: 'Привязать runbook к alert',
        goal: 'Алерт ведет к правильной инструкции.',
        steps: [
          {
            title: 'Annotation',
            text: 'В alert rule добавить ссылку на runbook, dashboard, logs и описание impact.'
          },
          {
            title: 'Проверка маршрута',
            text: 'Сгенерировать тестовый alert и проверить, что уведомление содержит runbook_url.'
          },
          {
            title: 'Обновление',
            text: 'После каждого реального инцидента обновить runbook: убрать лишнее, добавить недостающую проверку, уточнить критерии.'
          }
        ],
        check: 'Итог: по alert можно открыть инструкцию и действовать без поиска по чатам.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Чем runbook отличается от документации?',
        text: 'Документация объясняет систему шире, runbook ведет по конкретной ситуации. Он должен быть коротким, проверенным и ориентированным на действие во время инцидента или регулярной операции.'
      },
      {
        title: 'Что обязательно должно быть в runbook?',
        text: 'Trigger, impact, проверки, команды, безопасные действия, критерий восстановления, эскалация, ссылки на dashboards/logs и follow-up. Без критерия восстановления непонятно, когда остановиться.'
      },
      {
        title: 'Почему runbook нужно обновлять после инцидента?',
        text: 'Во время реальной аварии видно, какие шаги были бесполезны, чего не хватило и где были неверные предположения. Обновление превращает опыт в улучшение процесса.'
      }
    ])
  ]
}
