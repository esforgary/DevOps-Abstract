import { list, paragraph } from '../helpers'

export default {
  id: 'k8s-objects',
  title: 'Объекты',
  summary: 'Pod, Deployment, Service.',
  blocks: [
    paragraph('Что такое объект', 'В Kubernetes почти все описывается YAML-манифестами: что запустить, сколько реплик, как открыть доступ и где хранить конфиг.'),
    list('Оглавление объектов Kubernetes', [
      {
        title: 'Pod',
        text: 'Pod — одна или несколько контейнерных программ, которые запускаются вместе и делят сеть и volumes. Контейнеры внутри Pod видят друг друга через localhost. Обычно приложение запускают не голым Pod, а через Deployment или другой контроллер.'
      },
      {
        title: 'Deployment',
        text: 'Deployment управляет stateless-приложением: создает ReplicaSet, поддерживает нужное число replicas, делает rolling update и позволяет rollback. Если Pod падает, Deployment через ReplicaSet создаст новый, чтобы вернуть желаемое состояние.'
      },
      {
        title: 'Service',
        text: 'Service дает стабильную точку доступа к группе Pod-ов. Pod-ы могут пересоздаваться и менять IP, но Service остается с постоянным DNS-именем и virtual IP. Он выбирает Pod-ы по labels через selector.'
      },
      {
        title: 'Ingress',
        text: 'Ingress описывает HTTP/HTTPS-маршрутизацию снаружи к сервисам внутри кластера: host, path, TLS и backend Service. Важно помнить: Ingress работает только если установлен Ingress Controller, который реально принимает трафик.'
      },
      {
        title: 'ConfigMap',
        text: 'ConfigMap хранит несекретные настройки приложения: env-переменные, конфиги, feature flags, параметры запуска. Его можно подключать как переменные окружения или файлы. Пароли и токены в ConfigMap класть нельзя — для этого есть Secret.'
      },
      {
        title: 'Secret',
        text: 'Хранит чувствительные значения. Важно понимать, что это не магическая защита, а объект Kubernetes с отдельными правилами доступа.'
      }
    ]),
    list('Оглавление Kubernetes: практика', [
      {
        title: 'Поставить локальный кластер',
        text: 'Для старта подойдет kind, minikube или Docker Desktop Kubernetes. Цель — не production-кластер, а безопасная песочница, где можно создавать Pod, Deployment, Service, Ingress и ломать их без риска.'
      },
      {
        title: 'Задеплоить приложение вручную',
        text: 'Нужно уметь написать Deployment и Service руками, применить через kubectl apply, проверить Pod, посмотреть логи и открыть доступ. Это база перед Helm и GitOps.'
      },
      {
        title: 'Разобраться с probes',
        text: 'Readiness probe говорит, готов ли Pod принимать трафик. Liveness probe говорит, нужно ли перезапустить контейнер. Startup probe помогает долгостартующим приложениям не падать раньше времени.'
      },
      {
        title: 'Собрать полный стек приложения',
        text: 'Практика junior+ — поднять приложение, базу, ConfigMap, Secret, Service и Ingress. Так становится понятно, как части Kubernetes связаны между собой.'
      },
      {
        title: 'Написать Helm chart',
        text: 'Helm нужен, чтобы параметризовать манифесты и переиспользовать деплой. Важно понять values.yaml, templates, release, upgrade, rollback и отличие chart от обычной папки YAML.'
      }
    ]),
    list('Вопросы для самопроверки', [
      {
        title: 'Чем отличаются Deployment, StatefulSet и DaemonSet?',
        text: 'Deployment используют для stateless-приложений: API, web, workers. StatefulSet нужен, когда важны стабильные имена Pod, порядок запуска и постоянные volumes, например для баз данных. DaemonSet запускает по одному Pod на каждой подходящей ноде, часто для агентов логов, мониторинга или сетевых компонентов.'
      },
      {
        title: 'Какие типы Service бывают в Kubernetes?',
        text: 'ClusterIP открывает сервис внутри кластера, NodePort открывает порт на нодах, LoadBalancer просит внешний балансировщик у облака, ExternalName делает DNS-псевдоним на внешний адрес. На практике чаще всего встречаются ClusterIP внутри кластера и LoadBalancer/Ingress для внешнего доступа.'
      },
      {
        title: 'Почему Pod, а не контейнер, считается минимальной единицей?',
        text: 'Kubernetes планирует и управляет Pod-ом. Внутри Pod может быть один или несколько контейнеров, которые делят network namespace, localhost и volumes. Поэтому sidecar-контейнеры вроде proxy или log-agent могут жить рядом с основным приложением.'
      },
      {
        title: 'В чем разница между Ingress и Ingress Controller?',
        text: 'Ingress — это YAML-правила маршрутизации HTTP/HTTPS: host, path, backend service. Ingress Controller — реальный компонент, например nginx-ingress или Traefik, который читает эти правила и настраивает proxy. Без controller объект Ingress сам по себе ничего не маршрутизирует.'
      },
      {
        title: 'Как работает HPA?',
        text: 'Horizontal Pod Autoscaler меняет количество реплик Deployment/ReplicaSet по метрикам, например CPU, memory или custom metrics. Для работы нужны metrics-server или другой источник метрик. HPA не увеличивает размер нод, он только меняет количество Pod.'
      },
      {
        title: 'Что такое Affinity и Anti-Affinity?',
        text: 'Affinity помогает scheduler размещать Pod рядом с нужными нодами или Pod-ами, а Anti-Affinity наоборот разводит их по разным нодам/зонам. Это используют для отказоустойчивости, производительности и соблюдения требований к размещению.'
      }
    ])
  ]
}
