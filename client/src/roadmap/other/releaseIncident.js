import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-release-incident',
  title: 'Release, Rollback и Incident Response',
  summary: 'Релизный процесс, стратегии выкладки, rollback, миграции, feature flags, инциденты и postmortem.',
  blocks: [
    paragraph(
      'Почему это отдельная тема',
      'CI/CD отвечает за автоматизацию доставки, но production-реальность шире: нужно понимать, как выпускать версию, как откатывать, как действовать при инциденте, как общаться с командой и как не повторять ту же ошибку. Поэтому release, rollback и incident response лучше держать отдельным разделом.'
    ),

    callout(
      'Главная мысль',
      'Rollback должен быть продуман до релиза. Если откат начинается с вопроса “а как это откатывается?”, релизный процесс еще сырой.',
      'warning'
    ),

    list('Оглавление релизов', [
      {
        title: 'Release artifact',
        text: 'Релиз должен ссылаться на конкретный артефакт: Docker image tag/digest, package version, build number или commit SHA. Production не должен собирать код заново “на сервере”, потому что это ломает воспроизводимость.'
      },
      {
        title: 'Release notes',
        text: 'Release notes фиксируют, что изменилось: features, fixes, migrations, config changes, risks, rollback notes и ссылки на tickets/MR. Это помогает support, QA, DevOps и incident response.'
      },
      {
        title: 'Smoke tests',
        text: 'Smoke tests - короткие проверки после выкладки: health, login, главный API, чтение/запись тестовой сущности, критичные integrations. Они не заменяют тесты, а подтверждают, что production-версия жива.'
      },
      {
        title: 'Rolling update',
        text: 'Rolling update постепенно заменяет старые экземпляры новыми. Подходит для большинства stateless-сервисов. Нужны readiness probes, graceful shutdown и совместимость старой/новой версии.'
      },
      {
        title: 'Blue/Green',
        text: 'Blue/Green держит две полноценные версии окружения. Новая версия проверяется отдельно, затем трафик переключается. Откат быстрый, но нужны дополнительные ресурсы и аккуратная работа с базой.'
      },
      {
        title: 'Canary',
        text: 'Canary отправляет небольшой процент трафика на новую версию. Если error rate, latency и бизнес-метрики нормальные, долю увеличивают. Нужны метрики, маршрутизация и критерии остановки.'
      },
      {
        title: 'Feature flags',
        text: 'Feature flags отделяют деплой кода от включения функции. Это снижает риск: код можно выложить заранее, включить только части пользователей и быстро выключить без полного rollback.'
      },
      {
        title: 'Database migrations',
        text: 'Миграции часто сложнее rollback приложения. Безопасный подход: backward compatible изменения, expand/contract, отдельные шаги для schema и code, backup перед опасной миграцией, проверка времени выполнения.'
      },
      {
        title: 'Rollback',
        text: 'Rollback возвращает систему к предыдущей рабочей версии или состоянию. Он может быть application rollback, config rollback, traffic rollback, database rollback или feature flag disable. Важно знать, какие данные изменились после релиза.'
      }
    ]),

    dataTable(
      'Стратегии релиза',
      [
        { key: 'strategy', label: 'Стратегия' },
        { key: 'bestFor', label: 'Когда подходит' },
        { key: 'risk', label: 'Главный риск' }
      ],
      [
        {
          strategy: 'Rolling update',
          bestFor: 'Stateless-сервисы, Kubernetes Deployment, частые релизы.',
          risk: 'Одновременно работают две версии, нужна совместимость API/DB.'
        },
        {
          strategy: 'Blue/Green',
          bestFor: 'Быстрый rollback трафика и проверка новой версии отдельно.',
          risk: 'Дороже по ресурсам, сложнее состояние и база.'
        },
        {
          strategy: 'Canary',
          bestFor: 'Снижение риска массовой ошибки на большом трафике.',
          risk: 'Нужны качественные метрики и правила остановки.'
        },
        {
          strategy: 'Manual release',
          bestFor: 'Небольшие команды, критичные production действия, early stage.',
          risk: 'Человеческие ошибки и слабая повторяемость без checklist.'
        },
        {
          strategy: 'GitOps sync',
          bestFor: 'Kubernetes, декларативный state, audit через Git.',
          risk: 'Нужно понимать drift, sync waves, health и rollback через Git.'
        }
      ]
    ),

    list('Incident Response', [
      {
        title: 'Detect',
        text: 'Инцидент обнаруживается алертом, пользователем, support, dashboard или pipeline. Важно быстро подтвердить: это реальная проблема или false positive.'
      },
      {
        title: 'Triage',
        text: 'Triage отвечает на вопросы: что сломалось, какой impact, когда началось, есть ли workaround, кто нужен для решения. Назначается incident commander или ответственный координатор.'
      },
      {
        title: 'Mitigate',
        text: 'Сначала снижать влияние: rollback, disable feature flag, scale, switch traffic, clear disk, restart stuck component, isolate bad node. Глубокое расследование может продолжаться после стабилизации.'
      },
      {
        title: 'Communicate',
        text: 'Во время инцидента нужны короткие обновления: статус, impact, действия, ETA, следующий update. Молчание часто хуже неполной, но честной информации.'
      },
      {
        title: 'Resolve',
        text: 'Инцидент считается закрытым, когда пользовательский симптом восстановлен, мониторинг зеленый, workaround понятен или временная мера признана допустимой.'
      },
      {
        title: 'Postmortem',
        text: 'Postmortem фиксирует timeline, impact, root cause, contributing factors, что сработало, что не сработало, action items и владельцев. Цель - улучшить систему, а не найти виноватого.'
      }
    ]),

    table('Команды release/rollback', [
      {
        command: 'kubectl rollout status deployment/api -n prod',
        meaning: 'Проверяет статус rolling update.',
        example: 'После deploy в Kubernetes.',
        note: 'Rollout status',
        result: 'deployment "api" successfully rolled out'
      },
      {
        command: 'kubectl rollout undo deployment/api -n prod',
        meaning: 'Откатывает Deployment на предыдущую revision.',
        example: 'Быстрый application rollback после плохого релиза.',
        note: 'Kubernetes rollback',
        result: 'deployment.apps/api rolled back'
      },
      {
        command: 'kubectl rollout history deployment/api -n prod',
        meaning: 'Показывает историю revisions.',
        example: 'Выбор версии для rollback.',
        note: 'Revision history',
        result: 'REVISION  CHANGE-CAUSE\n12        release 1.4.1\n13        release 1.4.2'
      },
      {
        command: 'helm rollback api 12 -n prod',
        meaning: 'Откатывает Helm release на revision.',
        example: 'Rollback chart values или manifests.',
        note: 'Helm rollback',
        result: 'Rollback was a success! Happy Helming!'
      },
      {
        command: 'argocd app rollback api 12',
        meaning: 'Откатывает Argo CD Application к предыдущей revision.',
        example: 'GitOps rollback через Argo CD.',
        note: 'Argo CD rollback',
        result: 'Application api rollback initiated'
      },
      {
        command: 'git revert <bad-commit>',
        meaning: 'Создает обратный commit без переписывания истории.',
        example: 'Безопасный откат изменения в main.',
        note: 'Git rollback',
        result: '[main 4f91abc] Revert "release broken config"'
      }
    ]),

    code(
      'Шаблон release checklist',
      `Version:
Artifact:
Commit:
Environment:
Migration:
Config/secret changes:
Risk:
Smoke checks:
Rollback plan:
Owner:
Monitoring dashboard:
Runbook:`
    ),

    code(
      'Шаблон incident update',
      `Status: investigating | mitigating | monitoring | resolved
Impact:
Started at:
Current finding:
Action in progress:
Next update:
Owner:`
    ),

    practiceGuide('Практика release и incident response', [
      {
        title: 'Подготовить безопасный релиз',
        goal: 'Релиз можно проверить, отследить и откатить.',
        steps: [
          {
            title: 'Artifact',
            text: 'Зафиксировать image tag/digest или build version. Не использовать плавающий latest для production.'
          },
          {
            title: 'Checklist',
            text: 'Заполнить release checklist: миграции, конфиги, секреты, риски, smoke checks, rollback plan, dashboard.'
          },
          {
            title: 'Deploy',
            text: 'Запустить release через CI/CD, Helm, Argo CD или Kubernetes. Во время rollout смотреть status и events.',
            commands: ['kubectl rollout status deployment/api -n prod']
          },
          {
            title: 'Smoke',
            text: 'Проверить health, главный API, критичный пользовательский путь и error rate.'
          },
          {
            title: 'Monitoring window',
            text: 'После релиза наблюдать latency, 5xx, restarts, logs и бизнес-метрики в течение согласованного окна.'
          }
        ],
        check: 'Итог: релиз связан с артефактом, проверен smoke-тестами и имеет понятный rollback.'
      },
      {
        title: 'Отработать rollback',
        goal: 'Откат выполняется быстро и без импровизации.',
        steps: [
          {
            title: 'Тип отката',
            text: 'Определить, что откатывается: приложение, конфиг, трафик, Helm release, GitOps commit, миграция или feature flag.'
          },
          {
            title: 'Команда отката',
            text: 'Выполнить заранее известную команду или CI job rollback. Для Kubernetes это может быть rollout undo, для Helm - helm rollback, для GitOps - revert commit.'
          },
          {
            title: 'Проверка',
            text: 'После отката проверить rollout status, health endpoint, error rate, latency и ключевые логи.',
            commands: ['kubectl rollout status deployment/api -n prod', 'curl -fsS https://app.example.com/health']
          },
          {
            title: 'Данные',
            text: 'Если релиз менял схему или данные, отдельно проверить совместимость базы и необходимость forward-fix вместо rollback.'
          }
        ],
        check: 'Итог: пользовательский симптом исчез, версия и причина отката зафиксированы.'
      },
      {
        title: 'Провести incident response',
        goal: 'Стабилизировать сервис и оставить полезный follow-up.',
        steps: [
          {
            title: 'Координация',
            text: 'Назначить владельца инцидента, описать impact и собрать нужных людей: разработчик, DevOps, DBA, network/security при необходимости.'
          },
          {
            title: 'Mitigation',
            text: 'Выбрать самое быстрое безопасное снижение ущерба: rollback, disable flag, scale, переключение traffic, очистка диска, stop bad job.'
          },
          {
            title: 'Коммуникация',
            text: 'Давать короткие обновления по статусу: что известно, что делается, когда следующий update.'
          },
          {
            title: 'Postmortem',
            text: 'После восстановления заполнить timeline, root cause, contributing factors и action items с владельцами.'
          }
        ],
        check: 'Итог: сервис восстановлен, команда понимает причину, follow-up не потерялся.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Чем rollback отличается от roll forward?',
        text: 'Rollback возвращает предыдущую рабочую версию. Roll forward выкатывает новый fix поверх текущей версии. Roll forward выбирают, когда откат невозможен или опасен, например из-за необратимой миграции данных.'
      },
      {
        title: 'Почему миграции базы усложняют rollback?',
        text: 'Схема и данные могли измениться так, что старая версия приложения уже несовместима. Поэтому безопасные миграции делают поэтапно: сначала расширение схемы, потом код, потом удаление старого.'
      },
      {
        title: 'Что должно быть в postmortem?',
        text: 'Impact, timeline, root cause, contributing factors, detection, response, what went well, what went poorly, action items, owners и сроки. Формат должен быть без поиска виноватых.'
      },
      {
        title: 'Когда нужен canary?',
        text: 'Canary полезен, когда риск релиза высокий или трафик большой. Новую версию сначала получают немногие пользователи, а решение продолжать принимается по метрикам ошибок, latency и бизнес-показателям.'
      },
      {
        title: 'Что делать первым при production-инциденте?',
        text: 'Подтвердить impact, назначить владельца координации и начать mitigation. Глубокое расследование важно, но пользовательское влияние нужно снижать как можно раньше.'
      }
    ])
  ]
}
