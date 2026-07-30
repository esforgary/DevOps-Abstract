import { code, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'docker-dockerfile',
  title: 'Dockerfile',
  summary: 'Сборка образов, слои, кеш и multi-stage.',
  blocks: [
    paragraph(
      'Главная идея',
      'Dockerfile должен собирать воспроизводимый образ: одинаковый результат на локальной машине, в CI и на сервере. Для junior+ важно понимать слои, кеш, размер образа и безопасность.'
    ),
    list('Оглавление Dockerfile', [
      {
        title: 'Минимальный base image',
        text: 'Base image — основа будущего образа. Чем он меньше и проще, тем меньше поверхность атаки, быстрее загрузка и меньше лишних пакетов. Часто выбирают alpine/slim-образы, но важно проверять совместимость: иногда slim лучше, чем alpine, если приложению нужны glibc-зависимости.'
      },
      {
        title: 'Порядок COPY/RUN',
        text: 'Docker кеширует слои. Поэтому сначала копируют lock-файлы зависимостей и выполняют install, а уже потом копируют исходники. Если поменялся только код, слой с зависимостями не пересобирается. Это ускоряет локальную сборку и CI.'
      },
      {
        title: 'Не запускать под root',
        text: 'Контейнер по умолчанию часто запускается от root, и это лишний риск. Лучше создать или использовать непривилегированного пользователя и запускать приложение от него. Даже если контейнер изолирован, root внутри контейнера может усилить последствия уязвимости или неправильного mount.'
      }
    ]),
    dataTable(
      'Основные директивы Dockerfile',
      [
        { key: 'directive', label: 'Директива' },
        { key: 'what', label: 'Что делает' },
        { key: 'example', label: 'Пример' },
        { key: 'note', label: 'Что помнить' }
      ],
      [
        {
          directive: 'FROM',
          what: 'Задает base image и начинает новый stage.',
          example: 'FROM node:22-alpine AS build',
          note: 'Версию лучше фиксировать явно, а не полагаться на latest.'
        },
        {
          directive: 'RUN',
          what: 'Выполняет команду во время сборки image и создает слой.',
          example: 'RUN npm ci',
          note: 'Для package manager cache лучше чистить в том же RUN.'
        },
        {
          directive: 'COPY',
          what: 'Копирует файлы из build context в image.',
          example: 'COPY package*.json ./',
          note: 'Предпочтительнее ADD, если не нужны auto-extract или URL.'
        },
        {
          directive: 'ADD',
          what: 'Копирует файлы, умеет распаковывать tar и работать с URL.',
          example: 'ADD app.tar.gz /app/',
          note: 'Использовать только когда нужны возможности ADD, иначе COPY проще и понятнее.'
        },
        {
          directive: 'WORKDIR',
          what: 'Задает рабочую директорию для следующих инструкций.',
          example: 'WORKDIR /app',
          note: 'Убирает хаос с cd и делает Dockerfile читабельнее.'
        },
        {
          directive: 'ENV',
          what: 'Задает переменную окружения внутри image/container.',
          example: 'ENV NODE_ENV=production',
          note: 'Не хранить секреты в ENV внутри образа.'
        },
        {
          directive: 'ARG',
          what: 'Задает переменную только на время сборки.',
          example: 'ARG APP_VERSION',
          note: 'ARG не предназначен для секретов: значение может попасть в history.'
        },
        {
          directive: 'EXPOSE',
          what: 'Документирует порт, который слушает приложение.',
          example: 'EXPOSE 3000',
          note: 'Не публикует порт на хост. Для этого нужен docker run -p или ports в Compose.'
        },
        {
          directive: 'CMD',
          what: 'Задает команду по умолчанию для контейнера.',
          example: 'CMD ["node", "server.js"]',
          note: 'Легко переопределяется аргументами docker run.'
        },
        {
          directive: 'ENTRYPOINT',
          what: 'Задает основной executable контейнера.',
          example: 'ENTRYPOINT ["docker-entrypoint.sh"]',
          note: 'Часто комбинируется с CMD как default arguments.'
        },
        {
          directive: 'USER',
          what: 'Переключает пользователя для запуска следующих команд и контейнера.',
          example: 'USER node',
          note: 'Для runtime лучше использовать непривилегированного пользователя.'
        }
      ]
    ),
    code(
      'Пример Dockerfile',
      'FROM node:22-alpine AS deps\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\n\nFROM node:22-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=deps /app/node_modules ./node_modules\nCOPY . .\nUSER node\nCMD ["node", "server.js"]'
    ),
    table('Команды сборки образа', [
      {
        command: 'docker build -t devops-notes:local .',
        meaning: 'Собирает образ из Dockerfile в текущей директории.',
        example: 'После изменения Dockerfile или зависимостей.',
        result: '#8 exporting to image\n#8 naming to docker.io/library/devops-notes:local\n#8 DONE 0.4s'
      },
      {
        command: 'docker image ls',
        meaning: 'Показывает локальные образы.',
        example: 'Проверить тег и размер собранного образа.',
        result: 'REPOSITORY     TAG     IMAGE ID      SIZE\ndevops-notes   local   a1b2c3d4e5f6  188MB'
      },
      {
        command: 'docker history devops-notes:local',
        meaning: 'Показывает слои образа.',
        example: 'Когда нужно понять, почему образ большой.',
        result: 'IMAGE          CREATED BY                         SIZE\na1b2c3d4e5f6   CMD ["node" "server.js"]            0B\n<missing>      COPY . .                            42MB'
      }
    ])
  ]
}
