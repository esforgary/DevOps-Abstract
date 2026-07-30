import { dataTable, list, paragraph } from '../helpers'

export default {
  id: 'cicd-concepts',
  title: 'Теория',
  summary: 'Методология CI/CD, pipeline, stages, jobs, artifacts, Jenkins и GitOps.',
  blocks: [
    paragraph(
      'Зачем нужен CI/CD',
      'CI/CD автоматизирует путь изменения от commit до проверенного артефакта и деплоя. В основе раздела — методология из курса «CI/CD простым языком» и практические темы, которые чаще всего спрашивают на Junior+/Middle DevOps собеседованиях.'
    ),

    list('Теория CI/CD', [
      {
        title: 'CI',
        text: 'CI, Continuous Integration, — автоматическая интеграция изменений. После push или pull request система забирает код, ставит зависимости, запускает проверки, тесты, lint, security scan и сборку. Главная цель CI — быстро показать, можно ли считать изменение рабочим и безопасным для main.'
      },
      {
        title: 'CD',
        text: 'CD может означать Continuous Delivery или Continuous Deployment. Continuous Delivery готовит проверенный артефакт к деплою, но production-запуск может требовать ручного подтверждения. Continuous Deployment автоматически доставляет проверенное изменение на окружение. В обоих вариантах важен принцип build once, deploy many: деплоится тот же артефакт, который прошел CI.'
      },
      {
        title: 'Принципы CI/CD-процесса',
        text: 'Хороший pipeline должен быть повторяемым, быстрым, понятным по логам и безопасным по доступам. Типовая цепочка: checkout кода, установка зависимостей, тесты, статический анализ, сборка артефакта, публикация в registry/storage, деплой на окружение, smoke-проверка и возможность rollback. Ошибка на раннем этапе должна останавливать дальнейшие рискованные этапы.'
      },
      {
        title: 'Pipeline',
        text: 'Pipeline — полный сценарий автоматизации для изменения: проверки, сборка, публикация, деплой и post-действия. На собеседовании удобно объяснять его как конвейер: код попал в репозиторий, CI проверил качество, собрал артефакт, сохранил его, а CD доставил на нужное окружение.'
      },
      {
        title: 'Stage',
        text: 'Stage — логический этап pipeline, например validate, test, build, publish, deploy. Stage задает крупный порядок выполнения. Обычно сначала идут проверки, потом сборка, затем публикация артефакта и только после этого деплой. Если stage test упал, stage deploy обычно не запускается.'
      },
      {
        title: 'Job',
        text: 'Job — конкретная задача внутри stage, которая выполняется на runner или agent. Примеры job: npm test, docker build, terraform plan, ansible-playbook. В одном stage может быть несколько job-ов, и они часто идут параллельно, чтобы pipeline завершался быстрее.'
      },
      {
        title: 'Artifact',
        text: 'Artifact — результат работы job: Docker image, бинарник, архив, frontend build, coverage-отчет или test report. Artifact должен иметь версию, храниться в registry/storage и быть связан с commit SHA. Production должен получать именно проверенный artifact, а не пересобирать код заново на сервере.'
      },
      {
        title: 'Стратегии разработки',
        text: 'CI/CD часто завязан на workflow веток. GitFlow использует feature, develop, release и main/master, что удобно для релизных циклов. Trunk-based development держит короткоживущие ветки и часто мержит изменения в main, что хорошо сочетается с частым CI. Feature flags позволяют деплоить код без немедленного включения функции для всех пользователей.'
      },
      {
        title: 'Интеграции CI/CD',
        text: 'CI/CD связывает репозиторий, тесты, Docker, registry, Ansible, Kubernetes, Terraform, Vault/secret store, уведомления и monitoring. Docker обычно собирает и публикует image. Ansible настраивает серверы и раскатывает изменения. Kubernetes забирает image из registry и обновляет workload. Vault или CI/CD Variables передают секреты без хранения их в Git.'
      },
      {
        title: 'GitOps',
        text: 'GitOps — подход, при котором желаемое состояние инфраструктуры и приложений описано в Git. Изменение проходит pull request, а специальный controller, например Argo CD или Flux, сверяет кластер с репозиторием и применяет изменения. Главная идея: Git становится источником правды, audit trail и rollback берутся из истории commit-ов.'
      },
      {
        title: 'Jenkins',
        text: 'Jenkins — отдельная CI/CD-платформа, которую часто можно встретить в старых проектах, закрытых инфраструктурах, банках и компаниях с большим количеством legacy-интеграций. Jenkins гибкий за счет plugins и scripted/declarative pipelines, но обычно требует больше обслуживания, чем встроенный GitLab CI.'
      },
      {
        title: 'Jenkins: Controller и Agent',
        text: 'Архитектура Jenkins строится вокруг Controller, старое название Master, и Agents. Controller хранит конфигурацию, очередь задач, credentials, jobs и UI. Agent выполняет сборки на отдельной машине, VM, контейнере или Kubernetes pod. Такой подход позволяет не нагружать controller сборками и разделять окружения по инструментам.'
      },
      {
        title: 'Jenkins: shell-команды и build triggers',
        text: 'Минимальная задача Jenkins может запускать shell-команды: установка зависимостей, тесты, сборка image, деплойный скрипт. Build triggers определяют старт pipeline: ручной запуск, webhook от GitLab/GitHub, расписание cron, запуск после другого job или изменение ветки в Multibranch pipeline.'
      },
      {
        title: 'Jenkinsfile',
        text: 'Jenkinsfile — файл pipeline рядом с кодом. В declarative pipeline обычно есть pipeline, agent, stages, stage, steps, environment, parameters и post. Такой файл делает CI/CD версионируемым: изменения pipeline проходят review так же, как изменения приложения.'
      },
      {
        title: 'Jenkins: post, environment, credentials и parameters',
        text: 'post описывает действия after success, failure, unstable или always: уведомления, публикацию отчетов, очистку workspace. environment задает переменные окружения. Credentials безопасно подключают SSH keys, tokens и passwords. parameters позволяют запускать сборку с выбранной версией, окружением или feature flag.'
      },
      {
        title: 'Jenkins: интеграция с Git',
        text: 'Jenkins интегрируется с GitLab/GitHub через webhooks, plugins и checkout stage. Типовой поток: push или merge request вызывает webhook, Jenkins забирает нужную ветку, выполняет Jenkinsfile, возвращает status check в репозиторий и публикует логи сборки.'
      },
      {
        title: 'Jenkins: Groovy и Shared Libraries',
        text: 'Scripted pipeline пишется на Groovy и дает больше гибкости, но сложнее читается. Shared Libraries выносят повторяемую логику pipeline в общий репозиторий: стандартная сборка Docker image, деплой, уведомления, проверки безопасности. Это помогает не копировать одинаковые Jenkinsfile по десяткам проектов.'
      },
      {
        title: 'Jenkins: parallel, when и input',
        text: 'parallel запускает независимые stage одновременно, например тесты frontend и backend. when задает условие выполнения stage: ветка, tag, environment, expression. input добавляет ручное подтверждение, часто перед production deploy или опасной операцией.'
      },
      {
        title: 'Jenkins: Multibranch pipeline',
        text: 'Multibranch pipeline автоматически создает pipeline для веток и pull/merge request. Jenkins сканирует repository, находит Jenkinsfile в каждой ветке и запускает сборку по правилам. Это удобно для командной разработки, где каждая feature branch должна проверяться отдельно.'
      },
      {
        title: 'Jenkins: Agent on Docker',
        text: 'Agent on Docker запускает build в чистом контейнерном окружении. Это уменьшает зависимость от состояния host, упрощает воспроизводимость и позволяет каждому pipeline выбирать нужный image с инструментами. Важно контролировать доступ к Docker socket, потому что он может давать очень широкие права на host.'
      }
    ]),

    dataTable(
      'Инструменты CI/CD',
      [
        { key: 'tool', label: 'Инструмент' },
        { key: 'where', label: 'Где чаще встречается' },
        { key: 'focus', label: 'Что важно знать' }
      ],
      [
        {
          tool: 'GitLab CI',
          where: 'Новые проекты, команды на GitLab, проекты с GitLab Registry и merge request workflow.',
          focus: 'Подробный разбор вынесен в отдельный параграф GitLab: runners, variables, registry, rules, artifacts, environments.'
        },
        {
          tool: 'Jenkins',
          where: 'Legacy, закрытая инфраструктура, банки, проекты с большим количеством plugins и нестандартных интеграций.',
          focus: 'Jenkinsfile, Controller/Agent, declarative pipeline, credentials, parameters, triggers, shared libraries.'
        }
      ]
    )
  ]
}
