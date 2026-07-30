import source from '../other/reliability'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'reliability',
  title: 'Надежность',
  icon: '🧱',
  shortDescription: 'SLA/SLO/SLI, HA, backup/restore, RTO/RPO, capacity, degradation и SPOF.',
  description: 'Надежность идет после troubleshooting: сначала научиться находить проблемы, затем понять, как строить системы так, чтобы они ломались реже и восстанавливались быстрее.',
  source
})
