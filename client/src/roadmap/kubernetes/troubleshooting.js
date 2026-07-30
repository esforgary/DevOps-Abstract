import { list, paragraph, table } from '../helpers'

export default {
  id: 'kubernetes-troubleshooting',
  title: 'Диагностика',
  summary: 'describe, logs, events, exec и типовые причины падений.',
  blocks: [
    paragraph(
      'Порядок диагностики',
      'Сначала смотреть статус Pod, потом describe и events, затем логи контейнера. Если приложение живое, проверять Service, Ingress, DNS, секреты и переменные окружения.'
    ),
    list('Оглавление диагностики Pod', [
      {
        title: 'CrashLoopBackOff',
        text: 'CrashLoopBackOff означает, что контейнер стартует, падает, Kubernetes пытается перезапустить его снова и увеличивает задержку между попытками. Порядок диагностики: kubectl logs --previous, kubectl describe pod, env/config/secrets, команда запуска, подключение к базе и exit code приложения.'
      },
      {
        title: 'ImagePullBackOff',
        text: 'ImagePullBackOff означает, что kubelet не может скачать container image. Частые причины: неправильное имя image, несуществующий tag, приватный registry без imagePullSecret, нет доступа к registry или rate limit. Проверять events в describe pod — там обычно прямо написана причина.'
      },
      {
        title: 'Pending',
        text: 'Pending означает, что Pod еще не запущен на ноде. Если он долго остается Pending, scheduler не может подобрать место или ждет ресурс. Частые причины: нехватка CPU/RAM, nodeSelector/affinity, taints без tolerations, недоступный PVC или ограничения namespace quota.'
      }
    ]),
    table('Команды диагностики Kubernetes', [
      {
        command: 'kubectl describe pod api-7d9c8f5f6d-xk2l9',
        meaning: 'Показывает события, volume, env, image и причины проблем Pod.',
        example: 'Когда статус Pod не Running или есть рестарты.',
        result: 'Events:\n  Pulled     Successfully pulled image "api:1.4.2"\n  Started    Started container api'
      },
      {
        command: 'kubectl logs deployment/api --tail=100',
        meaning: 'Показывает последние строки логов Deployment.',
        example: 'Когда нужно быстро увидеть ошибку приложения.',
        result: 'INFO server started on :3000\nERROR database connection timeout'
      },
      {
        command: 'kubectl exec -it deployment/api -- sh',
        meaning: 'Открывает shell внутри контейнера.',
        example: 'Для точечной диагностики окружения контейнера.',
        result: '/app $'
      }
    ])
  ]
}
