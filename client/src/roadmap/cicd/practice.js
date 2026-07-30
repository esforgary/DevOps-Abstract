import { callout, code, practiceGuide, table } from '../helpers'

export default {
  id: 'cicd-practice',
  title: 'Практика',
  summary: 'GitLab CI pipeline, окружения, secrets, artifacts, cache и общие шаблоны.',
  blocks: [
    callout(
      'Фокус практики',
      'Практику CI/CD удобнее строить вокруг GitLab CI: файл pipeline лежит рядом с кодом, registry и variables уже встроены, а базовый workflow хорошо переносится на Jenkins, GitHub Actions и другие CI-системы.',
      'info'
    ),

    practiceGuide('CI/CD-процессы от А до Я', [
      {
        title: 'Написать пайплайн',
        goal: 'Простой pipeline для приложения из Linux/Docker-практики: test, build, deploy.',
        steps: [
          {
            title: 'Подготовить репозиторий',
            text: 'В репозитории должны быть исходники приложения, Dockerfile, .dockerignore, lock-файл зависимостей и health endpoint. Pipeline не должен исправлять хаос в проекте: он должен повторяемо проверять уже описанную сборку.',
            commands: ['ls -la', 'git status', 'docker build -t app:local .'],
            result: 'Репозиторий содержит Dockerfile, локальная сборка image проходит без ошибок.',
            verify: 'docker build завершается успешно, а git status не показывает случайные временные файлы.'
          },
          {
            title: 'Описать три стадии',
            text: 'Минимальная структура GitLab CI: stage test для проверок, stage build для сборки Docker image, stage deploy для обновления контейнера на сервере. Так pipeline читается как нормальный путь изменения: проверить, собрать, доставить.',
            commands: ['nano .gitlab-ci.yml'],
            result: '.gitlab-ci.yml содержит stages: test, build, deploy.',
            verify: 'В GitLab pipeline graph видны три последовательных stage.'
          },
          {
            title: 'Добавить test jobs',
            text: 'Для Python-проекта обычно запускается flake8, pytest или ruff. Для JavaScript-проекта - npm ci, eslint через npm run lint и npm test. Если проект смешанный, можно держать отдельные jobs: lint:python и lint:node в одном stage test.',
            commands: ['flake8 .', 'npm ci', 'npx eslint .', 'npm run lint', 'npm test'],
            result: 'Проверки завершаются кодом 0 и останавливают pipeline при ошибке.',
            verify: 'Ошибочный lint или падающий test должны блокировать build и deploy.'
          },
          {
            title: 'Собрать Docker image',
            text: 'Build job логинится в GitLab Registry, собирает image из Dockerfile, тегирует его commit SHA и публикует в registry. Это фиксирует правило: деплой получает проверенный image, а не пересобирает приложение на сервере.',
            commands: [
              'docker login registry.gitlab.com',
              'docker build -t registry.gitlab.com/group/app:$CI_COMMIT_SHORT_SHA .',
              'docker push registry.gitlab.com/group/app:$CI_COMMIT_SHORT_SHA'
            ],
            result: 'В GitLab Container Registry появляется image с тегом commit SHA.',
            verify: 'В registry виден tag, совпадающий с CI_COMMIT_SHORT_SHA.'
          },
          {
            title: 'Обновить контейнер через SSH',
            text: 'Deploy job подключается к серверу по SSH, делает docker login, docker pull нового image, останавливает старый контейнер и запускает новый. Для учебного стенда это нормальная база; дальше такой деплой можно заменить на Docker Compose, Ansible или Kubernetes.',
            commands: [
              'ssh deploy@app-server "docker pull $IMAGE_TAG"',
              'ssh deploy@app-server "docker rm -f app || true"',
              'ssh deploy@app-server "docker run -d --name app -p 80:3000 $IMAGE_TAG"'
            ],
            result: 'На сервере запущен контейнер из image, который собрал текущий pipeline.',
            verify: 'ssh deploy@app-server "docker ps" показывает новый container id, а curl /health возвращает 200.'
          }
        ],
        check: 'Готовый минимум: push запускает pipeline, test проверяет код, build публикует Docker image, deploy обновляет контейнер на сервере и health-check подтверждает результат.'
      },
      {
        title: 'Усложнить окружениями',
        goal: 'Три окружения: dev автоматически по push в ветку, staging автоматически после merge в main, production только вручную.',
        steps: [
          {
            title: 'Разделить environments',
            text: 'В GitLab CI каждое окружение должно иметь отдельный deploy job и собственные variables: host, user, ssh key, domain, registry credentials, app env. Имена environments лучше держать простыми: dev, staging, production.',
            commands: ['Settings -> CI/CD -> Variables', 'Settings -> Deployments -> Environments'],
            result: 'В проекте есть переменные DEV_HOST, STAGING_HOST, PROD_HOST и отдельные protected-секреты для production.',
            verify: 'Production variables помечены protected и недоступны для непроверенных веток.'
          },
          {
            title: 'Настроить dev',
            text: 'dev deploy запускается автоматически при push в ветку dev или feature branch. Это быстро показывает, что изменение вообще поднимается в живом окружении. Для dev можно использовать временный домен и менее строгие approval-правила.',
            commands: ['rules: if $CI_COMMIT_BRANCH == "dev"', 'environment: name: dev'],
            result: 'Push в dev запускает deploy:dev без ручного подтверждения.',
            verify: 'В GitLab Environments появляется новый dev deployment с commit SHA.'
          },
          {
            title: 'Настроить staging',
            text: 'staging deploy запускается после merge в main. Это почти production-проверка: тот же Docker image, похожие variables, настоящая база или staging-копия, smoke tests после деплоя.',
            commands: ['rules: if $CI_COMMIT_BRANCH == "main"', 'environment: name: staging'],
            result: 'Merge в main автоматически обновляет staging.',
            verify: 'curl -I https://staging.example.com/health возвращает HTTP 200.'
          },
          {
            title: 'Настроить production manual',
            text: 'production, или коротко prod, deploy должен запускаться вручную через when: manual и обычно только из tag или protected main. Так появляется контроль момента релиза. Перед production полезны smoke tests, ссылка на changelog и понятный rollback-план.',
            commands: ['when: manual', 'rules: if $CI_COMMIT_TAG'],
            result: 'Production job появляется в pipeline как ручная кнопка запуска.',
            verify: 'Job deploy:production не стартует сам после merge и доступен только для разрешенных ролей.'
          },
          {
            title: 'Добавить smoke check',
            text: 'После каждого deploy нужен быстрый health-check: HTTP status, readiness endpoint, версия приложения, базовая бизнес-страница или API-запрос. Smoke check должен падать, если сервис недоступен, чтобы pipeline показывал реальный статус деплоя.',
            commands: ['curl -fsS https://dev.example.com/health', 'curl -fsS https://staging.example.com/health'],
            result: 'Pipeline заканчивается зеленым только при доступном сервисе.',
            verify: 'При недоступном endpoint job завершается с ошибкой и в логах виден HTTP/connection failure.'
          }
        ],
        check: 'Готовое усложнение: dev обновляется автоматически, staging обновляется после main, production запускается вручную, secrets лежат в CI/CD Variables, а каждый deploy подтверждается smoke check.'
      },
      {
        title: 'Передавать artifacts и cache',
        goal: 'Между stage передаются результаты сборки, а зависимости кешируются для ускорения pipeline.',
        steps: [
          {
            title: 'Определить artifact',
            text: 'Artifact должен быть результатом job, который нужен дальше: dist, бинарник, test report, coverage, terraform plan или собранный пакет. Docker image обычно хранится не как artifact, а в registry, но tag image должен передаваться в deploy job через variables или dotenv artifact.',
            commands: ['artifacts: paths: [dist]', 'artifacts: reports: junit: report.xml'],
            result: 'Следующий stage получает готовый результат предыдущего stage.',
            verify: 'В GitLab job artifacts доступна кнопка download или отчет отображается в merge request.'
          },
          {
            title: 'Передать image tag через dotenv',
            text: 'Build job может записать IMAGE_TAG в build.env и опубликовать его как dotenv report. Deploy job автоматически получит переменную IMAGE_TAG и будет раскатывать ровно тот image, который собрал build.',
            commands: ['echo "IMAGE_TAG=$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA" > build.env'],
            result: 'Deploy job получает IMAGE_TAG без ручного копирования.',
            verify: 'В логах deploy виден тот же tag, который был создан в build job.'
          },
          {
            title: 'Добавить cache зависимостей',
            text: 'Cache нужен для ускорения установки зависимостей. Ключ cache лучше связывать с lock-файлом: package-lock.json, poetry.lock, requirements.txt, pom.xml или gradle.lockfile. Если ключ слишком общий, можно получить старые зависимости; если слишком уникальный, cache почти не будет использоваться.',
            commands: ['cache: key: files: [package-lock.json]', 'cache: paths: [.npm/]'],
            result: 'Повторный pipeline быстрее устанавливает зависимости.',
            verify: 'В логах видны сообщения cache restored или cache downloaded.'
          },
          {
            title: 'Связать jobs через needs',
            text: 'needs задает точные зависимости между jobs и позволяет не ждать весь предыдущий stage. Например deploy:dev зависит от build:image и smoke:unit, но не обязан ждать ненужные проверки документации.',
            commands: ['needs: ["build:image"]'],
            result: 'Pipeline graph становится быстрее и точнее.',
            verify: 'Job стартует сразу после нужной зависимости, а не после завершения всех jobs stage.'
          }
        ],
        check: 'Готовый pipeline использует artifacts для результатов, dotenv для передачи IMAGE_TAG, cache для зависимостей и needs для точного графа выполнения.'
      },
      {
        title: 'Шаблоны для проектов',
        goal: 'Общие CI-шаблоны для нескольких проектов: отдельный template repository, include и переопределение variables.',
        steps: [
          {
            title: 'Создать template repository',
            text: 'Отдельный репозиторий ci-templates хранит общие YAML-файлы: node.yml, python.yml, docker-build.yml, deploy-ssh.yml. Каждый шаблон должен быть маленьким и отвечать за одну задачу. Так изменения CI-подхода делаются в одном месте и переиспользуются проектами.',
            commands: ['ci-templates/node.yml', 'ci-templates/python.yml', 'ci-templates/deploy-ssh.yml'],
            result: 'Появляется общий репозиторий с переиспользуемыми шаблонами.',
            verify: 'В шаблонах нет project-specific hostnames, secrets и hardcoded имен приложений.'
          },
          {
            title: 'Подключить include',
            text: 'Проект подключает нужные шаблоны через include: project, ref, file. ref лучше фиксировать tag или commit SHA шаблонов, чтобы изменение общего CI не ломало все проекты внезапно.',
            commands: ['include: project: platform/ci-templates', 'file: /node.yml'],
            result: 'Pipeline проекта получает jobs из общего шаблона.',
            verify: 'CI lint показывает итоговый merged YAML без ошибок.'
          },
          {
            title: 'Переопределить variables',
            text: 'В проекте остаются только специфичные значения: APP_NAME, APP_PORT, DOCKERFILE_PATH, DEPLOY_HOST, HEALTH_URL. Сам шаблон содержит общую логику test/build/deploy, а проект задает параметры.',
            commands: ['variables: APP_NAME: billing-api', 'variables: APP_PORT: "3000"'],
            result: 'Один шаблон работает для разных приложений.',
            verify: 'Для Node.js проекта подключен node template, для Python проекта - python template, общий deploy template не дублируется.'
          },
          {
            title: 'Разделить шаблоны по типам',
            text: 'Node.js template отвечает за npm ci, lint, test. Python template отвечает за pip install, flake8/ruff, pytest. Docker template отвечает за login/build/push. Deploy template отвечает за SSH или kubectl/helm. Такое разделение снижает дублирование и упрощает чтение.',
            commands: ['include: /node.yml', 'include: /docker-build.yml', 'include: /deploy-ssh.yml'],
            result: 'Проект собирает pipeline из готовых блоков.',
            verify: 'В проектном .gitlab-ci.yml остается короткий список include и variables.'
          }
        ],
        check: 'Готовый подход: несколько проектов используют общие CI-шаблоны, каждый проект переопределяет только variables, а обновление логики происходит через версионированный template repository.'
      }
    ]),

    code(
      '.gitlab-ci.yml: базовый pipeline',
      `stages:
  - test
  - build
  - deploy

variables:
  IMAGE_TAG: "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"

lint:python:
  stage: test
  image: python:3.12-alpine
  script:
    - pip install flake8
    - flake8 .
  rules:
    - exists:
        - requirements.txt

lint:node:
  stage: test
  image: node:22-alpine
  cache:
    key:
      files:
        - package-lock.json
    paths:
      - .npm/
  script:
    - npm ci --cache .npm --prefer-offline
    - npm run lint
    - npm test
  rules:
    - exists:
        - package.json

build:image:
  stage: build
  image: docker:27
  services:
    - docker:27-dind
  needs:
    - job: lint:node
      optional: true
    - job: lint:python
      optional: true
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$IMAGE_TAG" .
    - docker push "$IMAGE_TAG"
    - echo "IMAGE_TAG=$IMAGE_TAG" > build.env
  artifacts:
    reports:
      dotenv: build.env

deploy:dev:
  stage: deploy
  image: alpine:3.20
  needs:
    - build:image
  before_script:
    - apk add --no-cache openssh-client
    - eval "$(ssh-agent -s)"
    - echo "$SSH_PRIVATE_KEY" | tr -d '\\r' | ssh-add -
    - mkdir -p ~/.ssh
    - chmod 700 ~/.ssh
    - ssh-keyscan "$DEV_HOST" >> ~/.ssh/known_hosts
  script:
    - ssh "$DEV_USER@$DEV_HOST" "docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY"
    - ssh "$DEV_USER@$DEV_HOST" "docker pull $IMAGE_TAG"
    - ssh "$DEV_USER@$DEV_HOST" "docker rm -f app || true"
    - ssh "$DEV_USER@$DEV_HOST" "docker run -d --name app -p 80:3000 $IMAGE_TAG"
    - curl -fsS "$DEV_HEALTH_URL"
  environment:
    name: dev
    url: $DEV_HEALTH_URL
  rules:
    - if: '$CI_COMMIT_BRANCH == "dev"'`
    ),

    code(
      '.gitlab-ci.yml: dev, staging, production',
      `deploy:dev:
  stage: deploy
  environment:
    name: dev
    url: $DEV_URL
  rules:
    - if: '$CI_COMMIT_BRANCH == "dev"'

deploy:staging:
  stage: deploy
  environment:
    name: staging
    url: $STAGING_URL
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'

deploy:production:
  stage: deploy
  environment:
    name: production
    url: $PROD_URL
  when: manual
  allow_failure: false
  rules:
    - if: '$CI_COMMIT_TAG'`
    ),

    code(
      'include: общие шаблоны',
      `include:
  - project: platform/ci-templates
    ref: v1.4.0
    file:
      - /node.yml
      - /docker-build.yml
      - /deploy-ssh.yml

variables:
  APP_NAME: notes-api
  APP_PORT: "3000"
  DOCKERFILE_PATH: Dockerfile
  HEALTH_PATH: /health`
    ),

    table('Команды проверки CI/CD', [
      {
        command: 'curl -fsS https://dev.example.com/health',
        meaning: 'Проверяет, что окружение dev отвечает после деплоя.',
        example: 'Smoke check после deploy:dev.',
        note: 'Dev health',
        result: 'ok'
      },
      {
        command: 'ssh deploy@app-server "docker ps --filter name=app"',
        meaning: 'Показывает, какой контейнер приложения запущен на сервере.',
        example: 'Проверка результата SSH deploy.',
        note: 'Remote container',
        result: 'CONTAINER ID   IMAGE                                      STATUS\n7a91cd21b8aa   registry.gitlab.com/group/app:a1b2c3d     Up 18 seconds'
      },
      {
        command: 'ssh deploy@app-server "docker logs --tail=50 app"',
        meaning: 'Показывает последние логи приложения после релиза.',
        example: 'Диагностика падения deploy или health-check.',
        note: 'Remote logs',
        result: 'Listening on 0.0.0.0:3000\nGET /health 200'
      },
      {
        command: 'docker pull registry.gitlab.com/group/app:a1b2c3d',
        meaning: 'Проверяет, что image опубликован в registry и доступен для скачивания.',
        example: 'Проверка build:image и прав registry.',
        note: 'Registry pull',
        result: 'Status: Downloaded newer image for registry.gitlab.com/group/app:a1b2c3d'
      }
    ])
  ]
}
