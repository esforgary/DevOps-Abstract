import { list, paragraph, table } from '../helpers'

export default {
  id: 'linux-navigation',
  title: 'Базовые команды',
  summary: 'Переходы по директориям, создание файлов, удаление и быстрый осмотр проекта.',
  blocks: [
    paragraph(
      'Ориентация в файловой системе',
      'Первый навык в Linux - быстро понимать текущую директорию, какие файлы рядом, что можно удалить, куда перейти и каким редактором быстро поправить конфиг. Перед любой опасной командой полезно делать pwd и ls -la.',
      'Практика'
    ),
    table('Базовые команды: навигация, файлы и директории', [
      {
        command: 'pwd',
        meaning: 'Показывает текущую директорию.',
        example: 'Перед удалением, запуском скрипта или правкой конфига.',
        result: '/home/student/devops/repo'
      },
      {
        command: 'ls -la',
        meaning: 'Показывает файлы, права, владельца и скрытые элементы.',
        example: 'Когда нужно увидеть .env, .gitignore, .ssh или права.',
        result: 'total 32\ndrwxr-xr-x  6 student student 4096 Jul 26 16:40 .\ndrwxr-xr-x 12 student student 4096 Jul 26 16:10 ..\n-rw-r--r--  1 student student  220 Jul 26 16:38 .env\ndrwxr-xr-x  5 student student 4096 Jul 26 16:39 src'
      },
      {
        command: 'cd /var/log',
        meaning: 'Переходит в указанную директорию.',
        example: 'Когда нужно открыть директорию логов или конфигов.',
        note: 'Переход в директорию логов',
        result: 'student@devops:/var/log$ pwd\n/var/log'
      },
      {
        command: 'mkdir logs',
        meaning: 'Создает директорию.',
        example: 'Когда нужно подготовить папку под логи, бэкапы или конспекты.',
        result: ''
      },
      {
        command: 'touch app.log',
        meaning: 'Создает пустой файл или обновляет время изменения файла.',
        example: 'Когда нужен пустой файл под лог, lock-файл или тест.',
        result: ''
      },
      {
        command: 'chmod +x deploy.sh',
        meaning: 'Меняет права доступа к файлу.',
        example: 'Когда скрипт нужно запускать как программу.',
        result: ''
      },
      {
        command: 'rm old.log',
        meaning: 'Удаляет файл.',
        example: 'Когда точно проверил путь и файл больше не нужен.',
        result: ''
      },
      {
        command: 'rm -rf build',
        meaning: 'Рекурсивно и принудительно удаляет директорию.',
        example: 'Только после pwd и ls -la, потому что команда опасная.',
        result: ''
      },
      {
        command: 'nano app.conf',
        meaning: 'Открывает файл в простом терминальном редакторе.',
        example: 'Когда нужно быстро поправить конфиг на сервере.',
        result: ''
      },
      {
        command: 'vim app.conf',
        meaning: 'Открывает файл в более мощном терминальном редакторе.',
        example: 'Когда нужно уверенно редактировать файлы по SSH.',
        result: ''
      }
    ]),
    table('Поиск и информация о файлах', [
      {
        command: 'find /var/log -name "*.log"',
        meaning: 'Ищет файлы по имени, типу, размеру, времени и другим условиям.',
        example: 'Когда неизвестно, где лежит нужный лог или конфиг.',
        result: '/var/log/nginx/access.log\n/var/log/nginx/error.log\n/var/log/app/app.log'
      },
      {
        command: 'locate nginx.conf',
        meaning: 'Быстро ищет путь по системной базе locate.',
        example: 'Когда база updatedb актуальна и нужен быстрый поиск.',
        result: '/etc/nginx/nginx.conf\n/usr/share/nginx/modules-available'
      },
      {
        command: 'tree -L 2',
        meaning: 'Показывает структуру директорий деревом.',
        example: 'Когда нужно быстро понять устройство проекта.',
        result: '.\n├── docker\n│   └── Dockerfile\n├── linux\n│   └── basics.md\n└── README.md'
      },
      {
        command: 'ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app',
        meaning: 'Создает символическую ссылку.',
        example: 'Когда конфиг хранится в одном месте, а включается через ссылку.',
        result: ''
      },
      {
        command: 'stat app.log',
        meaning: 'Показывает inode, права, владельца, размер и даты файла.',
        example: 'Когда нужно проверить метаданные файла.',
        result: 'File: app.log\nSize: 4096\nAccess: (0644/-rw-r--r--)\nUid: (1000/student)  Gid: (1000/student)'
      },
      {
        command: 'file deploy.sh',
        meaning: 'Определяет тип файла.',
        example: 'Когда расширение не говорит правду или файл скачан извне.',
        result: 'deploy.sh: Bourne-Again shell script, ASCII text executable'
      }
    ]),
    list('Оглавление редакторов', [
      {
        title: 'nano',
        text: 'Простой редактор для старта. Его удобно использовать, когда нужно быстро поменять конфиг и не тратить время на режимы. Минус - на реальных серверах nano может быть не установлен.'
      },
      {
        title: 'vim',
        text: 'Редактор, к которому стоит привыкнуть. Он почти всегда есть на серверах, хорошо работает по SSH и быстро открывает большие конфиги. Минимум для старта: i - режим ввода, Esc - выйти из ввода, :wq - сохранить и выйти, :q! - выйти без сохранения.'
      }
    ]),
    list('Оглавление поиска и безопасной работы', [
      {
        title: 'Навигация и работа с файлами',
        text: 'find, locate, tree, ln, stat и file помогают быстро находить файлы, понимать их тип, метаданные и связи. Это база для диагностики серверов, логов и конфигов.'
      },
      {
        title: 'Осторожное удаление',
        text: 'rm -rf не спрашивает подтверждений и может удалить важную директорию. Перед ним проверять pwd, ls -la и точный путь. На сервере лучше избегать удаления через wildcard, если не уверен на сто процентов.'
      }
    ])
  ]
}
