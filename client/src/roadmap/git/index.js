import commands from './commands'
import interviews from './interviews'
import practice from './practice'
import theory from './theory'

export default {
  id: 'git',
  title: 'Git',
  icon: '🌿',
  shortDescription: 'Коммиты, ветки, удаленные репозитории и командная работа.',
  description: 'DevOps начинается с Git: конфиги, пайплайны, манифесты и код должны версионироваться.',
  spentSeconds: 27540,
  nodes: [theory, commands, practice, interviews]
}
