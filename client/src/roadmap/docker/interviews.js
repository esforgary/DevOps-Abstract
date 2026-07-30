import { list, paragraph } from '../helpers'

export default {
  id: 'docker-interviews',
  title: 'Вопросы',
  summary: 'Образы, контейнеры, volumes, networks и Dockerfile.',
  blocks: [
    paragraph(
      'Фокус',
      'По Docker обычно проверяют базовую модель контейнеризации, сборку образов, отладку контейнеров и понимание, где хранится состояние.'
    ),
    list('Вопросы для самопроверки', [
      {
        title: 'Чем образ отличается от контейнера?',
        text: 'Образ — неизменяемый шаблон со слоями: в нем лежит filesystem, зависимости, команда запуска и metadata. Контейнер — запущенный экземпляр образа с собственным writable layer, процессами, сетью и ограничениями ресурсов. Один образ можно запустить много раз, получив несколько независимых контейнеров.'
      },
      {
        title: 'Какая архитектура у Docker?',
        text: 'Docker работает по client-server модели. Docker Client - CLI, через который выполняются команды docker build, docker run, docker ps. CLI обращается к Docker API, обычно через Unix socket или named pipe. Docker Daemon dockerd принимает запросы, управляет images, containers, networks, volumes и передает низкоуровневый запуск containerd/runc. На вопросах важно проговорить цепочку: command line -> Docker API -> daemon -> runtime -> container process.'
      },
      {
        title: 'Что делают основные команды Docker?',
        text: 'docker build собирает image из Dockerfile, docker images показывает локальные images, docker pull скачивает image из registry, docker push отправляет image в registry, docker tag добавляет новый tag к image, docker history показывает слои image, docker run создает и запускает container, docker ps показывает containers, docker stop останавливает container, docker logs показывает stdout/stderr, docker exec запускает команду внутри running container, docker network управляет сетями.'
      },
      {
        title: 'Что делают FROM, RUN, COPY, ADD, WORKDIR, ENV, ARG, EXPOSE, CMD, ENTRYPOINT и USER?',
        text: 'FROM задает base image и stage. RUN выполняет команду во время build. COPY копирует файлы из build context. ADD похож на COPY, но умеет распаковывать tar и брать URL. WORKDIR задает рабочую директорию. ENV задает переменную окружения в image/container. ARG задает build-time переменную. EXPOSE документирует порт, но не публикует его. CMD задает команду по умолчанию. ENTRYPOINT задает основной executable. USER переключает пользователя, чтобы runtime не работал от root.'
      },
      {
        title: 'В чем разница CMD и ENTRYPOINT?',
        text: 'CMD и ENTRYPOINT описывают запуск контейнера, но отвечают за разные части команды. ENTRYPOINT задает основной executable, то есть программу, которая считается главным процессом контейнера. CMD чаще задает аргументы по умолчанию для ENTRYPOINT или команду по умолчанию, если ENTRYPOINT не указан. При docker run image value значение value обычно заменяет CMD, но ENTRYPOINT остается прежним. ENTRYPOINT можно заменить через --entrypoint. Для production чаще используется exec-form, например ENTRYPOINT ["nginx"] и CMD ["-g", "daemon off;"], потому что так сигналы корректно доходят до процесса PID 1.'
      },
      {
        title: 'В чем разница COPY и ADD?',
        text: 'COPY просто копирует файлы и директории из build context или из другого stage в image. ADD делает почти то же самое, но дополнительно умеет автоматически распаковывать локальные tar-архивы и скачивать URL. В обычном Dockerfile предпочтительнее COPY, потому что поведение очевиднее и сборка проще читается. ADD стоит применять только там, где реально нужна автоматическая распаковка архива. Загрузка файлов из интернета через ADD обычно хуже, чем RUN curl или wget с проверкой checksum.'
      },
      {
        title: 'Как работает тегирование образов?',
        text: 'Tag - метка image в формате repository:tag, например app:1.2.0 или registry.example.com/team/app:main. Один image id может иметь несколько tag. latest - не особый механизм, а обычный tag, поэтому production лучше привязывать к версии, git sha или digest. docker tag создает новый tag, docker push публикует его в registry.'
      },
      {
        title: 'Что такое build context?',
        text: 'Build context - это набор файлов, который Docker CLI отправляет builder-у при docker build. В команде docker build -t app . точка означает текущую директорию как context. Dockerfile может копировать только файлы из context. Если context слишком широкий, сборка замедляется, кеш чаще инвалидируется, а внутрь сборки могут попасть .git, node_modules, .env, логи и secrets. Поэтому нужен .dockerignore.'
      },
      {
        title: 'Как работают слои и кеширование?',
        text: 'Dockerfile выполняется по инструкциям, и многие инструкции создают слой. Docker кеширует слой, если сама инструкция и входные файлы для нее не изменились. Поэтому хороший Dockerfile сначала копирует lock-файлы зависимостей и устанавливает зависимости, а уже потом копирует исходный код. При изменении только кода слой с зависимостями остается из кеша, и сборка идет быстрее.'
      },
      {
        title: 'Какие типы сетей есть в Docker?',
        text: 'Основные типы: bridge, host, none, overlay и macvlan. bridge - стандартная изолированная сеть на одном host через virtual bridge и NAT. host убирает отдельный network namespace и использует сеть хоста. none оставляет только loopback. overlay связывает контейнеры между разными Docker hosts, чаще в Swarm. macvlan дает контейнеру отдельный MAC и делает его похожим на физическое устройство в LAN.'
      },
      {
        title: 'Как контейнеры общаются между собой?',
        text: 'В одной user-defined bridge network контейнеры могут обращаться друг к другу по DNS-имени контейнера. В Docker Compose сервисы видят друг друга по имени сервиса, например app подключается к postgres:5432. localhost внутри контейнера указывает на сам контейнер, а не на соседний сервис и не на хост. Для доступа с хоста наружу нужен publish port через -p или ports.'
      },
      {
        title: 'Зачем нужен volume?',
        text: 'Volume нужен для хранения данных вне жизненного цикла контейнера. Если контейнер удалить и создать заново, writable layer исчезнет, а данные в volume останутся. Поэтому базы данных, uploads, persistent cache и другие stateful-данные нельзя держать только внутри контейнера.'
      },
      {
        title: 'Чем контейнеризация отличается от виртуализации?',
        text: 'Контейнеризация запускает приложение как обычные процессы на ядре хостовой ОС, но изолирует им filesystem, сеть, процессы, пользователей и ресурсы. Виртуализация запускает полноценную гостевую ОС поверх гипервизора, со своим kernel, userspace и устройствами. Контейнеры легче, быстрее стартуют и удобны для упаковки сервисов с зависимостями. VM тяжелее, но дает более сильную границу изоляции и позволяет запускать другую ОС или другой kernel. Короткая формула для собеседования: контейнер делит kernel с host, VM получает свой kernel.'
      },
      {
        title: 'За счет каких технологий ядра Linux обеспечивается изоляция контейнеров?',
        text: 'Изоляция контейнеров строится на возможностях Linux kernel. Namespaces разделяют видимость ресурсов: PID для процессов, NET для сети, MNT для mount points, UTS для hostname, IPC для межпроцессного взаимодействия, USER для пользователей, CGROUP для привязки к cgroups. Cgroups ограничивают и учитывают CPU, RAM, I/O и количество процессов. Capabilities дробят root-права на отдельные разрешения. Seccomp фильтрует системные вызовы. AppArmor или SELinux добавляют mandatory access control. OverlayFS дает слоистую файловую систему image/container. Поэтому контейнер — это не маленькая VM, а процесс с набором ограничений ядра.'
      },
      {
        title: 'Зачем нужен multi-stage build?',
        text: 'Multi-stage build — Dockerfile с несколькими FROM. В первом этапе можно поставить build tools и собрать приложение, а в финальный runtime-образ скопировать только готовый результат. Так образ становится меньше, безопаснее и чище: в production не попадают компиляторы, dev-зависимости и временные файлы.'
      },
      {
        title: 'Какие есть best practices для написания Dockerfile?',
        text: 'Базовые best practices: фиксировать base image по версии, использовать минимальный runtime image, настроить .dockerignore, не копировать secrets, не запускать приложение от root, применять multi-stage build, копировать lock-файлы отдельно от исходников, чистить package manager cache, использовать exec-form для CMD/ENTRYPOINT, не запускать много независимых сервисов в одном контейнере, добавлять healthcheck при необходимости, подписывать image labels и сканировать image на CVE.'
      },
      {
        title: 'Зачем нужен registry в CI/CD?',
        text: 'Registry хранит собранные images и связывает сборку с деплоем. Типовой процесс: CI запускает тесты, собирает image, назначает tag версии или git sha, делает docker push в registry, а затем Kubernetes, Compose или сервер скачивает именно этот tag или digest. Так появляется контроль версий, воспроизводимый deploy и понятный rollback.'
      },
      {
        title: 'Зачем нужен Docker Compose?',
        text: 'Compose нужен для декларативного запуска нескольких контейнеров одной командой. Реальное приложение обычно состоит не только из app, но и из базы, cache, nginx/reverse proxy, очередей, worker-ов и monitoring. Compose описывает services, networks, volumes, environment, ports, depends_on и healthcheck. Это удобно для локальной разработки, учебных стендов и интеграционных тестов.'
      },
      {
        title: 'Чем depends_on отличается от healthcheck?',
        text: 'depends_on управляет порядком старта сервисов, но не означает, что зависимость уже готова принимать соединения. База может быть запущена как процесс, но еще не принимать запросы. healthcheck проверяет реальную готовность сервиса: HTTP endpoint, pg_isready, redis-cli ping и так далее. Надежное приложение все равно должно иметь retry на подключение к зависимостям.'
      },
      {
        title: 'Как понять, почему контейнер упал?',
        text: 'Сначала смотреть docker ps -a и exit code, затем docker logs для ошибки приложения. Потом docker inspect: command, entrypoint, env, mounts, network, healthcheck. Частые причины: неправильная команда запуска, нет переменной окружения, порт занят, нет доступа к базе, файл не найден или приложение завершилось с ошибкой.'
      }
    ])
  ]
}
