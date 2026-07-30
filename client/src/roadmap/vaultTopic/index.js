import source from '../other/vault'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'vault',
  title: 'Vault',
  icon: '🔑',
  shortDescription: 'Секреты, KV, auth methods, policies, tokens, dynamic secrets, rotation, audit и Kubernetes-интеграция.',
  description: 'Vault стоит изучать после безопасности и доступов: это отдельный инструмент для хранения, выдачи, ротации, аудита и отзыва секретов в production-инфраструктуре.',
  source
})
