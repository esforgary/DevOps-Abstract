import source from '../other/troubleshooting'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'troubleshooting',
  title: 'Troubleshooting',
  icon: '🛠️',
  shortDescription: 'Симптом, impact, timeline, layered approach, метрики, логи, гипотезы и mitigation.',
  description: 'Troubleshooting стоит проходить после базовых технологий: он учит связывать Linux, сети, Docker, CI/CD, Kubernetes, мониторинг и логи в один порядок диагностики.',
  source
})
