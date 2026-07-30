import { code, practiceGuide, table } from '../helpers'

export default {
  id: 'docker-practice',
  title: 'Практика',
  summary: 'Контейнеризировать приложение, перенести в Compose, поднять Nginx, monitoring stack и безопасно экспериментировать.',
  blocks: [
    practiceGuide('Docker-процессы от А до Я', [
      {
        title: 'Развернуть приложение',
        goal: 'Приложение из Linux-практики обернуть в Docker image, запустить container и проверить, что сервис работает корректно.',
        steps: [
          {
            title: 'Подготовить приложение',
            text: 'Взять простое приложение, которое уже запускалось в Linux-практике: Node.js, Python HTTP server или любой backend с endpoint /health. В корне проекта должны быть исходники, файл зависимостей и команда запуска.',
            commands: ['ls -la', 'curl http://127.0.0.1:3000/health'],
            result: 'Приложение запускается без Docker и отвечает на health-check.',
            verify: 'Если локальный запуск не работает, контейнеризация только спрячет исходную проблему.'
          },
          {
            title: 'Добавить Dockerfile',
            text: 'Описать base image, рабочую директорию, установку зависимостей, копирование исходников, непривилегированного пользователя и команду запуска. Сначала нужен простой рабочий Dockerfile, затем можно улучшать его multi-stage build.',
            commands: ['nano Dockerfile', 'nano .dockerignore'],
            result: 'В проекте есть Dockerfile и .dockerignore.',
            verify: 'В .dockerignore исключены .git, node_modules, .env, logs, coverage и временные файлы.'
          },
          {
            title: 'Собрать image',
            text: 'Собрать образ с понятным tag. Для учебного проекта удобно использовать app:local, для CI - git sha или номер версии.',
            commands: ['docker build -t devops-app:local .', 'docker images devops-app'],
            result: 'Локально появился image devops-app:local.',
            verify: 'docker images показывает tag и размер образа.'
          },
          {
            title: 'Запустить container',
            text: 'Запустить контейнер в фоне, назначить имя, пробросить порт хоста в порт приложения и передать нужные переменные окружения.',
            commands: [
              'docker run -d --name devops-app -p 8080:3000 -e NODE_ENV=production devops-app:local',
              'docker ps'
            ],
            result: 'Контейнер находится в состоянии Up, порт 8080 на хосте ведет в порт 3000 контейнера.',
            verify: 'docker ps показывает 0.0.0.0:8080->3000/tcp.'
          },
          {
            title: 'Проверить работу',
            text: 'Проверить HTTP-ответ, логи, env, сеть и процесс внутри контейнера. Это доказывает, что приложение действительно работает в контейнере, а не просто формально запущено.',
            commands: [
              'curl -I http://127.0.0.1:8080/health',
              'docker logs devops-app',
              'docker exec devops-app printenv NODE_ENV',
              'docker inspect devops-app'
            ],
            result: 'Health-check возвращает 200, в логах нет ошибок, env передан, inspect показывает ожидаемые ports/env/network.',
            verify: 'Если curl не отвечает, проверить docker logs, docker ps -a, порт приложения внутри контейнера и bind-address 0.0.0.0.'
          }
        ],
        check: 'Сценарий завершен, если image собран, container запущен, приложение доступно через порт хоста, logs чистые, а ошибка при падении диагностируется через ps/logs/inspect.'
      },
      {
        title: 'Перенести в Compose',
        goal: 'То же приложение описать в compose.yml вместе с базой, cache и Nginx, чтобы весь стенд поднимался одной командой.',
        steps: [
          {
            title: 'Описать services',
            text: 'В compose.yml добавить app, postgres, redis и nginx. App собирается из Dockerfile, postgres хранит данные в volume, redis доступен только внутри сети, nginx публикует наружу один порт.',
            commands: ['nano compose.yml'],
            result: 'Файл compose.yml содержит services: app, postgres, redis, nginx.',
            verify: 'Наружу опубликован только nginx или app, а postgres/redis не торчат без необходимости.'
          },
          {
            title: 'Настроить environment и volumes',
            text: 'Переменные DATABASE_URL и REDIS_URL должны указывать на имена сервисов Compose: postgres и redis. Данные базы нужно вынести в named volume.',
            commands: ['docker compose config'],
            result: 'Compose показывает итоговый YAML без синтаксических ошибок.',
            verify: 'DATABASE_URL содержит host postgres, а не localhost.'
          },
          {
            title: 'Добавить healthcheck',
            text: 'Для базы использовать pg_isready, для приложения - HTTP /health. depends_on с condition: service_healthy помогает app стартовать после готовности базы, но приложение все равно должно иметь retry.',
            commands: ['docker compose up -d --build', 'docker compose ps'],
            result: 'Сервисы находятся в running или healthy.',
            verify: 'docker compose ps показывает app и postgres в healthy-состоянии.'
          },
          {
            title: 'Проверить связность',
            text: 'Из контейнера app проверить DNS-имена postgres и redis, затем проверить HTTP-доступ через nginx с хоста.',
            commands: [
              'docker compose exec app sh',
              'getent hosts postgres',
              'getent hosts redis',
              'curl -I http://127.0.0.1:8080/health'
            ],
            result: 'DNS Compose работает, app видит зависимости по service name, nginx отдает ответ наружу.',
            verify: 'Если app пытается идти в localhost:5432, строка подключения задана неправильно.'
          },
          {
            title: 'Проверить остановку и повторный старт',
            text: 'Остановить стек без удаления volume, поднять снова и убедиться, что данные базы не исчезли. down -v использовать только для полного сброса учебного стенда.',
            commands: ['docker compose down', 'docker compose up -d', 'docker compose logs --tail=50 app'],
            result: 'Стек поднимается повторно, база сохраняет данные в volume.',
            verify: 'docker volume ls показывает volume проекта.'
          }
        ],
        check: 'Сценарий завершен, если весь стек поднимается через docker compose up -d --build, сервисы healthy, приложение открывается через nginx, а база сохраняет состояние в volume.'
      },
      {
        title: 'Поднять Nginx',
        goal: 'Запустить Nginx в контейнере с собственным nginx.conf через bind mount, отдавать статику и проксировать запросы в приложение.',
        steps: [
          {
            title: 'Подготовить директории',
            text: 'Создать директорию для статических файлов и отдельный nginx.conf. Bind mount связывает файл на хосте с файлом внутри контейнера, поэтому конфиг можно менять локально и перечитывать Nginx.',
            commands: ['mkdir -p nginx public', 'nano public/index.html', 'nano nginx/default.conf'],
            result: 'Есть public/index.html и nginx/default.conf.',
            verify: 'Файл конфига лежит на хосте и будет примонтирован read-only.'
          },
          {
            title: 'Описать server block',
            text: 'В nginx.conf указать listen 80, root для статики, location / для файлов и location /api для proxy_pass в backend. Если backend в Compose, upstream указывается по имени сервиса app:3000.',
            commands: ['nginx -t'],
            result: 'Конфиг содержит server, location / и location /api.',
            verify: 'proxy_pass указывает на правильный host:port приложения.'
          },
          {
            title: 'Запустить Nginx с bind mount',
            text: 'Запустить контейнер nginx, примонтировать конфиг и статику, пробросить порт 8080 хоста в 80 контейнера.',
            commands: [
              'docker run -d --name web -p 8080:80 -v ${PWD}/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro -v ${PWD}/public:/usr/share/nginx/html:ro nginx:1.27-alpine',
              'docker ps'
            ],
            result: 'Контейнер web запущен, порт 8080 опубликован.',
            verify: 'docker port web показывает 80/tcp -> 0.0.0.0:8080.'
          },
          {
            title: 'Проверить статику и proxy',
            text: 'Проверить отдачу index.html, заголовки ответа, access log и error log. Если настроен proxy, отдельно проверить /api/health.',
            commands: [
              'curl -I http://127.0.0.1:8080',
              'curl -I http://127.0.0.1:8080/api/health',
              'docker logs web'
            ],
            result: 'Nginx отдает HTTP 200 для статики и проксирует /api в backend.',
            verify: 'Если 502, проверить доступность upstream app:3000 и имя сети Docker.'
          },
          {
            title: 'Перечитать конфиг',
            text: 'После изменения nginx/default.conf перечитать конфиг внутри контейнера без полного пересоздания контейнера.',
            commands: ['docker exec web nginx -t', 'docker exec web nginx -s reload'],
            result: 'Nginx принял новый конфиг и продолжил обслуживать запросы.',
            verify: 'nginx -t внутри контейнера должен быть successful до reload.'
          }
        ],
        check: 'Сценарий завершен, если Nginx запущен из контейнера, конфиг и статика примонтированы через bind mount, порт проброшен, а static/proxy ответы проверены через curl и logs.'
      },
      {
        title: 'Поднять monitoring stack',
        goal: 'Собрать Compose-стек Prometheus + Grafana + Node Exporter + cAdvisor, чтобы видеть метрики хоста и контейнеров.',
        steps: [
          {
            title: 'Подготовить compose profile',
            text: 'В compose.yml добавить services prometheus, grafana, node-exporter и cadvisor. Удобно вынести их в profile monitoring, чтобы базовый стек поднимался отдельно от мониторинга.',
            commands: ['nano compose.yml', 'docker compose config'],
            result: 'Compose содержит monitoring-сервисы и проходит config-проверку.',
            verify: 'prometheus.yml примонтирован в Prometheus read-only.'
          },
          {
            title: 'Настроить Prometheus scrape',
            text: 'В prometheus.yml добавить scrape_configs для node-exporter:9100, cadvisor:8080 и app, если приложение отдает /metrics. Prometheus должен ходить по именам сервисов внутри сети Compose.',
            commands: ['nano prometheus.yml'],
            result: 'Prometheus знает targets node-exporter, cadvisor и app.',
            verify: 'В targets не должно быть localhost для соседних контейнеров.'
          },
          {
            title: 'Запустить monitoring profile',
            text: 'Поднять мониторинг одной командой. Grafana открыть через порт 3001, Prometheus через 9090, cAdvisor через 8081 при необходимости.',
            commands: ['docker compose --profile monitoring up -d', 'docker compose ps'],
            result: 'Prometheus, Grafana, Node Exporter и cAdvisor запущены.',
            verify: 'docker compose ps показывает running/healthy для monitoring-сервисов.'
          },
          {
            title: 'Проверить targets Prometheus',
            text: 'Открыть Prometheus UI или запросить API targets. Все scrape targets должны быть UP. Если target DOWN, проверяется имя сервиса, порт, сеть Compose и путь metrics.',
            commands: ['curl http://127.0.0.1:9090/api/v1/targets'],
            result: 'Targets node-exporter, cadvisor и app находятся в state UP.',
            verify: 'Если target DOWN, docker compose logs prometheus обычно показывает причину.'
          },
          {
            title: 'Добавить dashboard в Grafana',
            text: 'В Grafana добавить Prometheus как data source, импортировать Node Exporter Full dashboard и cAdvisor/container dashboard. Это дает обзор CPU, RAM, disk, network и контейнерных метрик.',
            commands: ['curl -I http://127.0.0.1:3001'],
            result: 'Grafana открывается, Prometheus data source работает, dashboards показывают метрики.',
            verify: 'На dashboard видны node_cpu_seconds_total, node_memory_* и container_* метрики.'
          }
        ],
        check: 'Сценарий завершен, если Prometheus видит targets UP, Grafana рисует dashboards, Node Exporter отдает метрики хоста, а cAdvisor показывает метрики контейнеров.'
      },
      {
        title: 'Экспериментировать',
        goal: 'Использовать Docker как безопасную песочницу: быстро поднимать, ломать, проверять и разбирать поведение сервисов.',
        steps: [
          {
            title: 'Сделать отдельный sandbox',
            text: 'Для экспериментов использовать отдельную папку и отдельное имя Compose-проекта. Это защищает основные контейнеры, сети и volumes от случайного удаления.',
            commands: ['mkdir docker-lab', 'cd docker-lab', 'docker compose -p docker-lab ps'],
            result: 'Эксперименты отделены от основного проекта.',
            verify: 'Имена контейнеров начинаются с docker-lab.'
          },
          {
            title: 'Ломать по одному условию',
            text: 'Менять только один фактор за раз: неправильный порт, неверный env, отсутствующий volume, закрытая сеть, другой command, маленький memory limit. Так причина поломки остается понятной.',
            commands: ['docker compose logs --tail=50 app', 'docker inspect app'],
            result: 'Каждая поломка связывается с конкретной причиной и командой диагностики.',
            verify: 'После эксперимента должно быть понятно, какой симптом виден в ps/logs/inspect/curl.'
          },
          {
            title: 'Проверять сетевые гипотезы',
            text: 'Создавать отдельные bridge-сети, запускать контейнеры в одной и разных сетях, проверять DNS, localhost, published ports и доступность backend-а.',
            commands: [
              'docker network create lab-net',
              'docker run -d --name nginx-a --network lab-net nginx:alpine',
              'docker run --rm --network lab-net curlimages/curl curl -I http://nginx-a'
            ],
            result: 'Появляется практическое понимание Docker DNS, network namespace и published ports.',
            verify: 'Контейнер в той же сети резолвит nginx-a по имени.'
          },
          {
            title: 'Фиксировать выводы',
            text: 'После каждого эксперимента записывать симптом, команду диагностики, причину и исправление. Для генерации идей можно использовать AI: просить сценарии поломок, но проверять их руками через Docker.',
            commands: ['nano docker-lab-notes.md'],
            result: 'Появляется личная база ошибок и решений.',
            verify: 'Запись должна отвечать на вопросы: что сломалось, как обнаружено, почему произошло, как исправлено.'
          }
        ],
        check: 'Сценарий завершен, если Docker используется как лаборатория: стек можно быстро поднять, сломать, восстановить и объяснить результат командами диагностики.'
      }
    ]),
    code(
      'nginx/default.conf',
      `server {
  listen 80;
  server_name _;

  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api/ {
    proxy_pass http://app:3000/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}`
    ),
    code(
      'prometheus.yml',
      `global:
  scrape_interval: 15s

scrape_configs:
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]

  - job_name: containers
    static_configs:
      - targets: ["cadvisor:8080"]

  - job_name: app
    metrics_path: /metrics
    static_configs:
      - targets: ["app:3000"]`
    ),
    table('Команды практики Docker', [
      {
        command: 'docker build -t devops-app:local .',
        meaning: 'Собирает image приложения из Dockerfile.',
        example: 'После добавления Dockerfile и .dockerignore.',
        note: 'Build app image',
        result: '#8 exporting to image\n#8 naming to docker.io/library/devops-app:local\n#8 DONE 0.4s'
      },
      {
        command: 'docker run -d --name devops-app -p 8080:3000 devops-app:local',
        meaning: 'Запускает приложение в контейнере и публикует порт.',
        example: 'Проверка приложения без Compose.',
        note: 'Run app',
        result: '91a2b4c7d8e9'
      },
      {
        command: 'docker compose up -d --build',
        meaning: 'Собирает images и поднимает весь Compose-стек.',
        example: 'Запуск app + db + cache + nginx.',
        note: 'Compose stack',
        result: 'Container devops-postgres-1 Started\nContainer devops-redis-1 Started\nContainer devops-app-1 Started\nContainer devops-nginx-1 Started'
      },
      {
        command: 'docker run -d --name web -p 8080:80 -v ${PWD}/nginx/default.conf:/etc/nginx/conf.d/default.conf:ro nginx:1.27-alpine',
        meaning: 'Поднимает Nginx с конфигом через bind mount.',
        example: 'Проверка собственной конфигурации Nginx в контейнере.',
        note: 'Nginx bind mount',
        result: 'web\n80/tcp -> 0.0.0.0:8080'
      },
      {
        command: 'docker compose --profile monitoring up -d',
        meaning: 'Поднимает Prometheus, Grafana, Node Exporter и cAdvisor.',
        example: 'Запуск monitoring stack рядом с приложением.',
        note: 'Monitoring profile',
        result: 'Container devops-prometheus-1 Started\nContainer devops-grafana-1 Started\nContainer devops-node-exporter-1 Started\nContainer devops-cadvisor-1 Started'
      }
    ])
  ]
}
