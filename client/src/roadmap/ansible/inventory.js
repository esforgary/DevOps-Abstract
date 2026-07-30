import { code, list, paragraph, table } from '../helpers'

export default {
  id: 'ansible-inventory',
  title: 'Inventory',
  summary: 'Группы хостов, переменные и подключение по SSH.',
  blocks: [
    paragraph(
      'Что такое inventory',
      'Inventory описывает серверы, которыми управляет Ansible. Их группируют по роли или окружению: web, db, staging, production.'
    ),
    code(
      'inventory.ini',
      '[web]\nweb-01 ansible_host=10.0.1.10\nweb-02 ansible_host=10.0.1.11\n\n[db]\ndb-01 ansible_host=10.0.2.10\n\n[all:vars]\nansible_user=deploy'
    ),
    list('Оглавление inventory', [
      {
        title: 'Группы',
        text: 'Группы позволяют запускать playbook только на нужной части инфраструктуры: web, db, monitoring, staging, production. Один хост может входить в несколько групп. Это удобно, когда один playbook содержит роли для разных типов серверов.'
      },
      {
        title: 'Переменные',
        text: 'Переменные хранят отличия между хостами и окружениями: версии пакетов, пути, пользователей, порты, feature flags. Их можно задавать в inventory, group_vars, host_vars, роли или передавать при запуске. Важно не хранить секреты открытым текстом, для этого используют Ansible Vault или внешние secret manager.'
      },
      {
        title: 'SSH-доступ',
        text: 'Ansible обычно подключается к Linux-серверам по SSH и выполняет модули удаленно. Поэтому заранее нужны пользователь, ключ, доступ до host:22, Python на целевой машине и права sudo/become для административных задач. Если Ansible не работает, сначала проверяют обычный ssh.'
      }
    ]),
    table('Команды inventory', [
      {
        command: 'ansible-inventory -i inventory.ini --list',
        meaning: 'Показывает inventory в структурированном виде.',
        example: 'Проверить, что группы и переменные прочитались правильно.',
        result: '{"web":{"hosts":["web-01","web-02"]},"db":{"hosts":["db-01"]}}'
      },
      {
        command: 'ansible all -i inventory.ini -m ping',
        meaning: 'Проверяет доступность всех хостов.',
        example: 'Перед запуском playbook.',
        result: 'web-01 | SUCCESS => {"ping": "pong"}\nweb-02 | SUCCESS => {"ping": "pong"}'
      }
    ])
  ]
}
