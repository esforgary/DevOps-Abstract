import basics from './basics'
import interviews from './interviews'
import inventory from './inventory'
import playbooks from './playbooks'
import practice from './practice'

export default {
  id: 'ansible',
  title: 'Ansible',
  icon: '📘',
  shortDescription: 'Инвентори, playbook, роли и автоматизация серверов.',
  description: 'Ansible управляет конфигурациями: одна управляющая машина выполняет инструкции и задачи на целевых хостах.',
  spentSeconds: 0,
  nodes: [basics, practice, inventory, playbooks, interviews]
}
