import { list, paragraph } from '../helpers'

export default {
  id: 'ansible-interviews',
  title: 'Вопросы',
  summary: 'Playbook, roles, priority variables, handlers и идемпотентность.',
  blocks: [
    paragraph(
      'Фокус',
      'Ansible на собеседованиях спрашивают не так часто, но базовые вопросы повторяются: что такое playbook, зачем нужны роли, как работает приоритет переменных, что делает handler и почему идемпотентность считается главным свойством Ansible.'
    ),

    list('Вопросы для самопроверки', [
      {
        title: 'Что такое playbook?',
        text: 'Playbook — YAML-файл, который описывает желаемое состояние целевых хостов. Внутри playbook обычно есть hosts, become, vars, tasks, handlers и roles. Если ad hoc команда выполняет одно разовое действие, то playbook хранится в Git, проходит review и запускается повторно. На собеседовании хороший ответ: playbook — декларативный сценарий настройки серверов, похожий на bash-скрипт по цели, но более безопасный и идемпотентный по подходу.'
      },
      {
        title: 'Что такое роль в Ansible?',
        text: 'Role — переиспользуемый модуль Ansible-кода для настройки отдельной части системы: nginx, docker, users, monitoring, postgresql. Внутри роли обычно есть tasks/main.yml, handlers/main.yml, templates, files, defaults/main.yml, vars/main.yml и meta. Роли нужны, чтобы не держать один огромный playbook и не копировать одинаковые tasks между проектами. Верхний site.yml тогда только выбирает hosts и подключает нужные roles.'
      },
      {
        title: 'Как работают приоритеты переменных?',
        text: 'В Ansible одно и то же имя переменной может быть задано в разных местах: role defaults, inventory, group_vars, host_vars, play vars, role vars, block vars, task vars, include vars, extra vars. Если значения конфликтуют, побеждает источник с более высоким precedence. Упрощенная формула: role defaults имеют низкий приоритет, inventory/group_vars/host_vars перекрывают defaults, play/task vars могут быть выше, extra vars через -e почти всегда перекрывают все. На практике важно понимать источник значения через ansible-inventory --host и не хранить разные значения одной переменной без явной причины.'
      },
      {
        title: 'Что такое handler?',
        text: 'Handler — task, которая запускается только если другая task сообщила об изменении через notify. Классический пример: template обновляет nginx.conf и вызывает notify: Reload nginx, после чего handler делает reload nginx. Если файл не изменился, handler не запускается. Это уменьшает лишние перезапуски сервисов и делает playbook предсказуемее.'
      },
      {
        title: 'Что такое идемпотентность?',
        text: 'Идемпотентность означает, что повторный запуск задачи не меняет систему, если она уже находится в нужном состоянии. Например, если nginx уже установлен, task apt не должна заново менять систему и показывать changed. Это позволяет регулярно запускать playbook без страха, что каждый запуск будет ломать или перезапускать все подряд. Хороший признак: второй запуск playbook показывает changed=0 или только заранее ожидаемые изменения.'
      },
      {
        title: 'Чем ad hoc отличается от playbook?',
        text: 'Ad hoc — разовая Ansible-команда без отдельного YAML-файла: ping, uptime, установка одного пакета, быстрый сбор фактов. Playbook — сохраненный сценарий настройки, который можно версионировать, ревьюить и запускать повторно. Ad hoc подходит для быстрой диагностики, playbook — для настоящей автоматизации и поддержки инфраструктуры в понятном состоянии.'
      },
      {
        title: 'Что такое inventory?',
        text: 'Inventory — список целевых хостов и групп, которыми управляет Ansible. В inventory задаются web, db, staging, production, IP-адреса, ansible_user, ansible_host, ansible_port и другие параметры подключения. Inventory может быть статическим в INI/YAML или динамическим, например из cloud provider. Без inventory Ansible не знает, к каким серверам подключаться.'
      },
      {
        title: 'Что такое facts?',
        text: 'Facts — информация о managed node, которую Ansible собирает перед выполнением задач: ОС, hostname, IP-адреса, CPU, RAM, диски, interfaces, package manager. Facts доступны как ansible_facts и часто используются в conditions. Например, для Debian-семейства применяется apt, а для RedHat-семейства yum/dnf.'
      },
      {
        title: 'Для чего нужны when и loop?',
        text: 'when задает условие выполнения task, например запускать apt только на Debian или перезапускать действие только при конкретной переменной. loop повторяет одну task для списка значений: установка нескольких пакетов, создание пользователей, копирование файлов. Вместе они позволяют писать универсальные playbook-и без копипасты.'
      },
      {
        title: 'Как безопасно запускать playbook?',
        text: 'Безопасный запуск начинается с проверки target hosts через --list-hosts и ansible-inventory --graph. Затем выполняется --syntax-check, потом --check --diff, затем ограниченный запуск через --limit на одном host или staging-группе. Для больших playbook-ов полезны tags. На production не стоит запускать широкий all без понимания blast radius, backup/rollback-плана и проверки результата.'
      },
      {
        title: 'Что такое Ansible Vault?',
        text: 'Ansible Vault шифрует секреты внутри Ansible-проекта: passwords, tokens, private keys и другие чувствительные значения. Vault-файл можно хранить в Git, но пароль расшифровки должен храниться отдельно. Для ручного запуска используется --ask-vault-pass, для CI/CD — --vault-password-file или секретная переменная pipeline.'
      }
    ])
  ]
}
