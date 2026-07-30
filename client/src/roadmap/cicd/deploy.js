import { list, paragraph } from '../helpers'

export default {
  id: 'cicd-deploy',
  title: 'Деплой в CI/CD',
  summary: 'Связь pipeline с окружениями, артефактами, health checks и автоматической доставкой.',
  blocks: [
    paragraph(
      'Что такое хороший деплой',
      'В CI/CD деплой - это этап, который доставляет уже проверенный артефакт в окружение. Важно знать, какой artifact развернут, кто запустил job, какие проверки прошли и где смотреть результат. Подробные стратегии release, rollback и incident response вынесены в отдельный эксплуатационный раздел.'
    ),
    list('Оглавление деплоя', [
      {
        title: 'Environment',
        text: 'Environment описывает место выкладки: dev, staging, production. Pipeline должен явно показывать, куда деплоится версия, какие variables используются и кто имеет право запускать production.'
      },
      {
        title: 'Artifact',
        text: 'Деплой должен брать готовый artifact из build stage: Docker image, package, archive или binary. Хорошая практика - build once, deploy many: один и тот же artifact проходит dev/staging/prod, а не пересобирается заново.'
      },
      {
        title: 'Deploy job',
        text: 'Deploy job обычно получает credentials, подключается к target-системе и применяет изменение: kubectl set image, helm upgrade, ansible-playbook, terraform apply или вызов API. Доступы deploy job должны быть минимальными.'
      },
      {
        title: 'Post-deploy check',
        text: 'После deploy pipeline должен выполнить health/smoke check и показать ссылку на logs, dashboard или environment. Зеленый deploy job без проверки сервиса не доказывает, что пользователям стало доступно приложение.'
      }
    ]),
    list('Оглавление деплоя: проверки', [
      {
        title: 'Health check',
        text: 'Health check показывает, что приложение живо на техническом уровне. Обычно /health отвечает, что процесс работает, а /ready — что приложение готово принимать трафик и подключилось к зависимостям. После деплоя важно проверять не только 200, но и смысл проверки.'
      },
      {
        title: 'Логи',
        text: 'После деплоя нужно смотреть логи приложения, proxy/ingress и системные события. Важны новые повторяющиеся ошибки, exceptions, timeout, connection refused, auth errors и проблемы миграций. Один случайный warning не всегда критичен, а стабильный поток ошибок — сигнал отката или фикса.'
      },
      {
        title: 'Метрики',
        text: 'Метрики показывают, ухудшилось ли поведение сервиса: latency, error rate, throughput, CPU, memory, рестарты, saturation и состояние зависимостей. Хороший деплой оценивают не только фактом “запустилось”, а тем, что пользователям не стало хуже.'
      }
    ])
  ]
}
