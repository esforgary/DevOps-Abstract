import source from '../other/monitoring'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'monitoring',
  title: 'Мониторинг',
  icon: '📈',
  shortDescription: 'Prometheus, Grafana, Alertmanager, exporters, Zabbix, SLO, RED/USE и практика.',
  description: 'Мониторинг показывает, работает ли система сейчас и где начинается деградация. Эту тему удобно проходить перед логами, troubleshooting, надежностью и incident response.',
  source
})
