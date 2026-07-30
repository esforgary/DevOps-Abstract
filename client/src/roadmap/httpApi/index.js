import http from '../networks/http'
import httpStatuses from '../networks/httpStatuses'
import productionErrors from '../networks/productionErrors'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'http-api',
  title: 'HTTP/API',
  icon: '🌍',
  shortDescription: 'HTTP/TLS, статусы 1xx-5xx, headers, API-ошибки и production-диагностика.',
  description: 'HTTP/API изучается сразу после сетевой базы: это язык web-сервисов, ingress, reverse proxy, балансировщиков, браузеров, backend API и production-ошибок.',
  source: {
    summary: 'HTTP/TLS, статусы, headers, API-ошибки, proxy, upstream, timeout, auth и rate limit.',
    blocks: [
      ...http.blocks,
      ...httpStatuses.blocks,
      ...productionErrors.blocks
    ]
  }
})
