import { callout, code, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'docker-compose',
  title: 'Compose',
  summary: 'Локальные окружения из нескольких сервисов.',
  blocks: [
    paragraph(
      'Зачем Compose',
      'Docker Compose - инструмент для запуска нескольких контейнеров одной декларацией и одной командой. В реальном приложении редко бывает один контейнер: минимум есть app и база данных, чаще добавляются cache, nginx/reverse proxy, очередь, worker, мониторинг и локальные сервисы для разработки. Compose описывает связи между ними в YAML и поднимает весь стек через docker compose up.'
    ),
    list('Оглавление Docker Compose', [
      {
        title: 'service',
        text: 'Service в Compose — описание одного контейнерного сервиса: app, postgres, redis, nginx. Внутри задают image или build, ports, volumes, environment, depends_on и healthcheck. Сервисы в одном compose-проекте видят друг друга по имени, например app может подключаться к postgres:5432.'
      },
      {
        title: 'volume',
        text: 'Volume — постоянное хранилище данных вне writable layer контейнера. Если контейнер базы удалить и создать заново, данные в volume останутся. На собеседовании важно сказать, что stateful-данные нельзя хранить только внутри контейнера, иначе они исчезнут при пересоздании.'
      },
      {
        title: 'network',
        text: 'Network — внутренняя сеть compose-проекта. Compose автоматически создает сеть, где сервисы обращаются друг к другу по DNS-имени сервиса. Это значит, что внутри app нужно использовать postgres:5432, а не localhost, потому что localhost внутри контейнера указывает на сам контейнер.'
      },
      {
        title: 'depends_on и healthcheck',
        text: 'depends_on задает порядок старта контейнеров, но сам по себе не гарантирует готовность базы или кеша. Для надежности добавляется healthcheck, а приложение должно уметь ретраить подключение к зависимостям.'
      },
      {
        title: 'environment и env_file',
        text: 'environment задает переменные окружения прямо в compose.yml, env_file подключает файл с переменными. Секреты для production не стоит хранить в compose.yml, но для локальной разработки .env часто используется как удобная настройка.'
      },
      {
        title: 'ports и expose',
        text: 'ports публикует порт контейнера на хост, например 8080:80. expose только документирует и открывает порт внутри compose-сети. Обычно наружу публикуется только nginx или app, а postgres/redis остаются доступными только внутри сети Compose.'
      },
      {
        title: 'profiles',
        text: 'Profiles позволяют включать дополнительные сервисы только по необходимости: monitoring, debug-tools, adminer, mailhog. Это сохраняет базовый стек легким.'
      }
    ]),
    dataTable(
      'Типовой стек Compose',
      [
        { key: 'service', label: 'Сервис' },
        { key: 'role', label: 'Роль' },
        { key: 'important', label: 'Что настроить' }
      ],
      [
        {
          service: 'app',
          role: 'Основное приложение или API.',
          important: 'build/image, environment, depends_on, healthcheck, logs, restart policy.'
        },
        {
          service: 'postgres/mysql',
          role: 'База данных.',
          important: 'volume для данных, credentials, healthcheck, port только при необходимости.'
        },
        {
          service: 'redis',
          role: 'Cache, sessions, queue broker или rate limit storage.',
          important: 'volume при необходимости, password, internal network, healthcheck.'
        },
        {
          service: 'nginx',
          role: 'Reverse proxy, TLS termination, статика, единая точка входа.',
          important: 'ports 80/443, config mount, upstream app, logs.'
        },
        {
          service: 'worker',
          role: 'Фоновые задачи и очереди.',
          important: 'Та же image, другая command, доступ к DB/cache/queue.'
        },
        {
          service: 'prometheus/grafana',
          role: 'Локальный мониторинг и dashboards.',
          important: 'profiles, config mounts, scrape targets, volumes для dashboards.'
        }
      ]
    ),
    code(
      'Пример compose.yml для реального локального стека',
      `services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    environment:
      NODE_ENV: development
      DATABASE_URL: postgres://app:dev@postgres:5432/app
      REDIS_URL: redis://redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    expose:
      - "3000"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/health"]
      interval: 10s
      timeout: 3s
      retries: 5

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: app
      POSTGRES_PASSWORD: dev
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app"]
      interval: 10s
      timeout: 3s
      retries: 5

  redis:
    image: redis:7-alpine
    expose:
      - "6379"

  nginx:
    image: nginx:1.27-alpine
    ports:
      - "8080:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - app

  prometheus:
    image: prom/prometheus
    profiles: ["monitoring"]
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro

volumes:
  pgdata:`
    ),
    table('Команды Compose', [
      {
        command: 'docker compose up -d',
        meaning: 'Запускает сервисы в фоне.',
        example: 'Поднять локальное окружение проекта.',
        result: 'Container devops-postgres-1  Started\nContainer devops-app-1       Started'
      },
      {
        command: 'docker compose ps',
        meaning: 'Показывает состояние сервисов Compose.',
        example: 'Проверка, какие контейнеры running, unhealthy или exited.',
        note: 'Статус стека',
        result: 'NAME                 SERVICE    STATUS              PORTS\ndevops-app-1         app        running (healthy)\ndevops-postgres-1    postgres   running (healthy)\ndevops-nginx-1       nginx      running             0.0.0.0:8080->80/tcp'
      },
      {
        command: 'docker compose logs -f app',
        meaning: 'Показывает логи выбранного сервиса.',
        example: 'Когда приложение не стартует или падает.',
        result: 'app-1  | Server started on port 3000\napp-1  | GET /health 200'
      },
      {
        command: 'docker compose exec app sh',
        meaning: 'Открывает shell внутри сервиса app.',
        example: 'Проверка env, DNS до postgres/redis и файлов приложения.',
        note: 'Shell в сервисе',
        result: '/app $ printenv DATABASE_URL\npostgres://app:dev@postgres:5432/app'
      },
      {
        command: 'docker compose up -d --build',
        meaning: 'Пересобирает image и поднимает стек.',
        example: 'После изменения Dockerfile или зависимостей приложения.',
        note: 'Rebuild stack',
        result: 'Building app\nContainer devops-app-1 Recreated\nContainer devops-app-1 Started'
      },
      {
        command: 'docker compose --profile monitoring up -d',
        meaning: 'Поднимает стек вместе с сервисами выбранного profile.',
        example: 'Запуск Prometheus/Grafana только при необходимости.',
        note: 'Profiles',
        result: 'Container devops-prometheus-1 Started'
      },
      {
        command: 'docker compose down',
        meaning: 'Останавливает и удаляет контейнеры сети Compose.',
        example: 'Когда окружение больше не нужно.',
        result: 'Container devops-app-1       Removed\nContainer devops-postgres-1  Removed\nNetwork devops_default       Removed'
      },
      {
        command: 'docker compose down -v',
        meaning: 'Останавливает стек и удаляет volumes.',
        example: 'Полный сброс локальной базы и состояния.',
        note: 'Опасный сброс',
        result: 'Volume devops_pgdata Removed'
      }
    ]),
    callout(
      'Главная мысль',
      'Compose удобен для локального и учебного окружения: одной командой поднимается связка app + db + cache + nginx + monitoring. В production чаще переходят к Kubernetes, Nomad, Swarm или managed-платформам, но модель services/networks/volumes остается очень похожей.',
      'success'
    )
  ]
}
