import { dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'linux-processes',
  title: 'Процессы и systemd',
  summary: 'ps, PID, kill, сигналы, состояния процессов, /proc, systemd, cgroups, namespaces, strace и OOM Killer.',
  blocks: [
    paragraph(
      'Зачем понимать процессы',
      'Процессы - это то, из чего состоит любой сервер. Если сервис упал, сервер тормозит или приложение не отвечает, почти всегда нужно понять: какой процесс запущен, сколько ресурсов он ест, какой у него PID, кто его родитель, какие файлы он держит открытыми и каким сигналом его можно остановить.'
    ),
    table('Базовые команды процессов', [
      {
        command: 'ps aux',
        meaning: 'Показывает снимок всех процессов в системе.',
        example: 'Когда нужно найти PID, пользователя, потребление CPU/RAM и команду запуска.',
        note: 'Снимок процессов',
        result: 'USER       PID %CPU %MEM COMMAND\nroot         1  0.0  0.1 /sbin/init\nwww-data  1271  0.3  0.2 nginx: worker process\nstudent   2410  1.1  1.5 node server.js'
      },
      {
        command: 'ps aux | grep nginx',
        meaning: 'Фильтрует процессы nginx и помогает найти PID.',
        example: 'Когда нужно понять, запущен ли конкретный процесс.',
        note: 'Найти nginx',
        result: 'root      1270  0.0  0.1 nginx: master process\nwww-data  1271  0.0  0.2 nginx: worker process'
      },
      {
        command: 'pgrep -af nginx',
        meaning: 'Ищет процессы по имени и сразу показывает PID с командной строкой.',
        example: 'Быстрее и чище, чем ps aux | grep, когда известна часть имени процесса.',
        note: 'Поиск PID по имени',
        result: '1270 nginx: master process /usr/sbin/nginx\n1271 nginx: worker process'
      },
      {
        command: 'pstree -ap',
        meaning: 'Показывает дерево процессов с PID и аргументами запуска.',
        example: 'Когда нужно понять, кто породил процесс и почему он живет.',
        note: 'Дерево процессов',
        result: 'systemd,1\n  |-sshd,830\n  |   `-sshd,2400\n  |       `-bash,2401\n  |           `-node,2410 server.js\n  `-nginx,1270\n      `-nginx,1271'
      },
      {
        command: 'kill 1270',
        meaning: 'Отправляет процессу SIGTERM для корректного завершения.',
        example: 'Когда процесс нужно остановить мягко, дав ему шанс закрыть файлы и соединения.',
        note: 'Мягко остановить процесс',
        result: ''
      },
      {
        command: 'kill -9 1270',
        meaning: 'Отправляет SIGKILL и принудительно убивает процесс.',
        example: 'Только если процесс не реагирует на обычное завершение.',
        note: 'Принудительно убить процесс',
        result: ''
      },
      {
        command: 'systemctl status nginx',
        meaning: 'Показывает состояние systemd-сервиса.',
        example: 'После запуска, перезапуска или ошибки сервиса.',
        note: 'Проверка сервиса',
        result: 'nginx.service - A high performance web server\n   Loaded: loaded (/lib/systemd/system/nginx.service; enabled)\n   Active: active (running)\n Main PID: 1270 (nginx)'
      },
      {
        command: 'journalctl -u nginx -n 30',
        meaning: 'Показывает последние логи systemd-сервиса.',
        example: 'Когда сервис не стартует, падает или работает нестабильно.',
        note: 'Логи сервиса',
        result: 'Jul 26 16:42:11 server nginx[1270]: started\nJul 26 16:44:03 server nginx[1271]: worker process ready'
      }
    ]),
    table('Глубокая диагностика процессов', [
      {
        command: 'nice -n 10 ./backup.sh',
        meaning: 'Запускает процесс с более низким CPU-приоритетом.',
        example: 'Когда бэкап, архивация или тяжелая задача не должны мешать основному сервису.',
        note: 'Запуск с nice',
        result: '[1] 2488\nbackup.sh запущен с nice 10: планировщик будет отдавать ему CPU менее охотно'
      },
      {
        command: 'renice 5 -p 2410',
        meaning: 'Меняет nice-значение уже запущенного процесса.',
        example: 'Когда процесс уже работает и нужно снизить или повысить его приоритет.',
        note: 'Изменить приоритет',
        result: '2410 (process ID) old priority 0, new priority 5'
      },
      {
        command: 'nohup ./worker.sh > worker.log 2>&1 &',
        meaning: 'Запускает процесс так, чтобы он не умер после закрытия SSH-сессии.',
        example: 'Для временной фоновой задачи, когда systemd unit еще не оформлен.',
        note: 'Фоновый запуск',
        result: '[1] 2494\nnohup: ignoring input and redirecting stderr to stdout\nworker пишет вывод в worker.log'
      },
      {
        command: 'tmux new -s deploy',
        meaning: 'Создает терминальную сессию, к которой можно вернуться позже.',
        example: 'Когда команда долгая, а SSH-соединение может оборваться.',
        note: 'Долгая SSH-сессия',
        result: 'Создана tmux-сессия deploy\nОтключиться: Ctrl+b, затем d\nВернуться: tmux attach -t deploy'
      },
      {
        command: 'systemd-cgls',
        meaning: 'Показывает дерево cgroups и какие процессы в них лежат.',
        example: 'Когда нужно понять, как systemd или контейнеры группируют процессы.',
        note: 'Дерево cgroups',
        result: 'Control group /:\n├─user.slice\n│ └─user-1000.slice\n└─system.slice\n  ├─nginx.service\n  │ ├─1270 nginx: master process\n  │ └─1271 nginx: worker process'
      },
      {
        command: 'cat /proc/2410/cgroup',
        meaning: 'Показывает, в каких cgroup находится конкретный процесс.',
        example: 'Для диагностики лимитов CPU/RAM и связи процесса с systemd или контейнером.',
        note: 'Cgroup процесса',
        result: '0::/system.slice/devops-app.service'
      },
      {
        command: 'lsns -p 2410',
        meaning: 'Показывает namespaces, в которых находится процесс.',
        example: 'Когда нужно понять изоляцию процесса, контейнера или сервиса.',
        note: 'Namespaces процесса',
        result: 'NS TYPE   NPROCS PID USER COMMAND\n4026531834 time      4 2410 app  node server.js\n4026531992 net       4 2410 app  node server.js\n4026532161 mnt       4 2410 app  node server.js'
      },
      {
        command: 'strace -p 2410 -f',
        meaning: 'Подключается к процессу и показывает системные вызовы.',
        example: 'Когда процесс завис, не открывает файл, не ходит в сеть или непонятно, где он ждет.',
        note: 'Трассировка системных вызовов',
        result: 'openat(AT_FDCWD, "/etc/app/config.yml", O_RDONLY) = 3\nconnect(12, {sa_family=AF_INET, sin_port=htons(5432)}, 16) = -1 ETIMEDOUT'
      },
      {
        command: 'ltrace -p 2410',
        meaning: 'Показывает вызовы библиотечных функций процесса.',
        example: 'Реже, чем strace, но полезно для понимания, какие libc/библиотечные функции дергает программа.',
        note: 'Трассировка библиотек',
        result: 'malloc(4096) = 0x55b2d5a12010\ngetenv("APP_ENV") = "prod"\nfree(0x55b2d5a12010) = <void>'
      }
    ]),
    dataTable(
      'Базовые понятия процессов',
      [
        { key: 'name', label: 'Команда / понятие', mono: true },
        { key: 'meaning', label: 'Что делает / что это' },
        { key: 'why', label: 'Зачем знать' }
      ],
      [
        {
          name: 'ps aux',
          meaning: 'Снимок всех процессов в системе.',
          why: 'Быстро найти PID, пользователя, потребление CPU/RAM и команду запуска.'
        },
        {
          name: 'PID',
          meaning: 'Уникальный номер процесса.',
          why: 'Нужен для kill, strace, просмотра /proc/<PID> и диагностики конкретного процесса.'
        },
        {
          name: 'PPID',
          meaning: 'PID родительского процесса.',
          why: 'Помогает понять, кто запустил процесс: shell, systemd, supervisor или другой сервис.'
        },
        {
          name: 'fork()',
          meaning: 'Системный вызов, который создает дочерний процесс.',
          why: 'Объясняет, откуда берутся parent/child-процессы и почему появляются zombie.'
        },
        {
          name: 'exec()',
          meaning: 'Заменяет программу внутри текущего процесса новой программой.',
          why: 'Shell часто делает fork, потом exec нужной команды.'
        },
        {
          name: 'wait()',
          meaning: 'Родитель забирает код завершения дочернего процесса.',
          why: 'Если родитель не делает wait, завершенный child остается zombie.'
        },
        {
          name: 'kill <PID>',
          meaning: 'Отправляет процессу сигнал SIGTERM.',
          why: 'Корректная остановка перед принудительным убийством.'
        },
        {
          name: 'kill -9 <PID>',
          meaning: 'Отправляет SIGKILL.',
          why: 'Крайний вариант, когда процесс завис и не завершился сам.'
        }
      ]
    ),
    dataTable(
      'Состояния процессов',
      [
        { key: 'state', label: 'Состояние', mono: true },
        { key: 'code', label: 'Код', mono: true },
        { key: 'description', label: 'Описание' }
      ],
      [
        {
          state: 'R (Running)',
          code: 'running',
          description: 'Процесс выполняется или готов выполняться на CPU.'
        },
        {
          state: 'S (Sleeping)',
          code: 'interruptible_sleep',
          description: 'Процесс спит и ждет событие: ввод, сеть, таймер или освобождение ресурса.'
        },
        {
          state: 'D (Uninterruptible)',
          code: 'disk_sleep',
          description: 'Процесс ждет I/O и не может быть прерван обычным сигналом. Часто указывает на диск, NFS или блочное устройство.'
        },
        {
          state: 'Z (Zombie)',
          code: 'zombie',
          description: 'Процесс уже завершился, но запись о нем еще не забрал родитель через wait.'
        },
        {
          state: 'T (Stopped)',
          code: 'stopped',
          description: 'Процесс остановлен через SIGSTOP, Ctrl+Z или отладчик.'
        }
      ]
    ),
    dataTable(
      'Сигналы',
      [
        { key: 'signal', label: 'Сигнал', mono: true },
        { key: 'number', label: 'Номер', mono: true },
        { key: 'meaning', label: 'Что делает' }
      ],
      [
        {
          signal: 'SIGTERM',
          number: '15',
          meaning: 'Нормальное завершение. Процесс может закрыть соединения, сохранить состояние и выйти.'
        },
        {
          signal: 'SIGKILL',
          number: '9',
          meaning: 'Принудительное убийство. Процесс не может обработать или проигнорировать этот сигнал.'
        },
        {
          signal: 'SIGHUP',
          number: '1',
          meaning: 'Часто используется для перечитывания конфигурации или реакции на потерю терминала.'
        },
        {
          signal: 'SIGINT',
          number: '2',
          meaning: 'Прерывание с клавиатуры, обычно Ctrl+C.'
        },
        {
          signal: 'SIGUSR1/2',
          number: '10/12',
          meaning: 'Пользовательские сигналы. Приложение само решает, что по ним делать.'
        }
      ]
    ),
    list('Куда углубляться по процессам', [
      {
        title: 'Жизненный цикл процесса',
        text: 'Обычно shell или сервис-менеджер создает новый процесс через fork(), затем дочерний процесс через exec() заменяет себя нужной программой, а родитель через wait() забирает код завершения. Это база для понимания parent/child-процессов, zombie-состояния, запуска команд из shell и поведения сервисов.'
      },
      {
        title: 'nice, renice и приоритеты планировщика',
        text: 'nice задает приоритет при запуске процесса, renice меняет приоритет уже работающего процесса. Чем выше nice-значение, тем “вежливее” процесс к CPU. Это полезно для фоновых задач вроде бэкапов, но не заменяет нормальные лимиты ресурсов и оптимизацию приложения.'
      },
      {
        title: 'Фоновые процессы: &, nohup, disown, screen, tmux',
        text: '& запускает команду в фоне текущей shell-сессии. nohup помогает процессу пережить закрытие терминала. disown отвязывает job от shell. screen и tmux дают полноценную терминальную сессию, к которой можно отключиться и вернуться. Для постоянного сервиса лучше systemd unit, а не nohup.'
      },
      {
        title: 'Cgroups',
        text: 'Cgroups группируют процессы и позволяют ограничивать CPU, RAM, I/O и другие ресурсы. На практике это фундамент Docker, Kubernetes и systemd-лимитов вроде MemoryMax. Если контейнер убило по памяти, почти всегда рядом будут cgroups, memory limits и OOM.'
      },
      {
        title: 'Namespaces',
        text: 'Namespaces изолируют представления системы: процессы, сеть, mount-точки, пользователей, hostname и IPC. Благодаря namespaces контейнер видит свой набор процессов, свою сеть и свою файловую систему, хотя использует ядро хоста.'
      },
      {
        title: 'Systemd глубже',
        text: 'systemd управляет unit-файлами, зависимостями, автозапуском, рестартами, targets, timers и логами через journalctl. Для DevOps важно читать unit, понимать ExecStart, User, WorkingDirectory, Environment, Restart, Wants/After и уметь написать простой service-unit.'
      },
      {
        title: 'Strace/ltrace',
        text: 'strace показывает системные вызовы: open, read, write, connect, stat и другие обращения процесса к ядру. ltrace показывает вызовы библиотек. Это полезно, когда программа молчит, зависает, не видит файл, не может подключиться к порту или падает без понятной ошибки.'
      },
      {
        title: 'Директория /proc',
        text: '/proc - псевдофайловая система с данными о ядре и процессах. ps, top и htop берут много данных именно оттуда. В /proc/<PID> можно посмотреть cmdline, environ, status, limits, fd, cwd, cgroup и другую живую информацию о процессе.'
      },
      {
        title: 'OOM Killer',
        text: 'OOM Killer включается, когда системе не хватает RAM. Ядро выбирает процесс-жертву и убивает его, чтобы система продолжила работать. Важно смотреть dmesg/journalctl, memory limits, oom_score и oom_score_adj. В Kubernetes это связано с limits и статусом OOMKilled.'
      }
    ])
  ]
}
