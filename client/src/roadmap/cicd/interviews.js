import { list, paragraph } from '../helpers'

export default {
  id: 'cicd-interviews',
  title: 'Вопросы',
  summary: 'Идеальный pipeline, методология, GitLab CI, Jenkins, artifacts, secrets и rollback.',
  blocks: [
    paragraph(
      'Что проверяют',
      'На собеседовании по CI/CD обычно проверяют не запоминание YAML, а понимание процесса: как изменение проходит проверки, как собирается артефакт, где живут секреты, как работает деплой, чем GitLab CI отличается от Jenkins и как безопасно откатиться.'
    ),

    list('Вопросы для самопроверки', [
      {
        title: 'Как построить идеальный pipeline?',
        text: 'Идеальный pipeline начинается с быстрых проверок: lint, unit tests, type-check, security scan. Затем идет сборка immutable artifact: Docker image, бинарник или frontend build. После сборки artifact публикуется в registry/storage с версией, commit SHA или digest. Дальше идут деплои по окружениям: dev автоматически, staging после merge в main, production вручную или через строгие правила. После каждого деплоя нужен smoke check, а для production — понятный rollback на предыдущий проверенный artifact. Важно проговорить принципы: build once, deploy many; secrets не лежат в Git; production защищен approvals; pipeline быстрый, воспроизводимый и понятный по логам.'
      },
      {
        title: 'В чем разница Continuous Integration, Continuous Delivery и Continuous Deployment?',
        text: 'Continuous Integration — автоматическая проверка каждого изменения: зависимости, тесты, lint, сборка, статический анализ. Continuous Delivery — проверенный artifact всегда готов к доставке на окружение, но production-запуск может требовать ручного подтверждения. Continuous Deployment — следующий уровень, где проверенное изменение автоматически уходит в production без ручной кнопки. Коротко: CI отвечает за качество изменения, Delivery — за готовность релиза, Deployment — за автоматический релиз.'
      },
      {
        title: 'Что такое pipeline, stage и job?',
        text: 'Pipeline — весь сценарий автоматизации. Stage — крупный этап pipeline: test, build, publish, deploy. Job — конкретная задача внутри stage, которая выполняется на runner или agent. Например stage test может содержать jobs lint:node, lint:python и unit-tests. Stage задает общий порядок, job выполняет конкретную команду, pipeline связывает все в один процесс.'
      },
      {
        title: 'Что такое artifact и зачем нужен принцип build once, deploy many?',
        text: 'Artifact — результат сборки: Docker image, архив, бинарник, frontend build, test report или coverage. Принцип build once, deploy many означает, что один раз собранный и проверенный artifact продвигается через dev, staging и production. Если пересобирать на production, результат может отличаться из-за зависимостей, env, base image или случайных изменений. Поэтому production должен получать тот же artifact, который прошел CI.'
      },
      {
        title: 'Чем artifact отличается от cache?',
        text: 'Artifact — результат конкретной job или сборки, который нужен дальше: dist, report, binary, dotenv-файл с IMAGE_TAG. Cache — ускорение повторных запусков: npm cache, pip cache, Maven repository, Gradle cache. Artifact должен быть точным результатом pipeline, cache может быть пересоздан и не должен быть единственным источником нужных данных.'
      },
      {
        title: 'Где хранить секреты pipeline?',
        text: 'Секреты хранятся в CI/CD Variables, Vault, cloud secret manager или другом secret store. Их нельзя коммитить в Git, хранить в Docker image и печатать в логах. Для production нужны protected variables, masked values, доступ только из protected branches/tags и минимальные права токенов. Хороший ответ: секреты вводятся в job через переменные окружения или временные файлы и не попадают в историю репозитория.'
      },
      {
        title: 'Как организовать dev, staging и production?',
        text: 'dev обычно обновляется автоматически по push в dev или feature branch. staging обновляется после merge в main и должен быть максимально похож на production. production запускается по tag, release branch или manual approval. Для каждого environment нужны свои variables, host, credentials, domain, policy доступа и health-check после деплоя.'
      },
      {
        title: 'Зачем нужен manual approval в production?',
        text: 'Manual approval снижает риск случайного релиза и дает контроль момента выката. Он полезен, когда релиз влияет на пользователей, требует окна обслуживания, миграции базы, согласования или readiness команды. В GitLab CI это обычно when: manual вместе с protected branch/tag и protected variables. В Jenkins аналог — input step перед production stage.'
      },
      {
        title: 'Как работают rules, only и except в GitLab CI?',
        text: 'only и except — старый способ ограничивать запуск job по веткам, tags или событиям. rules — более гибкий современный механизм: можно учитывать branch, tag, merge request, changes, variables, source pipeline и задавать when: manual или never. В новых pipeline лучше применять rules, потому что они точнее описывают условия запуска.'
      },
      {
        title: 'Чем needs отличается от порядка stages?',
        text: 'stages задают грубый порядок этапов: сначала test, потом build, потом deploy. needs задает точные зависимости между jobs и позволяет запускать job раньше, не дожидаясь всего предыдущего stage. Это ускоряет pipeline и делает граф понятнее. Например docker-build может ждать только unit-tests, но не ждать проверку документации.'
      },
      {
        title: 'Зачем нужны extends и include в GitLab CI?',
        text: 'extends переиспользует шаблон job внутри pipeline: общий image, before_script, cache, tags, rules или script-фрагменты. include подключает YAML из другого файла, шаблона или репозитория. В связке это позволяет хранить общую CI-логику в одном месте: node.yml, python.yml, docker-build.yml, deploy-ssh.yml. Проект подключает шаблоны и переопределяет только variables.'
      },
      {
        title: 'Что такое trigger и downstream pipeline?',
        text: 'trigger запускает другой pipeline: дочерний pipeline, pipeline в этом же проекте или pipeline в другом проекте. Это нужно для monorepo, микросервисов и релизных цепочек, где сборка одного сервиса должна запустить интеграционные тесты, сборку зависимого проекта или деплой общего стенда.'
      },
      {
        title: 'Что такое GitLab Runner и какие бывают executors?',
        text: 'GitLab Runner — агент, который выполняет jobs. Основные executors: shell запускает команды прямо на host, docker запускает job в контейнере, kubernetes создает pod для job в кластере. Runner должен иметь нужные инструменты, понятные tags и минимальные права. Для production-sensitive задач лучше отдельные protected runners.'
      },
      {
        title: 'Как собрать Docker image в CI и отправить его в registry?',
        text: 'Build job логинится в registry, собирает image из Dockerfile, тегирует его через commit SHA, version tag или digest, затем выполняет push. В GitLab это обычно CI_REGISTRY, CI_REGISTRY_IMAGE, CI_COMMIT_SHORT_SHA. После push deploy job получает конкретный IMAGE_TAG и раскатывает именно его. Так появляется воспроизводимость и понятный rollback.'
      },
      {
        title: 'Что такое dotenv artifact в GitLab CI?',
        text: 'dotenv artifact позволяет передать переменные из одной job в следующие jobs. Например build:image записывает IMAGE_TAG=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA в build.env и публикует его как artifacts:reports:dotenv. Deploy job автоматически получает IMAGE_TAG и не дублирует логику вычисления тега.'
      },
      {
        title: 'Как проверить, что деплой прошел успешно?',
        text: 'После деплоя нужна автоматическая smoke-проверка: curl /health, проверка HTTP 200, версия приложения, базовый API-запрос, статус контейнера или rollout status. Для Docker-сервера полезны docker ps, docker logs, docker inspect. Для Kubernetes — kubectl rollout status, kubectl get pods, kubectl logs. Pipeline должен становиться зеленым только после подтверждения, что сервис реально отвечает.'
      },
      {
        title: 'Что делать, если deploy сломался?',
        text: 'Сначала остановить распространение проблемы: pause rollout, stop deploy или отключить трафик. Затем откатиться на предыдущий проверенный artifact, если влияние на пользователей серьезное. После стабилизации проверить логи, метрики, diff релиза, миграции, env и состояние зависимостей. Хороший pipeline должен иметь rollback-путь, а не только кнопку деплоя вперед.'
      },
      {
        title: 'Чем GitLab CI отличается от Jenkins?',
        text: 'GitLab CI встроен в GitLab: repository, merge requests, registry, variables, environments и pipeline находятся в одной системе. Jenkins — отдельная CI/CD-платформа с большим количеством plugins и гибкостью, часто встречается в legacy и закрытых инфраструктурах. GitLab CI обычно проще стартует для новых проектов, Jenkins сильнее там, где нужны нестандартные интеграции и уже есть большая Jenkins-инфраструктура.'
      },
      {
        title: 'Как устроен Jenkins Controller и Agent?',
        text: 'Jenkins Controller хранит конфигурацию, UI, очередь задач, credentials, jobs и plugins. Agent выполняет сборки на отдельной машине, VM, контейнере или Kubernetes pod. Сборки лучше не выполнять на controller, чтобы не перегружать управляющий узел и не смешивать безопасность UI/credentials с рабочей нагрузкой pipeline.'
      },
      {
        title: 'Что такое Jenkinsfile?',
        text: 'Jenkinsfile — файл описания pipeline в репозитории. В declarative pipeline обычно есть pipeline, agent, stages, stage, steps, environment, parameters и post. Jenkinsfile делает pipeline версионируемым: изменение CI/CD проходит review вместе с кодом приложения, а не хранится только в UI Jenkins.'
      },
      {
        title: 'Для чего нужны credentials, parameters и environment в Jenkins?',
        text: 'credentials безопасно подключают SSH keys, tokens, passwords и certificates. parameters позволяют запускать сборку с выбранной версией, окружением или режимом. environment задает переменные окружения для pipeline или stage. Эти механизмы отделяют конфигурацию и секреты от кода Jenkinsfile.'
      },
      {
        title: 'Что такое Multibranch pipeline в Jenkins?',
        text: 'Multibranch pipeline автоматически создает pipeline для веток и pull/merge requests. Jenkins сканирует repository, находит Jenkinsfile в каждой ветке и запускает сборку по правилам. Это удобно, когда feature branches должны проверяться отдельно, а main/release ветки имеют другие условия deploy.'
      },
      {
        title: 'Зачем нужны Jenkins Shared Libraries?',
        text: 'Shared Libraries выносят повторяемую Groovy-логику pipeline в общий репозиторий. Например сборка Docker image, публикация в registry, deploy, уведомления и security scan могут быть оформлены как общие функции. Это снижает дублирование Jenkinsfile и помогает централизованно менять CI/CD-подход.'
      },
      {
        title: 'Что такое GitOps?',
        text: 'GitOps — подход, где желаемое состояние инфраструктуры и приложений хранится в Git. Изменение проходит pull request, а controller вроде Argo CD или Flux сверяет кластер с репозиторием и применяет изменения. Главные плюсы: Git как источник правды, review изменений, audit trail, понятный rollback и меньше ручных действий в production.'
      }
    ])
  ]
}
