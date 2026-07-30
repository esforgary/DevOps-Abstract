import { callout, code, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'docker-build',
  title: 'Сборка образов',
  summary: 'Тегирование, build context, слои, кеш, multi-stage, best practices и registry.',
  blocks: [
    paragraph(
      'Что входит в сборку',
      'Сборка Docker image - это не только Dockerfile. Важно понимать build context, .dockerignore, порядок слоев, кеширование, multi-stage build, тегирование и дальнейший путь образа в registry. В CI/CD типовой поток такой: pipeline собирает image, назначает tag, отправляет image в registry, а Kubernetes или сервер забирает оттуда конкретную версию.'
    ),
    list('Оглавление сборки образов', [
      {
        title: 'Тегирование',
        text: 'Образы нужно именовать так, чтобы было понятно, какая версия запущена. Хорошие tag: app:1.4.2, app:2026-07-26, app:git-a1b2c3d, app:main-123. latest не гарантирует свежесть и плохо подходит для production, потому что непонятно, какое содержимое реально будет запущено. Для строгой воспроизводимости используется digest.'
      },
      {
        title: 'Контекст сборки',
        text: 'Build context - набор файлов, который Docker CLI отправляет builder-у при docker build. Обычно это текущая директория в команде docker build -t app . Именно точка в конце означает context. В image могут попасть файлы из context, если они не исключены через .dockerignore. Большой context замедляет сборку и может случайно отправить secrets, node_modules, логи, .git или локальные артефакты.'
      },
      {
        title: 'Слои и кеширование',
        text: 'Docker кеширует слои. Если инструкция и файлы, от которых она зависит, не изменились, слой берется из кеша. Поэтому сначала копируются package-lock.json, go.mod, requirements.txt или другие lock-файлы, затем ставятся зависимости, и только потом копируется исходный код. Такой порядок ускоряет сборку и CI.'
      },
      {
        title: 'Multi-stage build',
        text: 'Multi-stage build использует несколько FROM. В build-stage ставятся компиляторы, SDK и dev-зависимости, собирается artifact. В runtime-stage копируется только готовый результат. Итоговый образ становится меньше, безопаснее и чище: в production не попадают build tools, source cache и временные файлы.'
      },
      {
        title: 'Best practices',
        text: 'Лучшие практики Dockerfile сводятся к воспроизводимости, минимальному размеру, безопасности и понятной диагностике. Хороший образ быстро собирается, не содержит секретов, запускается от непривилегированного пользователя, имеет понятный tag и одинаково работает локально, в CI и в production.'
      },
      {
        title: 'Registry',
        text: 'Registry - связующее звено между сборкой и деплоем. CI собирает образ, логинится в registry, пушит image с tag/digest, а дальше сервер, Compose, Kubernetes Deployment или Helm chart используют эту ссылку. Понимание registry, тегирования и версионирования образов превращает отдельные знания Docker в нормальный DevOps-процесс.'
      }
    ]),
    dataTable(
      'Build context и .dockerignore',
      [
        { key: 'piece', label: 'Часть' },
        { key: 'meaning', label: 'Что означает' },
        { key: 'risk', label: 'Риск' },
        { key: 'fix', label: 'Как правильно' }
      ],
      [
        {
          piece: 'docker build -t app .',
          meaning: 'Точка в конце - build context, то есть директория, доступная сборке.',
          risk: 'В context могут попасть лишние файлы и замедлить сборку.',
          fix: 'Держать Dockerfile рядом с нужными файлами или явно указывать context.'
        },
        {
          piece: '.dockerignore',
          meaning: 'Файл исключений из build context.',
          risk: 'Без него можно отправить .git, node_modules, .env, логи и secrets.',
          fix: 'Исключать .git, node_modules, dist, logs, .env, coverage, временные файлы.'
        },
        {
          piece: 'COPY . .',
          meaning: 'Копирует весь неигнорируемый context внутрь image.',
          risk: 'Слишком широкий COPY ломает кеш и тащит мусор.',
          fix: 'Сначала копировать lock-файлы, затем зависимости, потом исходники.'
        },
        {
          piece: 'Secrets',
          meaning: 'Токены, ключи, пароли и приватные конфиги.',
          risk: 'Секрет может навсегда попасть в слой image и registry.',
          fix: 'Не копировать секреты. Использовать runtime env, secret manager или BuildKit secrets.'
        }
      ]
    ),
    dataTable(
      '13 best practices Dockerfile',
      [
        { key: 'rule', label: 'Правило' },
        { key: 'why', label: 'Зачем' }
      ],
      [
        {
          rule: '1. Фиксировать base image по версии',
          why: 'Сборка остается предсказуемой, а обновления base image становятся осознанным действием.'
        },
        {
          rule: '2. Использовать минимальный runtime image',
          why: 'Меньше размер, быстрее pull, меньше лишних пакетов и уязвимостей.'
        },
        {
          rule: '3. Настраивать .dockerignore',
          why: 'В image и build context не попадают .git, node_modules, secrets, логи и временные файлы.'
        },
        {
          rule: '4. Копировать lock-файлы отдельно',
          why: 'Слой установки зависимостей кешируется и не пересобирается при каждом изменении исходников.'
        },
        {
          rule: '5. Объединять связанные RUN',
          why: 'Меньше слоев и меньше мусора от package manager cache.'
        },
        {
          rule: '6. Не хранить секреты в image',
          why: 'Секреты видны через history/inspect и могут утечь в registry.'
        },
        {
          rule: '7. Запускать приложение не от root',
          why: 'Снижается ущерб при уязвимости приложения или опасном mount.'
        },
        {
          rule: '8. Использовать multi-stage build',
          why: 'Build tools остаются в builder-stage, runtime image содержит только нужный artifact.'
        },
        {
          rule: '9. Указывать CMD/ENTRYPOINT в exec-form',
          why: 'Сигналы SIGTERM/SIGINT корректнее доходят до процесса, легче завершать контейнер.'
        },
        {
          rule: '10. Не запускать несколько независимых сервисов в одном контейнере',
          why: 'Один контейнер - один основной процесс. Логи, health и lifecycle остаются понятными.'
        },
        {
          rule: '11. Добавлять healthcheck там, где он нужен',
          why: 'Оркестратор или Compose понимает, что процесс жив не только формально, но и обслуживает запросы.'
        },
        {
          rule: '12. Подписывать image labels',
          why: 'В metadata можно хранить source repo, commit sha, maintainer и версию сборки.'
        },
        {
          rule: '13. Сканировать образы',
          why: 'Trivy, Grype, Docker Scout или registry scanner находят известные CVE до деплоя.'
        }
      ]
    ),
    code(
      'Пример .dockerignore',
      `.git
node_modules
dist
coverage
*.log
.env
.env.*
Dockerfile*
docker-compose*.yml
README.md`
    ),
    code(
      'Пример multi-stage Dockerfile',
      `FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]`
    ),
    table('Команды сборки и публикации', [
      {
        command: 'docker build -t registry.example.com/team/app:git-a1b2c3d .',
        meaning: 'Собирает image с tag, который связан с git commit.',
        example: 'CI-сборка после прохождения тестов.',
        note: 'Build with tag',
        result: '#10 exporting to image\n#10 naming to registry.example.com/team/app:git-a1b2c3d\n#10 DONE 0.5s'
      },
      {
        command: 'docker build --no-cache -t app:debug .',
        meaning: 'Собирает image без использования кеша.',
        example: 'Проверка, что проблема не спрятана в старом cached layer.',
        note: 'No cache build',
        result: '#1 [internal] load build definition from Dockerfile\n#12 DONE 18.2s'
      },
      {
        command: 'docker buildx build --platform linux/amd64,linux/arm64 -t registry.example.com/team/app:1.0.0 --push .',
        meaning: 'Собирает multi-arch image и сразу отправляет его в registry.',
        example: 'Публикация образа для разных архитектур серверов.',
        note: 'Multi-arch publish',
        result: 'exporting manifest list sha256:1f...\npushing layers\nDONE'
      },
      {
        command: 'docker login registry.example.com',
        meaning: 'Авторизуется в private registry.',
        example: 'Перед docker push или docker pull приватного image.',
        note: 'Registry auth',
        result: 'Login Succeeded'
      },
      {
        command: 'docker push registry.example.com/team/app:git-a1b2c3d',
        meaning: 'Публикует собранный image в registry.',
        example: 'Финальный шаг CI перед деплоем.',
        note: 'Push image',
        result: 'git-a1b2c3d: pushed\ndigest: sha256:8d... size: 2412'
      },
      {
        command: 'docker image inspect registry.example.com/team/app:git-a1b2c3d',
        meaning: 'Показывает metadata, labels, env, cmd и digest.',
        example: 'Проверка, что image содержит ожидаемую версию.',
        note: 'Inspect image',
        result: '"RepoDigests": ["registry.example.com/team/app@sha256:8d..."]'
      }
    ]),
    callout(
      'Связка с CI/CD',
      'Нормальная цепочка: тесты проходят -> docker build собирает image -> image получает tag версии или git sha -> docker push отправляет его в registry -> deploy берет именно этот tag или digest. Так понятно, какой код запущен и как откатиться.',
      'success'
    )
  ]
}
