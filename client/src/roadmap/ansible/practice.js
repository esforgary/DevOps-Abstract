import { code, practiceGuide, table } from '../helpers'

export default {
  id: 'ansible-practice',
  title: 'Практика',
  summary: 'Проект Ansible, inventory, playbook, role, Vault и безопасный запуск.',
  blocks: [
    practiceGuide('Ansible-процессы от А до Я', [
      {
        title: 'Подготовить проект',
        goal: 'Разложить Ansible-проект по понятным файлам: ansible.cfg, inventory, group_vars, playbook и roles.',
        steps: [
          {
            title: 'Сделать директорию проекта',
            text: 'В отдельной папке должны лежать только файлы Ansible-проекта: конфиг, inventory, playbook-и, переменные и роли. Такая структура хранится в Git и позволяет быстро понять, где менять hosts, где variables, а где логика настройки сервера.',
            commands: ['mkdir ansible-notes', 'cd ansible-notes', 'mkdir -p inventory group_vars host_vars roles playbooks'],
            result: 'Появляется каркас проекта с отдельными директориями под inventory, variables, roles и playbooks.',
            verify: 'Команда ls показывает inventory, group_vars, host_vars, roles и playbooks.'
          },
          {
            title: 'Описать ansible.cfg',
            text: 'ansible.cfg хранит базовые настройки проекта, чтобы каждую команду не приходилось запускать с длинным набором флагов. Здесь указывается inventory, remote_user, путь к ролям, отключение host_key_checking для учебного стенда и более читаемый вывод.',
            commands: ['nano ansible.cfg', 'ansible --version'],
            result: 'Ansible видит локальный ansible.cfg и использует inventory из проекта.',
            verify: 'ansible --version показывает строку config file = .../ansible.cfg.'
          },
          {
            title: 'Описать inventory',
            text: 'В inventory задаются группы серверов. Для учебного стенда достаточно групп web и db, а для реальной инфраструктуры обычно добавляются окружения dev, staging, production. Переменные подключения лучше выносить в group_vars, чтобы inventory не превращался в длинную нечитаемую строку.',
            commands: ['nano inventory/hosts.ini', 'ansible-inventory --list'],
            result: 'Ansible видит группы web, db и all:vars.',
            verify: 'ansible-inventory --list показывает hosts и group variables в JSON.'
          },
          {
            title: 'Настроить SSH-доступ',
            text: 'На целевом сервере должен существовать пользователь для деплоя или администрирования. SSH-ключ control node добавляется в authorized_keys этого пользователя. Для административных задач пользователю нужны sudo-права, а в Ansible включается become.',
            commands: ['ssh deploy@web-01', 'ansible all -m ping'],
            result: 'Обычный SSH и Ansible ping проходят без пароля или с ожидаемым ключом.',
            verify: 'ansible all -m ping возвращает SUCCESS и ping: pong.'
          }
        ],
        check: 'Подготовка завершена, если ansible.cfg подхватывается автоматически, inventory читается, SSH-доступ работает, а ansible all -m ping возвращает SUCCESS.'
      },
      {
        title: 'Написать плейбук',
        goal: 'Написать site.yml, который устанавливает Nginx, кладет конфиг из template, запускает сервис и проверяется повторным запуском.',
        steps: [
          {
            title: 'Определить цель playbook',
            text: 'Перед YAML-файлом фиксируется желаемое состояние: пакет nginx установлен, конфиг лежит в /etc/nginx/sites-available/default, сервис nginx запущен и включен в автозагрузку. Такая формулировка помогает писать playbook декларативно, а не как случайный набор shell-команд.',
            commands: ['nano playbooks/site.yml'],
            result: 'В playbooks/site.yml появляется play для группы web.',
            verify: 'В playbook указаны hosts: web и become: true.'
          },
          {
            title: 'Добавить variables',
            text: 'Переменные, которые могут отличаться по окружениям, выносятся в group_vars/web.yml: nginx_port, server_name, app_upstream. Тогда один и тот же playbook можно применять к dev, staging и production с разными значениями.',
            commands: ['nano group_vars/web.yml'],
            result: 'group_vars/web.yml содержит значения nginx_port, server_name и app_upstream.',
            verify: 'ansible-inventory --host web-01 показывает эти variables.'
          },
          {
            title: 'Добавить tasks',
            text: 'Tasks описывают состояние сервера через модули: apt устанавливает пакет, template рендерит конфиг, file управляет директориями и правами, service запускает nginx. Команды shell лучше оставлять только для случаев, где нет подходящего module.',
            commands: ['ansible-playbook playbooks/site.yml --syntax-check'],
            result: 'Синтаксис playbook корректный.',
            verify: 'syntax-check завершается без ошибок.'
          },
          {
            title: 'Добавить handler',
            text: 'Template task должна уведомлять handler Reload nginx только при изменении конфига. Это решает частую проблему: сервис не перезапускается на каждом запуске playbook, а только когда конфигурация действительно поменялась.',
            commands: ['ansible-playbook playbooks/site.yml --check --diff'],
            result: 'В check mode видно, изменится ли nginx.conf и будет ли вызван handler.',
            verify: 'Если шаблон не менялся, повторный check не показывает лишний changed.'
          },
          {
            title: 'Применить и проверить',
            text: 'После syntax-check и check/diff playbook применяется на группе web. Затем проверяется HTTP-ответ, статус сервиса и повторный запуск для идемпотентности. Второй запуск должен показать changed=0 или минимальные ожидаемые изменения.',
            commands: [
              'ansible-playbook playbooks/site.yml --limit web',
              'curl -I http://web-01',
              'ansible web -m service -a "name=nginx" --become',
              'ansible-playbook playbooks/site.yml --limit web'
            ],
            result: 'Nginx установлен, конфиг применен, HTTP отвечает, повторный запуск не меняет систему.',
            verify: 'PLAY RECAP второго запуска показывает changed=0.'
          }
        ],
        check: 'Playbook готов, если он проходит syntax-check, check/diff, применяет состояние сервера, вызывает handler только при изменении и повторно запускается идемпотентно.'
      },
      {
        title: 'Написать роль',
        goal: 'Перенести настройку Nginx из playbook в role, чтобы ее можно было переиспользовать в разных проектах и окружениях.',
        steps: [
          {
            title: 'Создать структуру role',
            text: 'Роль должна иметь предсказуемые директории: tasks для действий, handlers для перезапусков, templates для .j2, defaults для переменных по умолчанию, vars для более жестких значений, files для статичных файлов, meta для зависимостей.',
            commands: ['ansible-galaxy role init roles/nginx', 'find roles/nginx -maxdepth 2 -type f'],
            result: 'В roles/nginx появляется стандартная структура Ansible role.',
            verify: 'Внутри есть tasks/main.yml, handlers/main.yml, templates и defaults/main.yml.'
          },
          {
            title: 'Заполнить defaults',
            text: 'defaults/main.yml хранит значения, которые можно безопасно переопределить снаружи: nginx_port, server_name, app_upstream, worker_processes. Defaults должны быть универсальными, без секретов и без привязки к одному серверу.',
            commands: ['nano roles/nginx/defaults/main.yml'],
            result: 'У роли появились настройки по умолчанию.',
            verify: 'Переменные роли можно переопределить через group_vars/web.yml.'
          },
          {
            title: 'Перенести tasks',
            text: 'В tasks/main.yml переносятся задачи установки пакета, создания директорий, рендера template и запуска сервиса. Если задач становится много, их можно разбить на install.yml, configure.yml, service.yml и подключить через import_tasks.',
            commands: ['nano roles/nginx/tasks/main.yml'],
            result: 'Логика настройки Nginx живет внутри роли, а не в огромном site.yml.',
            verify: 'site.yml содержит roles: nginx, а не длинный список nginx tasks.'
          },
          {
            title: 'Перенести handler',
            text: 'Handler reload nginx переносится в handlers/main.yml. Task template внутри роли вызывает notify: Reload nginx. Название handler должно совпадать с notify, иначе Ansible завершится ошибкой.',
            commands: ['nano roles/nginx/handlers/main.yml'],
            result: 'Роль самостоятельно управляет reload сервиса при изменении конфига.',
            verify: 'При изменении template в выводе playbook виден RUNNING HANDLER [nginx : Reload nginx].'
          },
          {
            title: 'Добавить template',
            text: 'Файл nginx.conf.j2 лежит в templates/. Внутри используются variables из defaults и group_vars: server_name, nginx_port, app_upstream. Template не должен содержать захардкоженные адреса production, если роль должна переиспользоваться.',
            commands: ['nano roles/nginx/templates/nginx.conf.j2'],
            result: 'Конфиг Nginx генерируется из Jinja2-шаблона.',
            verify: 'ansible-playbook --check --diff показывает diff итогового /etc/nginx/sites-available/default.'
          },
          {
            title: 'Подключить role в site.yml',
            text: 'В site.yml остается короткий play: hosts, become и roles. Это делает верхний уровень понятным: playbook выбирает целевые hosts и подключает готовые логические блоки конфигурации.',
            commands: ['nano playbooks/site.yml', 'ansible-playbook playbooks/site.yml --syntax-check'],
            result: 'site.yml подключает roles/nginx.',
            verify: 'syntax-check проходит, а запуск playbook применяет роль.'
          }
        ],
        check: 'Роль готова, если вся настройка Nginx находится в roles/nginx, переменные переопределяются через group_vars, handler работает по notify, а site.yml остается коротким.'
      },
      {
        title: 'Добавить Vault',
        goal: 'Зашифровать секреты Ansible и подключить их к playbook без хранения паролей открытым текстом.',
        steps: [
          {
            title: 'Выделить секреты',
            text: 'К секретам относятся пароли, tokens, private keys, API keys, credentials для registry и базы данных. Обычные параметры вроде порта или server_name не нужно шифровать, чтобы конфигурация оставалась читаемой.',
            commands: ['mkdir -p group_vars/production', 'nano group_vars/production/vars.yml'],
            result: 'Открытые variables отделены от секретных variables.',
            verify: 'В открытых файлах нет паролей, tokens и приватных ключей.'
          },
          {
            title: 'Создать vault-файл',
            text: 'Секреты удобно хранить рядом с переменными окружения, например group_vars/production/vault.yml. Файл шифруется Ansible Vault и может лежать в Git, но пароль от Vault должен храниться отдельно.',
            commands: ['ansible-vault create group_vars/production/vault.yml'],
            result: 'Создан зашифрованный файл vault.yml.',
            verify: 'Внутри файла виден заголовок $ANSIBLE_VAULT, а не открытый YAML.'
          },
          {
            title: 'Подключить vault variables',
            text: 'Playbook и roles используют variables как обычные значения, например db_password или registry_token. Разница только в том, что источник этих значений находится в зашифрованном vault.yml.',
            commands: ['ansible-vault view group_vars/production/vault.yml'],
            result: 'Vault-файл расшифровывается только при наличии пароля.',
            verify: 'Без vault password запуск playbook падает с ошибкой расшифровки.'
          },
          {
            title: 'Запуск с Vault',
            text: 'Для ручного запуска используется --ask-vault-pass. Для CI/CD лучше применять --vault-password-file, но сам файл с паролем не должен попадать в Git. В GitLab CI пароль можно передать через protected masked variable.',
            commands: [
              'ansible-playbook playbooks/site.yml --ask-vault-pass',
              'ansible-playbook playbooks/site.yml --vault-password-file .vault-pass'
            ],
            result: 'Playbook получает secrets из Vault и не раскрывает их в репозитории.',
            verify: 'git grep по паролю или token не находит секреты в открытом виде.'
          }
        ],
        check: 'Vault настроен, если секреты лежат в зашифрованном файле, пароль расшифровки хранится отдельно, а playbook запускается с --ask-vault-pass или --vault-password-file.'
      },
      {
        title: 'Безопасный запуск',
        goal: 'Перед применением изменений проверять target hosts, diff, ограничение --limit, tags и идемпотентность.',
        steps: [
          {
            title: 'Проверить inventory и hosts',
            text: 'Перед изменениями нужно увидеть, какие hosts попадут под запуск. Ошибка в inventory или широкая группа all может изменить не те серверы. Для точечного запуска применяется --limit.',
            commands: ['ansible-inventory --graph', 'ansible-playbook playbooks/site.yml --list-hosts', 'ansible-playbook playbooks/site.yml --limit web-01 --list-hosts'],
            result: 'Список целевых hosts понятен до применения задач.',
            verify: '--list-hosts показывает только ожидаемые серверы.'
          },
          {
            title: 'Проверить syntax и dry run',
            text: 'Сначала запускается syntax-check, затем check mode и diff. Это показывает, какие файлы изменятся и какие задачи будут отмечены changed. Check mode не идеален для всех модулей, но как базовая защита он полезен.',
            commands: [
              'ansible-playbook playbooks/site.yml --syntax-check',
              'ansible-playbook playbooks/site.yml --check --diff --limit web'
            ],
            result: 'Ошибки YAML, неправильные modules и неожиданные diff видны до реального применения.',
            verify: 'Нет failed/unreachable, diff соответствует ожидаемым изменениям.'
          },
          {
            title: 'Применить ограниченно',
            text: 'Первый реальный запуск лучше делать на одном host или staging-группе. После успешной проверки можно расширять --limit на всю группу. Это уменьшает blast radius при ошибке.',
            commands: ['ansible-playbook playbooks/site.yml --limit web-01', 'ansible-playbook playbooks/site.yml --limit web'],
            result: 'Изменения сначала применены к одному серверу, затем к группе.',
            verify: 'PLAY RECAP не содержит failed и unreachable.'
          },
          {
            title: 'Использовать tags',
            text: 'Tags позволяют запускать только часть playbook: users, packages, nginx, firewall. Это удобно для больших ролей, но tags не должны превращаться в замену нормальной структуры roles.',
            commands: ['ansible-playbook playbooks/site.yml --tags nginx', 'ansible-playbook playbooks/site.yml --skip-tags firewall'],
            result: 'Выполняется только нужная часть задач.',
            verify: 'В выводе playbook видны только tasks с выбранными tags.'
          },
          {
            title: 'Проверить идемпотентность',
            text: 'После успешного применения playbook запускается повторно. Если changed снова высокий, значит какая-то task неидемпотентна: shell без creates/removes, template с меняющимся timestamp, command вместо module или неправильная проверка состояния.',
            commands: ['ansible-playbook playbooks/site.yml --limit web', 'ansible-playbook playbooks/site.yml --limit web'],
            result: 'Повторный запуск показывает changed=0 или только ожидаемые изменения.',
            verify: 'PLAY RECAP второго запуска не содержит неожиданных changed.'
          }
        ],
        check: 'Безопасный процесс готов, если перед запуском видны target hosts, check/diff проходит, --limit снижает риск, tags помогают точечно применять изменения, а повторный запуск подтверждает идемпотентность.'
      }
    ]),

    code(
      'Структура проекта',
      `ansible-notes/
  ansible.cfg
  inventory/
    hosts.ini
  group_vars/
    web.yml
    production/
      vars.yml
      vault.yml
  host_vars/
  playbooks/
    site.yml
  roles/
    nginx/
      defaults/main.yml
      handlers/main.yml
      tasks/main.yml
      templates/nginx.conf.j2`
    ),

    code(
      'ansible.cfg',
      `[defaults]
inventory = inventory/hosts.ini
roles_path = roles
remote_user = deploy
host_key_checking = False
stdout_callback = yaml
retry_files_enabled = False

[privilege_escalation]
become = True
become_method = sudo`
    ),

    code(
      'inventory/hosts.ini',
      `[web]
web-01 ansible_host=10.0.1.10
web-02 ansible_host=10.0.1.11

[db]
db-01 ansible_host=10.0.2.10

[production:children]
web
db

[all:vars]
ansible_user=deploy`
    ),

    code(
      'group_vars/web.yml',
      `nginx_port: 80
server_name: notes.example.com
app_upstream: http://127.0.0.1:3000
nginx_packages:
  - nginx`
    ),

    code(
      'playbooks/site.yml',
      `- hosts: web
  become: true
  roles:
    - nginx`
    ),

    code(
      'roles/nginx/defaults/main.yml',
      `nginx_port: 80
server_name: localhost
app_upstream: http://127.0.0.1:3000
nginx_packages:
  - nginx`
    ),

    code(
      'roles/nginx/tasks/main.yml',
      `- name: Install nginx packages
  apt:
    name: "{{ nginx_packages }}"
    state: present
    update_cache: true

- name: Render nginx config
  template:
    src: nginx.conf.j2
    dest: /etc/nginx/sites-available/default
    owner: root
    group: root
    mode: "0644"
  notify: Reload nginx

- name: Ensure nginx is enabled and running
  service:
    name: nginx
    state: started
    enabled: true`
    ),

    code(
      'roles/nginx/handlers/main.yml',
      `- name: Reload nginx
  service:
    name: nginx
    state: reloaded`
    ),

    code(
      'roles/nginx/templates/nginx.conf.j2',
      `server {
  listen {{ nginx_port }};
  server_name {{ server_name }};

  location / {
    proxy_pass {{ app_upstream }};
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}`
    ),

    table('Команды практики Ansible', [
      {
        command: 'ansible-inventory --graph',
        meaning: 'Показывает группы и hosts из inventory.',
        example: 'Проверка перед запуском playbook.',
        note: 'Inventory graph',
        result: '@all:\n  |--@ungrouped:\n  |--@web:\n  |  |--web-01\n  |  |--web-02\n  |--@db:\n  |  |--db-01'
      },
      {
        command: 'ansible all -m ping',
        meaning: 'Проверяет SSH-доступ и Python на managed nodes.',
        example: 'Перед настройкой серверов.',
        note: 'Ping',
        result: 'web-01 | SUCCESS => {"changed": false, "ping": "pong"}'
      },
      {
        command: 'ansible-playbook playbooks/site.yml --syntax-check',
        meaning: 'Проверяет YAML и структуру playbook без подключения к серверам.',
        example: 'После изменения playbook или role.',
        note: 'Syntax check',
        result: 'playbook: playbooks/site.yml'
      },
      {
        command: 'ansible-playbook playbooks/site.yml --check --diff --limit web',
        meaning: 'Показывает план изменений и diff без реального применения.',
        example: 'Перед запуском на staging или production.',
        note: 'Dry run',
        result: 'PLAY RECAP\nweb-01 : ok=8 changed=2 unreachable=0 failed=0'
      },
      {
        command: 'ansible-playbook playbooks/site.yml --limit web',
        meaning: 'Применяет playbook к группе web.',
        example: 'После успешного check/diff.',
        note: 'Apply',
        result: 'PLAY RECAP\nweb-01 : ok=10 changed=2 unreachable=0 failed=0'
      },
      {
        command: 'ansible-vault create group_vars/production/vault.yml',
        meaning: 'Создает зашифрованный файл с секретами.',
        example: 'Для production-паролей и tokens.',
        note: 'Vault',
        result: 'New Vault password:\nConfirm New Vault password:'
      }
    ])
  ]
}
