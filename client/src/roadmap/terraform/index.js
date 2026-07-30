import source from '../other/terraform'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'terraform',
  title: 'Terraform',
  icon: '🏗️',
  shortDescription: 'IaC, provider, resource, state, backend, modules, plan/apply и безопасные изменения.',
  description: 'Terraform описывает инфраструктуру как код. Его логично учить после облаков: сначала понять ресурсы руками, затем описывать их через provider, state, modules и reviewable plan.',
  source
})
