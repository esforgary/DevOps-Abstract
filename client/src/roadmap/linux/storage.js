import { dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'linux-storage',
  title: 'Диски и ФС',
  summary: 'df, du, inode, mount, /etc/fstab, файловые системы, LVM и RAID.',
  blocks: [
    paragraph(
      'Почему это нужно DevOps',
      'Очень частая авария на сервере - закончилось место, закончились inode, отвалился mount или логи заняли весь диск. Поэтому нужно уверенно отличать размер файлов, свободное место файловой системы, inode, точки монтирования и постоянные записи в /etc/fstab.'
    ),
    table('Команды для дисков и файловых систем', [
      {
        command: 'df -h',
        meaning: 'Показывает свободное место по файловым системам.',
        example: 'Когда сервис не пишет файлы или диск мог заполниться.',
        result: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   31G  7.1G  82% /\n/dev/sdb1       100G   72G   28G  73% /var/lib/docker'
      },
      {
        command: 'df -i',
        meaning: 'Показывает использование inode.',
        example: 'Когда место есть, но файлы не создаются.',
        result: 'Filesystem      Inodes  IUsed   IFree IUse% Mounted on\n/dev/sda1      2621440 301221 2320219   12% /'
      },
      {
        command: 'du -sh /var/log/*',
        meaning: 'Показывает размер файлов и директорий.',
        example: 'Когда нужно найти, что заняло место.',
        result: '1.2G /var/log/journal\n420M /var/log/nginx\n80M  /var/log/syslog'
      },
      {
        command: 'mount | grep /var/lib/docker',
        meaning: 'Показывает, куда и как примонтирована файловая система.',
        example: 'При проверке отдельного диска под Docker.',
        result: '/dev/sdb1 on /var/lib/docker type ext4 (rw,relatime)'
      },
      {
        command: 'lsblk',
        meaning: 'Показывает блочные устройства, разделы и mount points.',
        example: 'Когда нужно понять структуру дисков.',
        result: 'NAME   SIZE TYPE MOUNTPOINT\nsda     40G disk\n└─sda1  40G part /\nsdb    100G disk\n└─sdb1 100G part /var/lib/docker'
      },
      {
        command: 'find /var/log -type f -size +100M',
        meaning: 'Ищет крупные файлы.',
        example: 'Когда нужно быстро найти большие логи.',
        result: '/var/log/journal/system.journal\n/var/log/nginx/access.log'
      }
    ]),
    dataTable(
      'Базовые понятия дисков',
      [
        { key: 'term', label: 'Понятие', mono: true },
        { key: 'meaning', label: 'Что означает' },
        { key: 'why', label: 'Зачем знать' }
      ],
      [
        {
          term: 'df + du',
          meaning: 'df показывает место на файловой системе, du - размер файлов и директорий.',
          why: 'Если df показывает 100%, через du ищут, какая директория заняла место.'
        },
        {
          term: 'inode',
          meaning: 'Структура файловой системы с метаданными файла.',
          why: 'Можно упереться в inode даже при свободных гигабайтах, если очень много маленьких файлов.'
        },
        {
          term: 'mount',
          meaning: 'Подключение файловой системы к директории.',
          why: 'В Linux диск становится доступен через точку монтирования, например /data.'
        },
        {
          term: '/etc/fstab',
          meaning: 'Файл постоянных mount-настроек.',
          why: 'Через него диски автоматически монтируются после перезагрузки.'
        },
        {
          term: 'LVM',
          meaning: 'Слой управления логическими томами.',
          why: 'Позволяет гибче расширять и управлять дисками.'
        },
        {
          term: 'RAID',
          meaning: 'Объединение дисков ради отказоустойчивости или производительности.',
          why: 'Важно понимать, что RAID не заменяет бэкапы.'
        }
      ]
    ),
    list('Оглавление дисков и файловых систем', [
      {
        title: 'Файловые системы',
        text: 'ext4, xfs, btrfs отличаются возможностями, поведением и инструментами обслуживания. Для DevOps важно знать, какая ФС используется под логи, Docker, базы и Kubernetes volumes.'
      },
      {
        title: 'Mount и /etc/fstab',
        text: 'Нужно понимать поля /etc/fstab: устройство или UUID, mount point, тип файловой системы, опции, dump и pass. Ошибка в fstab может сломать загрузку сервера.'
      },
      {
        title: 'LVM',
        text: 'LVM состоит из physical volume, volume group и logical volume. Это полезно, когда нужно расширять разделы, добавлять диски и управлять хранилищем без полного пересоздания схемы.'
      },
      {
        title: 'RAID',
        text: 'RAID 1 зеркалирует данные, RAID 0 ускоряет без отказоустойчивости, RAID 5/6 используют parity. На собеседовании важно сказать: RAID помогает пережить отказ диска, но не спасает от удаления данных, ошибок приложения и порчи файлов.'
      }
    ])
  ]
}
