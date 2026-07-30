import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'cicd-gitlab',
  title: 'GitLab',
  summary: 'Репозитории, Merge Request, Runner, Registry, Variables, protected branches, релизы и администрирование.',
  blocks: [
    paragraph(
      'GitLab как DevOps-платформа',
      'GitLab - это не только Git-репозиторий и не только CI. В одной платформе обычно живут code review, merge requests, CI/CD, runners, registry, variables, environments, releases, permissions, audit и интеграции с Kubernetes или Argo CD. Поэтому GitLab стоит изучать как отдельный рабочий инструмент.'
    ),

    callout(
      'Что не дублировать',
      'Подробная логика stages, jobs, rules, artifacts и cache остается в разделе CI/CD. Здесь фокус на том, как устроен сам GitLab и какие части платформы нужны DevOps-инженеру.',
      'info'
    ),

    list('Оглавление GitLab', [
      {
        title: 'Groups и projects',
        text: 'Group объединяет проекты, участников, настройки доступа, runners, shared variables и политики. Project содержит репозиторий, issues, merge requests, CI/CD, registry и releases. В больших компаниях структура groups отражает команды, продукты или окружения.'
      },
      {
        title: 'Merge Request',
        text: 'Merge Request - рабочее место для code review. В нем видны diff, comments, approvals, pipeline status, security checks и discussion. Для DevOps важно, чтобы инфраструктурные изменения тоже проходили MR: Terraform, Helm, Kubernetes manifests, pipeline configs и Ansible roles.'
      },
      {
        title: 'Protected branches и tags',
        text: 'Protected branch ограничивает push и merge в важные ветки, например main/master/release. Protected tags защищают релизные версии. Обычно production deploy и protected variables доступны только из protected refs, чтобы случайная ветка не получила production-секреты.'
      },
      {
        title: 'Roles и permissions',
        text: 'Типовые роли: Guest, Reporter, Developer, Maintainer, Owner. DevOps часто работает с Maintainer/Owner на инфраструктурных проектах, но для приложений лучше выдавать минимальные права. Важно понимать наследование прав от group к project.'
      },
      {
        title: 'GitLab Runner',
        text: 'Runner выполняет CI jobs. Он может быть shared, group или project runner. Executors: shell, docker, kubernetes, virtualbox и другие. Production-sensitive jobs лучше запускать на выделенных runners с tags, ограниченными правами и protected-настройками.'
      },
      {
        title: 'CI/CD Variables',
        text: 'Variables хранят параметры и секреты pipeline: registry token, SSH key, kubeconfig, cloud credentials, environment name. Для секретов важны masked, protected, environment scope и запрет вывода значений в логи.'
      },
      {
        title: 'Container Registry',
        text: 'GitLab Registry хранит Docker images рядом с проектом. Типовой поток: pipeline собирает image, тегирует commit SHA или version tag, пушит в registry, а deployment забирает именно этот immutable tag или digest.'
      },
      {
        title: 'Package Registry',
        text: 'Package Registry хранит npm, Maven, PyPI, NuGet и другие пакеты. Он полезен для внутренних библиотек и повторного использования артефактов между проектами.'
      },
      {
        title: 'Environments и Deployments',
        text: 'Environments показывают историю деплоев по dev, staging, production. Deployment связывает commit, pipeline, user и время выкладки. Это важно для audit, rollback и расследования инцидентов.'
      },
      {
        title: 'Releases',
        text: 'Release в GitLab связывает tag, changelog, artifacts и описание версии. Для production удобно фиксировать, какая версия выложена, какие изменения вошли и где лежат сборочные артефакты.'
      },
      {
        title: 'Webhooks и integrations',
        text: 'Webhooks отправляют события GitLab во внешние системы: Jenkins, Argo CD, Slack/Teams, issue tracker, security tooling. DevOps должен понимать, что именно триггерит automation и как проверить доставку webhook.'
      },
      {
        title: 'Deploy keys и tokens',
        text: 'Deploy key дает read/write SSH-доступ к репозиторию без личного пользователя. Project/group access token и deploy token применяются для API, registry и package registry. У каждого token должен быть срок жизни, минимальный scope и понятный владелец.'
      },
      {
        title: 'Backup и обслуживание',
        text: 'Self-managed GitLab требует backup repositories, database, uploads, registry, artifacts, LFS и secrets. Важно проверять restore, следить за storage, очередями Sidekiq, PostgreSQL, Redis, Gitaly и обновлениями.'
      }
    ]),

    list('GitLab CI внутри платформы', [
      {
        title: '.gitlab-ci.yml',
        text: '.gitlab-ci.yml - главный файл pipeline рядом с кодом. В нем задаются stages, jobs, image, script, variables, artifacts, cache, rules, needs, services и environments. Минимальная схема: build собирает, test проверяет, deploy доставляет.'
      },
      {
        title: 'Pipeline, stage, job',
        text: 'Pipeline состоит из job-ов, job относится к stage, stage выполняются в порядке из stages. Job запускается на GitLab Runner, а runner может работать через shell, docker, kubernetes и другие executors.'
      },
      {
        title: 'rules и only',
        text: 'only - старый способ указать, когда job запускается. rules - более гибкий современный механизм: branch, tag, изменения файлов, переменные, источник pipeline, manual или skipped. В новых конфигурациях лучше опираться на rules.'
      },
      {
        title: 'Artifacts',
        text: 'Artifacts передают результат job дальше по pipeline или сохраняют его для скачивания: build-папку, бинарник, junit-отчет, coverage, terraform plan. Artifact - результат конкретной сборки, а не ускоритель зависимостей.'
      },
      {
        title: 'Cache',
        text: 'Cache ускоряет повторные pipeline, сохраняя зависимости: npm, Maven, pip, Gradle. Ключ cache лучше привязывать к lock-файлу или версии зависимостей, иначе можно получить устаревшее окружение.'
      },
      {
        title: 'before_script и after_script',
        text: 'before_script готовит окружение перед script: login в registry, ssh-agent, установка утилит. after_script выполняется после script и подходит для cleanup, сбора диагностических логов и уведомлений.'
      },
      {
        title: 'needs',
        text: 'needs разрешает job стартовать после конкретных зависимостей, не дожидаясь всего предыдущего stage. Это ускоряет pipeline и делает граф выполнения точнее.'
      },
      {
        title: 'extends, YAML anchors и include',
        text: 'extends переиспользует шаблон job, YAML anchors уменьшают дубли внутри файла, include подключает общие шаблоны из других файлов или репозиториев. Это нужно, когда pipeline растет и несколько проектов должны работать одинаково.'
      },
      {
        title: 'Trigger и downstream pipeline',
        text: 'trigger запускает дочерний или внешний pipeline. Подходит для monorepo, микросервисов и release-процессов, где один pipeline должен запустить интеграционные проверки или деплой зависимого проекта.'
      },
      {
        title: 'Environments и when: manual',
        text: 'environments показывают историю деплоев по dev/staging/prod. when: manual добавляет ручное подтверждение, а в связке с protected branches и protected variables защищает production.'
      }
    ]),

    dataTable(
      'GitLab: что где смотреть',
      [
        { key: 'area', label: 'Область' },
        { key: 'purpose', label: 'Зачем нужна' },
        { key: 'check', label: 'Как проверить' }
      ],
      [
        {
          area: 'Merge Requests',
          purpose: 'Review, approvals, pipeline status, discussion и audit изменений.',
          check: 'MR должен иметь зеленый pipeline, review и понятное описание изменения.'
        },
        {
          area: 'CI/CD Variables',
          purpose: 'Секреты и параметры pipeline.',
          check: 'Секреты masked/protected, production variables доступны только protected refs.'
        },
        {
          area: 'Runners',
          purpose: 'Исполнение jobs.',
          check: 'Runner online, tags совпадают с job, executor подходит задаче, права минимальны.'
        },
        {
          area: 'Registry',
          purpose: 'Хранение Docker images.',
          check: 'Image пушится с commit SHA/tag, deployment использует immutable tag или digest.'
        },
        {
          area: 'Environments',
          purpose: 'История деплоев по окружениям.',
          check: 'Production deployment связан с commit, pipeline и автором запуска.'
        },
        {
          area: 'Protected branches',
          purpose: 'Защита main/release веток.',
          check: 'Direct push запрещен, merge требует approvals и успешный pipeline.'
        }
      ]
    ),

    table('GitLab-команды и проверки', [
      {
        command: 'git remote -v',
        meaning: 'Показывает remote-адреса GitLab-проекта.',
        example: 'Проверка, куда будут уходить push/pull.',
        note: 'Remote',
        result: 'origin  git@gitlab.example.com:platform/api.git (fetch)\norigin  git@gitlab.example.com:platform/api.git (push)'
      },
      {
        command: 'gitlab-runner status',
        meaning: 'Показывает состояние runner service.',
        example: 'Диагностика, почему pipeline jobs не стартуют.',
        note: 'Runner service',
        result: 'Runtime platform arch=amd64 os=linux pid=1280\nStatus: running'
      },
      {
        command: 'gitlab-runner verify',
        meaning: 'Проверяет регистрацию runners в GitLab.',
        example: 'После регистрации или изменения runner token.',
        note: 'Runner verify',
        result: 'Verifying runner... is alive  runner=Qx12AbCd'
      },
      {
        command: 'docker login registry.gitlab.com',
        meaning: 'Авторизует Docker client в GitLab Registry.',
        example: 'Перед push/pull image из локальной машины или CI job.',
        note: 'Registry login',
        result: 'Login Succeeded'
      },
      {
        command: 'docker pull registry.gitlab.com/group/app:1.4.2',
        meaning: 'Забирает image из GitLab Registry.',
        example: 'Проверка, что опубликованный артефакт доступен.',
        note: 'Registry pull',
        result: 'Status: Downloaded newer image for registry.gitlab.com/group/app:1.4.2'
      },
      {
        command: 'curl --header "PRIVATE-TOKEN: ***" https://gitlab.example.com/api/v4/projects',
        meaning: 'Проверяет доступ к GitLab API.',
        example: 'Диагностика token scope или automation.',
        note: 'GitLab API',
        result: '[{"id":42,"path_with_namespace":"platform/api"}]'
      }
    ]),

    code(
      'Минимальный registry flow в .gitlab-ci.yml',
      `build-image:
  stage: build
  image: docker:27
  services:
    - docker:27-dind
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA" .
    - docker push "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA"
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'`
    ),

    practiceGuide('Практика GitLab', [
      {
        title: 'Настроить проект и protected workflow',
        goal: 'Main защищен, изменения проходят через Merge Request и pipeline.',
        steps: [
          {
            title: 'Структура проекта',
            text: 'Создать project внутри нужной group, добавить README, CODEOWNERS при необходимости и базовый .gitlab-ci.yml.'
          },
          {
            title: 'Protected branch',
            text: 'Включить защиту main: push только Maintainer, merge только через MR, approvals по правилам команды, pipeline должен быть успешным.'
          },
          {
            title: 'Protected tags',
            text: 'Добавить protected pattern для релизных tags, например v*. Production release должен создаваться только из доверенной ветки.'
          },
          {
            title: 'Проверка',
            text: 'Попытка прямого push в main обычным Developer должна быть запрещена. Merge Request должен показывать pipeline status и approvals.'
          }
        ],
        check: 'Итог: main нельзя менять напрямую, история изменений проходит review и остается в audit trail.'
      },
      {
        title: 'Подключить Runner',
        goal: 'Jobs выполняются на контролируемом runner с правильным executor.',
        steps: [
          {
            title: 'Выбор executor',
            text: 'Для простых задач подходит docker executor, для доступа к локальному серверу иногда shell, для Kubernetes-инфраструктуры - kubernetes executor. Shell executor требует особой осторожности, потому что job выполняется на host.'
          },
          {
            title: 'Registration',
            text: 'Зарегистрировать runner как group/project runner, добавить tags вроде docker, linux, deploy и ограничить запуск protected jobs при необходимости.'
          },
          {
            title: 'Права',
            text: 'Runner service account должен иметь только нужные права. Для production jobs лучше отдельный runner и отдельные credentials.'
          },
          {
            title: 'Проверка',
            text: 'Запустить тестовый pipeline с tags runner-а и проверить job log.',
            commands: ['gitlab-runner verify', 'gitlab-runner status']
          }
        ],
        check: 'Итог: job стартует на ожидаемом runner, а лишние проекты не могут использовать production runner.'
      },
      {
        title: 'Опубликовать Docker image в GitLab Registry',
        goal: 'Pipeline создает версионированный image, который можно развернуть дальше.',
        steps: [
          {
            title: 'Dockerfile',
            text: 'Подготовить Dockerfile и локально проверить сборку. Image должен запускаться без ручной настройки внутри контейнера.'
          },
          {
            title: 'CI job',
            text: 'Добавить job build-image: login в registry, docker build, tag через CI_COMMIT_SHA или release tag, docker push.'
          },
          {
            title: 'Immutable tag',
            text: 'Для deploy использовать commit SHA или semver tag. latest удобен для демо, но опасен для воспроизводимого production.'
          },
          {
            title: 'Проверка',
            text: 'После pipeline выполнить pull image и проверить, что digest совпадает с опубликованной версией.',
            commands: ['docker pull registry.gitlab.com/group/app:1.4.2']
          }
        ],
        check: 'Итог: в registry есть image, связанный с commit, и deployment может взять именно его.'
      },
      {
        title: 'Развести variables по окружениям',
        goal: 'Dev/staging/prod используют разные параметры и секреты.',
        steps: [
          {
            title: 'Environment scope',
            text: 'Для переменных задать scope: dev, staging, production или wildcard. Production-секреты не должны быть доступны dev job-ам.'
          },
          {
            title: 'Protected variables',
            text: 'Включить protected для production tokens, чтобы они были доступны только protected branches/tags.'
          },
          {
            title: 'Masked values',
            text: 'Включить masked для секретов, чтобы случайный echo не показал значение в job log.'
          },
          {
            title: 'Проверка',
            text: 'Запустить pipeline из feature branch и убедиться, что production variables не доступны.'
          }
        ],
        check: 'Итог: pipeline получает только секреты своего окружения.'
      },
      {
        title: 'Проверить self-managed GitLab',
        goal: 'Понимать базовое обслуживание GitLab-инстанса.',
        steps: [
          {
            title: 'Компоненты',
            text: 'Проверить состояние PostgreSQL, Redis, Gitaly, Sidekiq, registry, nginx и Rails app через встроенные health checks и service status.'
          },
          {
            title: 'Backup',
            text: 'Настроить backup repositories, database, uploads, artifacts, LFS, packages, registry и secrets. Без secrets restore может оказаться неполным.'
          },
          {
            title: 'Restore drill',
            text: 'Периодически выполнять тестовое восстановление в отдельном окружении. Backup без проверенного restore - только надежда.'
          },
          {
            title: 'Storage cleanup',
            text: 'Следить за artifacts, registry tags, job logs и package registry. Настроить retention, чтобы диск не закончился внезапно.'
          }
        ],
        check: 'Итог: известен порядок восстановления GitLab и контролируются места, которые быстрее всего заполняют storage.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Чем GitLab отличается от Jenkins?',
        text: 'GitLab объединяет repository, MR, CI/CD, registry, variables, environments и permissions в одной платформе. Jenkins чаще отдельная CI/CD-система с большим числом plugins и гибкостью, но требует больше обслуживания и интеграций.'
      },
      {
        title: 'Что такое GitLab Runner?',
        text: 'Это агент, который выполняет CI jobs. Он получает job от GitLab, запускает script в выбранном executor, отправляет logs и status обратно. Runner может быть shared, group или project-level.'
      },
      {
        title: 'Зачем нужны protected branches?',
        text: 'Они защищают важные ветки от прямых изменений и случайного деплоя. Через protected branches обычно ограничивают доступ к production variables, production jobs и release tags.'
      },
      {
        title: 'Чем artifact отличается от registry image?',
        text: 'Artifact - файл или папка, сохраненная из job: build, report, archive. Registry image - контейнерный образ, который дальше запускается в Docker/Kubernetes. Image обычно является главным deploy artifact для контейнерных проектов.'
      },
      {
        title: 'Как безопасно хранить secrets в GitLab?',
        text: 'Использовать CI/CD Variables с masked/protected/environment scope или внешний secret manager. Не печатать значения в logs, ограничить доступ ролями и ротировать secrets при утечке.'
      },
      {
        title: 'Что проверять, если job завис в pending?',
        text: 'Наличие runner-а online, совпадение tags, protected-доступ runner-а, ограничения concurrency, paused runner, доступность executor и отсутствие блокирующих rules.'
      }
    ])
  ]
}
