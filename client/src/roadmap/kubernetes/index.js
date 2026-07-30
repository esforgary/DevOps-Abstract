import interviews from './interviews'
import objects from './objects'
import networking from './networking'
import theory from './theory'
import practice from './practice'
import troubleshooting from './troubleshooting'
import workloads from './workloads'

export default {
  id: 'kubernetes',
  title: 'Kubernetes',
  icon: '☸️',
  shortDescription: 'Pod, Deployment, Service, Ingress, ConfigMap и Helm.',
  description: 'Kubernetes — большой и сложный инструмент, поэтому его лучше изучать после Git, Linux, сетей, Docker, CI/CD и Ansible.',
  spentSeconds: 0,
  nodes: [theory, practice, objects, workloads, networking, troubleshooting, interviews]
}
