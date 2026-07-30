import { list, paragraph, table } from '../helpers'

export default {
  id: 'kubernetes-workloads',
  title: 'Workloads',
  summary: 'Pod, Deployment, StatefulSet, DaemonSet и Job.',
  blocks: [
    paragraph(
      'Как мыслить в Kubernetes',
      'Kubernetes не запускает приложение напрямую как одну команду. В манифесте описывается желаемое состояние, а control plane старается привести кластер к нему.'
    ),
    list('Оглавление workload-объектов', [
      {
        title: 'Pod',
        text: 'Pod — минимальная единица, которую Kubernetes планирует на ноду. Внутри может быть один или несколько контейнеров, общая сеть и volumes. Обычно Pod не создают вручную для приложения, потому что при падении им должен управлять контроллер: Deployment, StatefulSet, DaemonSet или Job.'
      },
      {
        title: 'Deployment',
        text: 'Deployment используют для stateless-приложений. Он создает ReplicaSet, следит за количеством replicas, умеет rolling update и rollback. На собеседовании можно сказать: Deployment отвечает за то, чтобы нужное число Pod-ов нужной версии постоянно было запущено.'
      },
      {
        title: 'StatefulSet',
        text: 'StatefulSet нужен для stateful-нагрузок, где важны стабильные имена Pod, порядок запуска/остановки и постоянные volumes. Примеры: базы данных, брокеры, кластеры с лидерством. Он сложнее Deployment, потому что состояние нужно сохранять и мигрировать аккуратно.'
      },
      {
        title: 'Job/CronJob',
        text: 'Job запускает задачу до успешного завершения: миграцию, импорт данных, бэкап. CronJob делает то же по расписанию. Отличие от Deployment: Deployment должен работать постоянно, а Job должен завершиться с кодом успеха.'
      }
    ]),
    table('Команды workloads', [
      {
        command: 'kubectl get pods',
        meaning: 'Показывает Pod в namespace.',
        example: 'Первый шаг диагностики приложения.',
        result: 'NAME                         READY   STATUS    RESTARTS   AGE\napi-7d9c8f5f6d-xk2l9        1/1     Running   0          12m'
      },
      {
        command: 'kubectl rollout status deployment/api',
        meaning: 'Показывает состояние rollout.',
        example: 'После деплоя новой версии.',
        result: 'deployment "api" successfully rolled out'
      },
      {
        command: 'kubectl rollout undo deployment/api',
        meaning: 'Откатывает Deployment на предыдущую ревизию.',
        example: 'Если новая версия сломала сервис.',
        result: 'deployment.apps/api rolled back'
      }
    ])
  ]
}
