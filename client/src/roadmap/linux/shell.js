import { list, paragraph, table } from '../helpers'

export default {
  id: 'linux-shell',
  title: 'Shell, потоки и текст',
  summary: 'stdin, stdout, stderr, grep, awk, sed, sort, uniq, wc, xargs и переменные окружения.',
  blocks: [
    paragraph(
      'Почему shell важен',
      'Большая часть DevOps-работы начинается в терминале: посмотреть файл, отфильтровать лог, собрать цепочку команд, проверить переменную окружения или быстро автоматизировать повторяющееся действие.'
    ),
    list('Оглавление shell: потоки и окружение', [
      {
        title: 'stdin, stdout, stderr',
        text: 'stdin - входной поток процесса, stdout - обычный вывод, stderr - поток ошибок. Благодаря этому можно строить цепочки команд и отдельно сохранять результат и ошибки. Например, command > out.txt 2> err.txt запишет обычный вывод в один файл, а ошибки в другой.'
      },
      {
        title: 'Пайп',
        text: 'Пайп передает stdout одной команды на stdin другой. Это основа быстрой диагностики: cat app.log | grep ERROR | tail -20. На собеседовании важно понимать, что пайп работает с текстовым потоком, а не просто “соединяет команды”.'
      },
      {
        title: 'Переменные окружения',
        text: 'Переменные окружения - настройки, которые процесс получает при запуске: NODE_ENV, DATABASE_URL, PATH, токены, режимы и адреса сервисов. В DevOps через env часто передают конфигурацию приложения в Docker, systemd, CI/CD и Kubernetes.'
      }
    ]),
    table('Потоки, пайпы и перенаправления', [
      {
        command: 'cat app.log | grep ERROR',
        meaning: 'Передает лог в grep и показывает строки с ошибками.',
        example: 'Когда нужно быстро найти ошибки в файле.',
        result: '2026-07-26 16:10:21 ERROR database timeout\n2026-07-26 16:11:03 ERROR retry limit exceeded'
      },
      {
        command: 'tail -f /var/log/nginx/error.log',
        meaning: 'Показывает новые строки файла в реальном времени.',
        example: 'Во время проверки живого сервиса.',
        result: '2026/07/26 16:12:41 [error] 1271#1271: *18 connect() failed while connecting to upstream'
      },
      {
        command: 'command > output.txt 2> error.txt',
        meaning: 'Разводит stdout и stderr по разным файлам.',
        example: 'Когда нужно сохранить результат диагностики отдельно от ошибок.',
        result: ''
      },
      {
        command: 'command > all.log 2>&1',
        meaning: 'Записывает stdout и stderr в один файл.',
        example: 'Когда нужен полный лог выполнения команды.',
        result: ''
      },
      {
        command: 'command >> output.txt',
        meaning: 'Дописывает вывод в конец файла.',
        example: 'Когда нельзя перетирать старый лог.',
        result: ''
      }
    ]),
    table('Работа с текстом', [
      {
        command: 'grep -R "listen" /etc/nginx',
        meaning: 'Ищет текст рекурсивно по файлам.',
        example: 'Когда нужно найти, где задан порт или параметр.',
        result: '/etc/nginx/sites-enabled/app.conf:    listen 80;'
      },
      {
        command: 'awk \'{print $1}\' access.log',
        meaning: 'Достает нужные колонки из текста.',
        example: 'Когда нужно вытащить IP, статус-коды или PID.',
        result: '10.0.0.12\n10.0.0.18\n10.0.0.22'
      },
      {
        command: 'sed -n \'1,5p\' app.conf',
        meaning: 'Печатает или меняет строки по шаблону.',
        example: 'Когда нужно быстро посмотреть диапазон строк.',
        result: 'server {\n    listen 80;\n    server_name example.com;\n    root /var/www/app;\n}'
      },
      {
        command: 'sort access.log | uniq -c | sort -nr',
        meaning: 'Сортирует строки, считает повторы и выводит частые значения сверху.',
        example: 'Когда нужно найти самые частые IP или ошибки.',
        result: '  128 10.0.0.12\n   64 10.0.0.18\n   12 10.0.0.22'
      },
      {
        command: 'wc -l app.log',
        meaning: 'Считает строки в файле.',
        example: 'Когда нужно оценить размер лога или результата.',
        result: '4521 app.log'
      },
      {
        command: 'find . -name "*.log" | xargs grep ERROR',
        meaning: 'Передает список найденных файлов другой команде.',
        example: 'Когда нужно выполнить grep по результатам find.',
        result: './logs/app.log:ERROR database timeout\n./logs/worker.log:ERROR queue unavailable'
      }
    ]),
    table('Окружение и shell-конфиги', [
      {
        command: 'echo $PATH',
        meaning: 'Показывает директории, где shell ищет исполняемые файлы.',
        example: 'Когда команда не находится.',
        result: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin'
      },
      {
        command: 'export APP_ENV=prod',
        meaning: 'Создает переменную окружения для текущей shell-сессии и дочерних процессов.',
        example: 'Когда нужно временно передать настройку процессу.',
        result: ''
      },
      {
        command: 'env | grep APP',
        meaning: 'Показывает переменные окружения и фильтрует нужные.',
        example: 'Когда приложение получает не те настройки.',
        result: 'APP_ENV=prod\nAPP_PORT=8080'
      },
      {
        command: 'source ~/.bashrc',
        meaning: 'Перечитывает shell-конфиг без перезапуска терминала.',
        example: 'После изменения alias, PATH или export.',
        result: ''
      }
    ]),
    list('Оглавление shell: следующие темы', [
      {
        title: 'bash-скриптинг',
        text: 'Условия, циклы, функции, exit-коды, set -euo pipefail, аргументы командной строки и проверка ошибок. Для DevOps это нужно для маленьких автоматизаций и glue scripts.'
      },
      {
        title: 'SSH',
        text: 'Ключи, ssh-keygen, ssh-copy-id, ~/.ssh/config, проброс портов, scp и rsync. SSH - базовый способ администрирования серверов и диагностики окружений.'
      },
      {
        title: 'Фоновые процессы',
        text: '&, nohup, disown, screen и tmux помогают запускать процессы, которые не должны умереть после закрытия SSH-сессии.'
      }
    ])
  ]
}
