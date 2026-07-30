import source from '../other/queues'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'queues',
  title: 'Очереди сообщений',
  icon: '📬',
  shortDescription: 'Kafka, RabbitMQ, Redis Streams, retry, DLQ, lag, consumer groups и идемпотентность.',
  description: 'Очереди нужны в микросервисах и фоновых процессах: они развязывают сервисы, сглаживают пики, позволяют повторять задачи и требуют отдельного мониторинга lag, DLQ и потребителей.',
  source
})
