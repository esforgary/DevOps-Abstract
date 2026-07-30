import source from '../other/releaseIncident'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'release-incident',
  title: 'Release и Incident Response',
  icon: '🚑',
  shortDescription: 'Release, rollback, feature flags, migrations, incident response, communication и postmortem.',
  description: 'Этот раздел стоит проходить после надежности и безопасности: он показывает, как безопасно выпускать изменения, откатываться и вести production-инциденты.',
  source
})
