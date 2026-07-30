import { dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'docker-containers',
  title: 'Контейнеры',
  summary: 'Docker Daemon, Docker Client, Docker API, lifecycle, logs, exec, ps и inspect.',
  blocks: [
    paragraph(
      'Архитектура Docker',
      'Docker работает по client-server модели. Docker Client - CLI, через который отправляются команды. Docker API - интерфейс общения клиента и демона. Docker Daemon - главный процесс на хосте, который управляет образами, контейнерами, сетями, volumes и обращается к container runtime.'
    ),
    dataTable(
      'Архитектура',
      [
        { key: 'part', label: 'Часть' },
        { key: 'role', label: 'Роль' },
        { key: 'example', label: 'Как проявляется' }
      ],
      [
        {
          part: 'Docker Client (CLI)',
          role: 'Командная строка docker.',
          example: 'docker run, docker build, docker logs отправляют запросы в Docker API.'
        },
        {
          part: 'Docker API',
          role: 'HTTP API для управления Docker.',
          example: 'CLI, SDK и CI-инструменты могут управлять Docker через API/socket.'
        },
        {
          part: 'Docker Daemon',
          role: 'Фоновый процесс dockerd, который выполняет операции.',
          example: 'Скачивает images, создает containers, networks, volumes и вызывает runtime.'
        },
        {
          part: 'containerd/runc',
          role: 'Низкоуровневый runtime контейнеров.',
          example: 'Создает namespaces/cgroups и запускает процесс контейнера.'
        }
      ]
    ),
    list('Оглавление контейнеров', [
      {
        title: 'Lifecycle',
        text: 'Контейнер проходит состояния created, running, paused, exited, removed. docker run создает и запускает контейнер, docker stop отправляет SIGTERM и затем SIGKILL по timeout, docker rm удаляет остановленный контейнер.'
      },
      {
        title: 'Главный процесс',
        text: 'Контейнер живет, пока жив его PID 1. Если основная команда завершилась, контейнер становится exited. Поэтому сервис должен запускаться foreground-процессом, а не уходить в background.'
      },
      {
        title: 'Writable layer',
        text: 'Все изменения filesystem внутри контейнера пишутся во временный writable layer. При удалении контейнера этот слой исчезает. Для данных нужны volumes или bind mounts.'
      },
      {
        title: 'Порты',
        text: 'EXPOSE в Dockerfile только документирует порт. Чтобы порт стал доступен с хоста, нужен publish через -p HOST_PORT:CONTAINER_PORT или настройка ports в Compose.'
      },
      {
        title: 'Переменные окружения',
        text: 'Env передают настройки приложения: DSN базы, режим запуска, URL зависимостей. Секреты не стоит хранить в образе, потому что image можно скачать и inspect-нуть.'
      }
    ]),
    table('Команды контейнеров', [
      {
        command: 'docker run -d --name app -p 8080:3000 app:1.0.0',
        meaning: 'Создает и запускает контейнер в фоне.',
        example: 'Запуск web-приложения с публикацией порта.',
        note: 'Запуск контейнера',
        result: '91a2b4c7d8e9'
      },
      {
        command: 'docker ps',
        meaning: 'Показывает запущенные контейнеры.',
        example: 'Проверка статуса, портов и имени контейнера.',
        note: 'Running containers',
        result: 'CONTAINER ID IMAGE     STATUS        PORTS\n91a2b4c      app:1.0.0 Up 2 minutes  0.0.0.0:8080->3000/tcp'
      },
      {
        command: 'docker ps -a',
        meaning: 'Показывает все контейнеры, включая остановленные.',
        example: 'Поиск контейнера, который сразу завершился.',
        note: 'All containers',
        result: 'CONTAINER ID IMAGE     STATUS                    NAMES\n91a2b4c      app:1.0.0 Exited (1) 10 seconds ago app'
      },
      {
        command: 'docker logs app',
        meaning: 'Показывает stdout/stderr контейнера.',
        example: 'Диагностика падения приложения или ошибки старта.',
        note: 'Logs',
        result: 'Server listening on 0.0.0.0:3000\nGET /health 200 3ms'
      },
      {
        command: 'docker exec -it app sh',
        meaning: 'Запускает команду внутри работающего контейнера.',
        example: 'Проверка файлов, env, DNS или сетевого доступа изнутри контейнера.',
        note: 'Exec shell',
        result: '/app $ printenv NODE_ENV\nproduction'
      },
      {
        command: 'docker inspect app',
        meaning: 'Показывает полную конфигурацию контейнера.',
        example: 'Проверка env, mounts, networks, command, entrypoint и healthcheck.',
        note: 'Inspect',
        result: '"IPAddress": "172.17.0.2"\n"RestartPolicy": {"Name": "unless-stopped"}'
      },
      {
        command: 'docker stop app',
        meaning: 'Останавливает контейнер.',
        example: 'Нормальная остановка перед удалением или пересозданием.',
        note: 'Stop',
        result: 'app'
      },
      {
        command: 'docker stats app',
        meaning: 'Показывает CPU, memory, network и block IO контейнера.',
        example: 'Быстрая проверка потребления ресурсов.',
        note: 'Runtime metrics',
        result: 'NAME CPU % MEM USAGE / LIMIT NET I/O\napp  2.1%  128MiB / 1GiB     4.2MB / 1.1MB'
      }
    ])
  ]
}
