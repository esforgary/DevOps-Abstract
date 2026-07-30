import source from '../other/databases'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'databases',
  title: 'Базы',
  icon: '🗄️',
  shortDescription: 'PostgreSQL, Redis, MongoDB, ClickHouse, backup, restore, репликация и мониторинг.',
  description: 'Базы стоит изучать после основных DevOps-блоков: приложение почти всегда зависит от данных, а DevOps должен понимать подключение, доступы, backup/restore, репликацию, мониторинг и аварийное восстановление.',
  source
})
