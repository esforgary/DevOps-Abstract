import source from '../other/security'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'security-access',
  title: 'Безопасность и доступы',
  icon: '🔐',
  shortDescription: 'IAM/RBAC, SSH, sudo, secrets, TLS, firewall, audit, CVE, hardening и least privilege.',
  description: 'Безопасность лучше учить после понимания базовой эксплуатации: тогда IAM, секреты, TLS, firewall, audit и production-доступы становятся не абстрактными правилами, а рабочими ограничениями.',
  source
})
