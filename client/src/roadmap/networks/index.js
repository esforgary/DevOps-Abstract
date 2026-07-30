import basics from './basics'
import balancers from './balancers'
import diagnostics from './diagnostics'
import dns from './dns'
import equipment from './equipment'
import interviews from './interviews'
import osi from './osi'
import protocols from './protocols'

export default {
  id: 'networks',
  title: 'Сети',
  icon: '🌐',
  shortDescription: 'OSI, протоколы, DNS, Linux-утилиты, балансировщики и настройка оборудования.',
  description: 'Сетевые знания нужны для деплоя, балансировки, базовой диагностики, понимания доступности сервисов и настройки серверов, роутеров, свичей, фаерволов и офисного оборудования. HTTP/API и Nginx вынесены следующими отдельными разделами.',
  spentSeconds: 0,
  nodes: [
    basics,
    osi,
    protocols,
    dns,
    balancers,
    diagnostics,
    equipment,
    interviews
  ]
}
