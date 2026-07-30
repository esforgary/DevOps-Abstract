import { code, list, paragraph, table } from '../helpers'

export default {
  id: 'ansible-basics',
  title: 'Теория',
  summary: 'Фундамент, ad hoc, inventory, playbook, роли, templates и Vault.',
  blocks: [
    paragraph(
      'Что такое Ansible',
      'Ansible — инструмент для управления конфигурациями. Одна управляющая машина выполняет инструкции и задачи на целевых хостах, обычно по SSH. В DevOps Ansible используют для первичной настройки серверов, установки пакетов, раскладки конфигов, управления сервисами, деплоя приложений и повторяемой подготовки окружений.'
    ),

    list('Фундамент Ansible', [
      {
        title: 'Agentless',
        text: 'Ansible не требует отдельного агента на целевых серверах. Обычно достаточно SSH-доступа, Python на managed node и прав sudo/become для административных задач. Это упрощает старт: не нужно сначала разворачивать собственный daemon на каждом сервере.'
      },
      {
        title: 'Декларативный подход',
        text: 'В Ansible описывается желаемое состояние, а не только последовательность команд. Например, пакет nginx должен быть установлен, файл конфигурации должен лежать по нужному пути, сервис должен быть запущен и включен в автозагрузку. Ansible сам проверяет текущее состояние и меняет только то, что отличается.'
      },
      {
        title: 'Идемпотентность',
        text: 'Идемпотентность — ключевое понятие Ansible. Первый запуск playbook приводит сервер к нужному состоянию. Второй запуск не должен менять систему заново, если все уже настроено. Поэтому хороший playbook после повторного запуска показывает changed=0 или только ожидаемые изменения.'
      },
      {
        title: 'Control node и managed nodes',
        text: 'Control node — машина, с которой запускается Ansible. Managed nodes — целевые серверы, которыми Ansible управляет. На control node лежат inventory, playbook-и, роли, ansible.cfg и ключи доступа. На managed nodes выполняются модули через SSH.'
      },
      {
        title: 'Inventory',
        text: 'Inventory — список серверов, на которых выполняются ad hoc команды и playbook-и. Inventory бывает в INI или YAML-формате. В нем задаются hostnames, IP-адреса, группы web/db/staging/production и переменные подключения: ansible_user, ansible_host, ansible_port, ansible_ssh_private_key_file.'
      },
      {
        title: 'Модули',
        text: 'Модули — готовые идемпотентные функции Ansible. Базовые модули: apt и yum/dnf для пакетов, copy для копирования файлов, template для Jinja2-шаблонов, file для директорий и прав, service/systemd для сервисов, user для пользователей, git для репозиториев, docker_container для контейнеров. Лучше использовать модуль, чем shell, потому что модуль понимает состояние системы.'
      },
      {
        title: 'Подключение по SSH-ключам',
        text: 'Стандартное подключение Ansible к Linux-хостам идет по SSH. Для нормальной автоматизации нужен отдельный пользователь, SSH-ключ, доступ к host:22, sudo/become при необходимости и проверка обычным ssh до запуска playbook. Если простой ssh не работает, Ansible тоже не сможет подключиться.'
      }
    ]),

    list('Ad hoc команды', [
      {
        title: 'Что такое ad hoc',
        text: 'Ad hoc — разовая команда Ansible без полноценного playbook. Это первая база для знакомства: проверка доступности серверов, просмотр uptime, установка одного пакета, перезапуск сервиса, запуск простой диагностики на группе хостов. Ad hoc похож на команду в терминале, только выполняется сразу на выбранных целевых хостах.'
      },
      {
        title: 'Когда подходят ad hoc команды',
        text: 'Ad hoc хорошо подходит для быстрой проверки и одноразовой операции: ping группы, сбор фактов, проверка диска, просмотр версии пакета. Для повторяемой настройки, сложной логики, templates, handlers и ролей лучше использовать playbook, потому что его можно хранить в Git и ревьюить.'
      },
      {
        title: 'Формула команды',
        text: 'Базовая форма: ansible <group> -i <inventory> -m <module> -a <arguments>. Например, ansible web -i inventory.ini -m ping проверяет доступность группы web, а ansible web -i inventory.ini -a "uptime" запускает команду uptime через модуль command.'
      }
    ]),

    table('Базовые ad hoc команды', [
      {
        command: 'ansible all -i inventory.ini -m ping',
        meaning: 'Проверяет SSH-доступ и Python на целевых хостах.',
        example: 'Перед первым запуском playbook.',
        note: 'Ping hosts',
        result: 'web-01 | SUCCESS => {"changed": false, "ping": "pong"}'
      },
      {
        command: 'ansible web -i inventory.ini -a "uptime"',
        meaning: 'Запускает разовую команду uptime на группе web.',
        example: 'Быстрая диагностика состояния серверов.',
        note: 'Uptime',
        result: 'web-01 | CHANGED | rc=0 >>\n16:21:44 up 5 days, 2 users, load average: 0.12, 0.18, 0.20'
      },
      {
        command: 'ansible web -i inventory.ini -m apt -a "name=nginx state=present" --become',
        meaning: 'Устанавливает пакет nginx через модуль apt.',
        example: 'Разовая установка пакета на Debian/Ubuntu hosts.',
        note: 'Install package',
        result: 'web-01 | CHANGED => {"cache_update_time": 1721830000, "changed": true}'
      }
    ]),

    list('Playbook', [
      {
        title: 'Что такое playbook',
        text: 'Playbook — основная единица работы в Ansible. Если ad hoc команда похожа на разовую команду в терминале, то playbook похож на bash-скрипт, только декларативный и идемпотентный. Playbook хранится в Git, проходит review и описывает желаемое состояние серверов.'
      },
      {
        title: 'Структура playbook',
        text: 'Типовой playbook содержит hosts, become, vars, tasks, handlers и roles. hosts выбирает группу из inventory, become включает повышение прав, vars задает переменные, tasks описывает действия, handlers реагируют на изменения, roles подключают переиспользуемые модули конфигурации.'
      },
      {
        title: 'Handlers',
        text: 'Handlers — задачи, которые запускаются только при изменениях через notify. Классический пример: task template обновила nginx.conf, после этого handler делает reload nginx. Если шаблон не изменился, handler не запускается, и сервис не перезапускается без причины.'
      },
      {
        title: 'Переменные и приоритеты',
        text: 'Переменные могут задаваться в inventory, group_vars, host_vars, playbook vars, role defaults, role vars, extra vars и других местах. У Ansible есть порядок приоритетов: extra vars имеют очень высокий приоритет, role defaults — низкий. Важно понимать источник значения, иначе разные окружения начинают вести себя неожиданно.'
      },
      {
        title: 'Facts',
        text: 'Facts — автоматически собранная информация о целевом хосте: ОС, IP-адреса, hostname, CPU, memory, disks, interfaces, package manager. Facts доступны как ansible_facts и помогают писать условную логику: например, использовать apt для Debian и yum/dnf для RedHat-подобных систем.'
      },
      {
        title: 'Условия when',
        text: 'when задает условие выполнения task. Например, task для apt выполняется только если ansible_os_family == "Debian", а task для yum/dnf — если ansible_os_family == "RedHat". Условия делают playbook универсальнее, но слишком много условий ухудшает читаемость.'
      },
      {
        title: 'Циклы loop',
        text: 'loop повторяет task для списка значений: установка нескольких пакетов, создание пользователей, копирование набора файлов. Это убирает копипасту и делает playbook короче. Внутри task текущее значение доступно как item.'
      },
      {
        title: 'Templates Jinja2',
        text: 'Template — способ генерировать конфигурационные файлы из Jinja2-шаблонов .j2. Модуль template подставляет переменные, условия и циклы в шаблон, а затем кладет итоговый файл на сервер. Частый пример: nginx.conf.j2, где server_name, upstream и port берутся из variables.'
      }
    ]),

    code(
      'site.yml: структура playbook',
      `- hosts: web
  become: true
  vars:
    nginx_port: 80
  tasks:
    - name: Install nginx
      apt:
        name: nginx
        state: present

    - name: Render nginx config
      template:
        src: nginx.conf.j2
        dest: /etc/nginx/sites-available/default
      notify: Reload nginx

    - name: Ensure nginx is running
      service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Reload nginx
      service:
        name: nginx
        state: reloaded`
    ),

    list('Роли', [
      {
        title: 'Что такое role',
        text: 'Role — способ разбить конфигурацию на логические модули: nginx, postgresql, docker, users, monitoring. Каждая роль должна быть переиспользуемой, тестируемой и понятной по структуре. В реальных компаниях Ansible часто построен именно на ролях, а не на одном огромном playbook.'
      },
      {
        title: 'Структура role',
        text: 'Базовая структура роли: tasks/main.yml для задач, handlers/main.yml для handlers, templates/ для .j2, files/ для статичных файлов, defaults/main.yml для переменных по умолчанию, vars/main.yml для более жестких переменных, meta/main.yml для зависимостей роли. Такая структура делает роль понятной и расширяемой.'
      },
      {
        title: 'Когда выносить в role',
        text: 'Роль нужна, когда настройка повторяется в нескольких playbook-ах или состоит из нескольких связанных задач. Например, установка nginx, шаблон конфига, handler reload и variables лучше живут в роли nginx. Для одной короткой одноразовой операции достаточно task в playbook.'
      }
    ]),

    code(
      'roles/nginx: структура',
      `roles/
  nginx/
    defaults/
      main.yml
    files/
    handlers/
      main.yml
    tasks/
      main.yml
    templates/
      nginx.conf.j2
    vars/
      main.yml
    meta/
      main.yml`
    ),

    list('Дополнительно', [
      {
        title: 'Ansible Vault',
        text: 'Ansible Vault шифрует секреты внутри проекта: пароли, tokens, приватные параметры подключения. Vault-файлы можно хранить в Git, но ключ расшифровки должен жить отдельно. На практике Vault полезен для учебных проектов и небольших инфраструктур, а в больших системах часто используется внешний secret manager.'
      },
      {
        title: 'ansible.cfg',
        text: 'ansible.cfg задает поведение проекта: путь к inventory, remote_user, private_key_file, roles_path, host_key_checking, forks, callback plugins. Это помогает не передавать одни и те же параметры в каждой команде и делает запуск Ansible предсказуемым.'
      },
      {
        title: 'Collections и Galaxy',
        text: 'Collections расширяют Ansible новыми модулями, ролями и plugins. Ansible Galaxy — каталог готовых collections и roles. Для Junior+ важно понимать, что community.docker, ansible.posix и другие collections подключаются отдельно и версионируются в requirements.yml.'
      }
    ])
  ]
}
