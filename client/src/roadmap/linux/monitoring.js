import { dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'linux-monitoring',
  title: 'Мониторинг ресурсов',
  summary: 'top, htop, load average, CPU, RAM, swap, IO, сеть и логи.',
  blocks: [
    paragraph(
      'Что смотреть первым',
      'Главная команда, которую нужно знать на старте, - top. Более удобная версия - htop, но она есть не везде. В выводе top важно смотреть не только список процессов, но и load average, CPU, память, swap и процессы, которые потребляют больше всего ресурсов.'
    ),
    table('Команды мониторинга ресурсов', [
      {
        command: 'top',
        meaning: 'Показывает нагрузку, CPU, память и процессы в реальном времени.',
        example: 'Когда сервер тормозит и нужно быстро найти причину.',
        result: 'top - 16:42:11 up 3 days, load average: 0.18, 0.22, 0.19\n%Cpu(s): 4.1 us, 1.2 sy, 0.0 ni, 92.5 id, 2.2 wa\nMiB Mem :  7935 total,  1120 free,  2840 used,  3975 buff/cache'
      },
      {
        command: 'htop',
        meaning: 'Интерактивный просмотр процессов, CPU и RAM.',
        example: 'Когда htop установлен и нужен удобный интерфейс.',
        result: 'PID USER      CPU% MEM% Command\n2410 student    3.2  1.5 node server.js\n1271 www-data   0.3  0.2 nginx'
      },
      {
        command: 'free -h',
        meaning: 'Показывает RAM, cache/buffers и swap.',
        example: 'Когда нужно понять, реально ли заканчивается память.',
        result: '               total        used        free      shared  buff/cache   available\nMem:           7.8Gi       2.8Gi       1.1Gi       180Mi       3.9Gi       4.6Gi\nSwap:          2.0Gi          0B       2.0Gi'
      },
      {
        command: 'ps aux --sort=-%mem | head',
        meaning: 'Показывает процессы с самым большим потреблением RAM.',
        example: 'Когда есть memory pressure или OOM.',
        result: 'USER       PID %CPU %MEM COMMAND\nstudent   2410  1.1 15.2 node server.js\nmysql      980  4.2 11.8 mysqld'
      },
      {
        command: 'vmstat 1',
        meaning: 'Показывает CPU, память, swap и системные очереди с интервалом.',
        example: 'Когда нужно наблюдать динамику, а не один снимок.',
        result: 'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n r  b   free   buff  cache   si   so    bi    bo   in   cs us sy id wa\n 1  0 112000  54000 397500    0    0    12    20  210  410  4  1 93  2'
      },
      {
        command: 'iostat -xz 1',
        meaning: 'Показывает нагрузку на диски и задержки IO.',
        example: 'Когда CPU свободен, но сервис все равно медленный.',
        result: 'Device            r/s     w/s   await  %util\nsda              2.1    12.4    8.20  12.5'
      },
      {
        command: 'ss -tulpn',
        meaning: 'Показывает слушающие порты и процессы.',
        example: 'Когда нужно найти сервис на порту.',
        result: 'tcp LISTEN 0 511 0.0.0.0:80 0.0.0.0:* users:(("nginx",pid=1270,fd=6))'
      },
      {
        command: 'journalctl -u nginx -f',
        meaning: 'Следит за логами systemd-сервиса в реальном времени.',
        example: 'Во время перезапуска или проверки сервиса.',
        result: 'Jul 26 16:50:11 server nginx[1270]: reload complete\nJul 26 16:50:14 server nginx[1271]: request handled'
      }
    ]),
    dataTable(
      'Метрики top, которые нужно понимать',
      [
        { key: 'metric', label: 'Метрика', mono: true },
        { key: 'meaning', label: 'Что означает' },
        { key: 'signal', label: 'На что намекает' }
      ],
      [
        {
          metric: 'load average',
          meaning: 'Средняя нагрузка за 1, 5 и 15 минут.',
          signal: 'Если сильно выше числа CPU-ядер, процессы ждут CPU или IO.'
        },
        {
          metric: 'us',
          meaning: 'CPU-время пользовательских процессов.',
          signal: 'Высокое значение - приложение активно грузит CPU.'
        },
        {
          metric: 'sy',
          meaning: 'CPU-время ядра.',
          signal: 'Много системных вызовов, сеть, файловые операции или драйверы.'
        },
        {
          metric: 'wa',
          meaning: 'Время ожидания дискового IO.',
          signal: 'Диск или хранилище тормозит, стоит смотреть iostat.'
        },
        {
          metric: 'si',
          meaning: 'Системные прерывания.',
          signal: 'Может указывать на нагрузку от устройств, сети или драйверов.'
        },
        {
          metric: 'id',
          meaning: 'Простой CPU.',
          signal: 'Если id высокий, CPU скорее всего не bottleneck.'
        }
      ]
    ),
    list('Оглавление мониторинга', [
      {
        title: 'Глубокая диагностика',
        text: 'vmstat, iostat, sar, dstat и pidstat дают более точную картину по CPU, памяти, дискам и процессам. Они полезны, когда top показывает симптом, но не объясняет причину.'
      },
      {
        title: 'Память',
        text: 'Важно различать used/free/available и понимать page cache. Linux активно использует свободную RAM под cache, поэтому низкий free не всегда проблема. Смотреть available и swap.'
      },
      {
        title: 'Сеть',
        text: 'ss, netstat, iftop и nload помогают увидеть открытые порты, соединения и сетевой трафик. Для DevOps это нужно при проверке доступности сервисов и портов.'
      },
      {
        title: 'Профилирование',
        text: 'perf, perf record и flamegraphs нужны, когда обычных метрик мало и нужно понять, где именно программа тратит CPU.'
      },
      {
        title: 'Логирование',
        text: 'journalctl, syslog, /var/log/* и logrotate помогают читать, хранить и ротировать логи. На сервере важно не только найти лог, но и не дать логам забить диск.'
      }
    ])
  ]
}
