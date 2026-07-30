import { callout, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'docker-images',
  title: 'Образы',
  summary: 'Image layers, registry, pull/push, tags, digest, history и размер образа.',
  blocks: [
    paragraph(
      'Что такое Docker image',
      'Образ - неизменяемый шаблон для запуска контейнера. Внутри лежит filesystem, зависимости, metadata, env, default command и слои. Контейнер создается из образа и получает отдельный writable layer поверх read-only слоев образа.'
    ),
    list('Оглавление образов', [
      {
        title: 'Слои',
        text: 'Каждая инструкция Dockerfile вроде RUN, COPY или ADD создает слой. Слои кешируются и переиспользуются между сборками. Если ранний слой изменился, все последующие слои пересобираются. Поэтому зависимости обычно копируются и устанавливаются раньше исходного кода.'
      },
      {
        title: 'Registry',
        text: 'Registry хранит образы: Docker Hub, GitHub Container Registry, GitLab Registry, Harbor, ECR, GCR, Yandex Container Registry. Pull скачивает образ из registry, push отправляет локальный образ в registry.'
      },
      {
        title: 'Тегирование',
        text: 'Tag - человекочитаемая метка образа: app:1.4.2, app:main, app:dev. latest - обычный тег, а не гарантия свежей версии. Для production лучше использовать явные версии или digest, чтобы deploy был воспроизводимым.'
      },
      {
        title: 'Digest',
        text: 'Digest - контентный идентификатор образа вида sha256:... В отличие от tag, digest указывает на конкретное содержимое. Это полезно для безопасного и повторяемого production-deploy.'
      },
      {
        title: 'Размер образа',
        text: 'Большой образ дольше скачивается, имеет больше зависимостей и большую поверхность атаки. Размер уменьшается через multi-stage build, .dockerignore, slim-base, удаление cache package manager и установку только runtime-зависимостей.'
      },
      {
        title: 'Dangling images',
        text: 'Dangling image - слой или образ без понятного tag, часто появляется после пересборок. Такие образы можно чистить, но перед удалением важно проверить, что они не нужны текущим контейнерам.'
      }
    ]),
    dataTable(
      'Что важно знать про образы',
      [
        { key: 'term', label: 'Понятие' },
        { key: 'meaning', label: 'Смысл' },
        { key: 'why', label: 'Зачем DevOps' }
      ],
      [
        {
          term: 'Image',
          meaning: 'Read-only шаблон со слоями, зависимостями и командой запуска.',
          why: 'Одинаковая упаковка приложения для local, CI, staging и production.'
        },
        {
          term: 'Layer',
          meaning: 'Часть filesystem, созданная инструкцией Dockerfile.',
          why: 'Влияет на кеш сборки, размер image и скорость CI.'
        },
        {
          term: 'Tag',
          meaning: 'Метка образа в формате repository:tag.',
          why: 'По tag выбирается версия для запуска и деплоя.'
        },
        {
          term: 'Digest',
          meaning: 'sha256-идентификатор конкретного содержимого image.',
          why: 'Фиксирует ровно тот artifact, который должен запускаться.'
        },
        {
          term: 'Registry',
          meaning: 'Хранилище образов.',
          why: 'CI публикует образы, серверы и Kubernetes скачивают их оттуда.'
        }
      ]
    ),
    table('Команды образов', [
      {
        command: 'docker build -t app:1.0.0 .',
        meaning: 'Собирает образ из Dockerfile и назначает tag.',
        example: 'После изменения Dockerfile или кода приложения.',
        note: 'Сборка образа',
        result: '#8 exporting to image\n#8 naming to docker.io/library/app:1.0.0\n#8 DONE 0.4s'
      },
      {
        command: 'docker images',
        meaning: 'Показывает локальные образы.',
        example: 'Проверка tag, image id, размера и даты создания.',
        note: 'Список образов',
        result: 'REPOSITORY   TAG     IMAGE ID      CREATED        SIZE\napp          1.0.0   a1b2c3d4e5f6  2 minutes ago  188MB'
      },
      {
        command: 'docker pull nginx:1.27-alpine',
        meaning: 'Скачивает образ из registry.',
        example: 'Перед локальным запуском готового образа.',
        note: 'Загрузка image',
        result: '1.27-alpine: Pulling from library/nginx\nDigest: sha256:9f...\nStatus: Downloaded newer image for nginx:1.27-alpine'
      },
      {
        command: 'docker tag app:1.0.0 registry.example.com/team/app:1.0.0',
        meaning: 'Создает дополнительный tag для того же image id.',
        example: 'Перед push в private registry.',
        note: 'Тегирование',
        result: 'REPOSITORY                      TAG     IMAGE ID\nregistry.example.com/team/app    1.0.0   a1b2c3d4e5f6'
      },
      {
        command: 'docker push registry.example.com/team/app:1.0.0',
        meaning: 'Отправляет образ в registry.',
        example: 'После успешной сборки в CI.',
        note: 'Публикация image',
        result: '1.0.0: pushed\ndigest: sha256:8d... size: 2412'
      },
      {
        command: 'docker history app:1.0.0',
        meaning: 'Показывает слои образа и их размер.',
        example: 'Поиск слоя, который раздувает image.',
        note: 'Слои image',
        result: 'IMAGE          CREATED BY                         SIZE\na1b2c3d4e5f6   CMD ["node" "server.js"]            0B\n<missing>      RUN npm ci                          92MB'
      },
      {
        command: 'docker image inspect app:1.0.0',
        meaning: 'Показывает metadata образа.',
        example: 'Проверка env, entrypoint, command, labels и digest.',
        note: 'Metadata',
        result: '"Architecture": "amd64"\n"Env": ["NODE_ENV=production"]\n"Cmd": ["node","server.js"]'
      }
    ]),
    callout(
      'Фокус',
      'Для production не полагаться на latest. Лучше публиковать образы с понятной версией, git sha или release tag, а критичные окружения закреплять digest.',
      'warning'
    )
  ]
}
