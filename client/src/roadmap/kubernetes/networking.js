import { list, paragraph, table } from '../helpers'

export default {
  id: 'kubernetes-networking',
  title: 'Сеть в Kubernetes',
  summary: 'Service, Ingress, DNS внутри кластера и NetworkPolicy.',
  blocks: [
    paragraph(
      'Что нужно понять',
      'Pod-ы могут пересоздаваться и менять IP. Поэтому доступ к приложению обычно строится через Service, а входящий HTTP-трафик через Ingress.'
    ),
    list('Оглавление сети Kubernetes', [
      {
        title: 'ClusterIP Service',
        text: 'ClusterIP — стандартный тип Service, доступный только внутри кластера. Он дает стабильный virtual IP и DNS-имя для группы Pod-ов, выбранных selector-ом. Это решает проблему: Pod-ы пересоздаются и меняют IP, а Service остается стабильной точкой доступа.'
      },
      {
        title: 'NodePort / LoadBalancer',
        text: 'NodePort открывает одинаковый порт на каждой ноде кластера, а LoadBalancer просит внешний балансировщик у облачного провайдера. В production чаще используют LoadBalancer или Ingress, а NodePort полезен для простых тестов и понимания механики.'
      },
      {
        title: 'Ingress',
        text: 'Ingress описывает HTTP/HTTPS-маршрутизацию: какой host и path отправлять в какой Service. Сам Ingress — это только правило; чтобы оно работало, нужен Ingress Controller, например nginx-ingress, Traefik или cloud controller.'
      },
      {
        title: 'NetworkPolicy',
        text: 'NetworkPolicy ограничивает сетевой доступ между Pod-ами и namespace-ами. По умолчанию во многих кластерах Pod-ы могут общаться свободно, а policy позволяет сделать модель “запрещено всё, разрешено только нужное”. Для работы NetworkPolicy нужен CNI-плагин, который ее поддерживает.'
      }
    ]),
    table('Команды сети Kubernetes', [
      {
        command: 'kubectl get svc',
        meaning: 'Показывает Service-объекты.',
        example: 'Когда приложение не доступно внутри кластера.',
        result: 'NAME   TYPE        CLUSTER-IP    PORT(S)\napi    ClusterIP   10.96.12.44   80/TCP'
      },
      {
        command: 'kubectl get ingress',
        meaning: 'Показывает Ingress-правила.',
        example: 'Когда домен не ведет на приложение.',
        result: 'NAME       CLASS   HOSTS             ADDRESS\napi-web    nginx   api.example.com   203.0.113.10'
      },
      {
        command: 'kubectl describe svc api',
        meaning: 'Показывает selector, endpoints и порты Service.',
        example: 'Если Service есть, но трафик не попадает в Pod.',
        result: 'Selector: app=api\nPort: http 80/TCP\nEndpoints: 10.244.1.12:3000,10.244.2.18:3000'
      }
    ])
  ]
}
