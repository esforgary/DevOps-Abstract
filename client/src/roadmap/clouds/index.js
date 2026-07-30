import source from '../other/clouds'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'clouds',
  title: 'Облака',
  icon: '☁️',
  shortDescription: 'IaaS, PaaS, SaaS, VM, SSH, VPC, security groups, S3, managed services, IAM и стоимость.',
  description: 'Облака дают готовые building blocks для инфраструктуры: compute, network, storage, databases, Kubernetes, IAM, monitoring и automation. Сначала понять общие понятия, потом провайдера, который встречается в работе.',
  source
})
