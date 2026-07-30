import commands from './commands'
import interviews from './interviews'
import practice from './practice'

export default {
  id: 'nginx',
  title: 'Nginx',
  icon: '🧭',
  shortDescription: 'Reverse proxy, server/location, upstream, proxy_pass, TLS, статика, логи и 502/504.',
  description: 'Nginx стоит изучать после HTTP/API: он часто является входной точкой приложения и главным местом диагностики proxy, TLS, headers, redirects и upstream-ошибок.',
  spentSeconds: 0,
  nodes: [commands, practice, interviews]
}
