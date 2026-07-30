import { code, list, paragraph, table } from '../helpers'

export default {
  id: 'ansible-playbooks',
  title: 'Playbooks',
  summary: 'Tasks, modules, handlers, templates и идемпотентность.',
  blocks: [
    paragraph(
      'Главная идея',
      'Playbook описывает желаемое состояние сервера: пакеты установлены, конфиг лежит в нужном месте, сервис запущен. Хороший playbook можно запускать много раз без лишних изменений.'
    ),
    code(
      'Пример playbook',
      '- hosts: web\n  become: true\n  tasks:\n    - name: Install nginx\n      apt:\n        name: nginx\n        state: present\n    - name: Ensure nginx is running\n      service:\n        name: nginx\n        state: started\n        enabled: true'
    ),
    list('Оглавление playbook', [
      {
        title: 'Module',
        text: 'Module — готовое идемпотентное действие Ansible: apt ставит пакеты, copy копирует файл, template рендерит Jinja2-шаблон, service управляет сервисом, user создает пользователя, file управляет правами и директориями. Лучше использовать module, чем shell-команды, потому что module понимает состояние системы.'
      },
      {
        title: 'Handler',
        text: 'Handler — задача, которая запускается только если другая task сообщила об изменении через notify. Классический пример: изменился nginx.conf, значит нужно reload nginx. Если конфиг не поменялся, handler не сработает, и сервис не будет перезапускаться без причины.'
      },
      {
        title: 'Idempotency',
        text: 'Idempotency означает, что повторный запуск playbook приводит к тому же состоянию и не делает лишних изменений. Например, если nginx уже установлен, task apt не должен заново “менять” систему. Это ключевое отличие Ansible от случайного bash-скрипта.'
      }
    ]),
    table('Команды playbook', [
      {
        command: 'ansible-playbook -i inventory.ini site.yml --check',
        meaning: 'Показывает, что изменится, без применения.',
        example: 'Перед запуском на production.',
        result: 'PLAY RECAP\nweb-01 : ok=8 changed=2 unreachable=0 failed=0'
      },
      {
        command: 'ansible-playbook -i inventory.ini site.yml',
        meaning: 'Применяет playbook к серверам.',
        example: 'Когда изменения проверены.',
        result: 'PLAY RECAP\nweb-01 : ok=10 changed=2 unreachable=0 failed=0'
      }
    ])
  ]
}
