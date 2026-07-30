import source from '../other/runbooks'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'runbooks',
  title: 'Runbooks',
  icon: '📒',
  shortDescription: 'Готовые инструкции для алертов, аварий, рутинных операций, rollback и восстановления.',
  description: 'Runbooks идут после incident response: это способ превратить опыт диагностики и аварий в короткие проверенные инструкции для повторяемых ситуаций.',
  source
})
