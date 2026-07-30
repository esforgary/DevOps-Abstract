import files from './files'
import interviews from './interviews'
import monitoring from './monitoring'
import navigation from './navigation'
import practice from './practice'
import processes from './processes'
import shell from './shell'
import storage from './storage'

export default {
  id: 'linux',
  title: 'Linux',
  icon: '🐧',
  shortDescription: 'Базовые команды, файлы, shell, процессы, мониторинг, диски и сервисы.',
  description: 'Linux — один из самых больших и важных блоков DevOps: серверы, виртуалки и Kubernetes так или иначе опираются на Linux.',
  spentSeconds: 12600,
  nodes: [navigation, files, shell, processes, monitoring, storage, practice, interviews]
}
