import source from '../other/logs'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'logs',
  title: 'Логи',
  icon: '📜',
  shortDescription: 'ELK, Loki + Grafana, источники логов, сборщики, parsing, retention и диагностика.',
  description: 'Логи объясняют события, которые метрики только подсвечивают. Сначала понять источники и сбор, затем научиться искать причину по request id, service, timestamp и уровню ошибки.',
  source
})
