import source from '../other/gitops'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'gitops',
  title: 'GitOps',
  icon: '🔁',
  shortDescription: 'Argo CD, Flux, desired state, sync, drift, Helm values, rollback и Kubernetes-доставка.',
  description: 'GitOps связывает Git, CI/CD и Kubernetes: Git хранит желаемое состояние, а controller применяет его в кластер и показывает drift, sync status и историю изменений.',
  source
})
