import { code, dataTable, list, paragraph, table } from '../helpers'

export default {
  id: 'kubernetes-theory',
  title: 'Теория',
  summary: 'Архитектура, сущности, сеть, storage, Helm, установка и продвинутые темы.',
  blocks: [
    paragraph(
      'Как мыслить о Kubernetes',
      'Kubernetes — платформа оркестрации контейнеров. В манифестах описывается желаемое состояние: какие приложения должны работать, сколько реплик нужно, какие конфиги подключить, как открыть сеть и где хранить данные. Control Plane принимает это состояние, а worker nodes запускают Pod-ы и постоянно приводят кластер к описанной конфигурации.'
    ),

    list('Архитектура Kubernetes', [
      {
        title: 'Control Plane',
        text: 'Control Plane — управляющая часть кластера. Она принимает запросы, хранит состояние, планирует Pod-ы, следит за расхождением между желаемым и фактическим состоянием и запускает reconciliation через controllers. Без Control Plane кластер не сможет принимать новые изменения, но уже запущенные Pod-ы на worker nodes могут продолжить работать.'
      },
      {
        title: 'API Server',
        text: 'API Server — центральная точка входа в Kubernetes. kubectl, controllers, scheduler, kubelet и внешние системы общаются с кластером через Kubernetes API. API Server валидирует запросы, проверяет authn/authz, применяет admission controllers и записывает состояние в etcd.'
      },
      {
        title: 'etcd',
        text: 'etcd — распределенное key-value хранилище состояния кластера. В нем лежат объекты Kubernetes: Pod, Deployment, Service, Secret, ConfigMap, RBAC и другие ресурсы. Потеря etcd без backup означает потерю состояния control plane, поэтому backup etcd — критичная production-тема.'
      },
      {
        title: 'Scheduler',
        text: 'Scheduler выбирает worker node для нового Pod-а. Он учитывает CPU/RAM requests, taints/tolerations, nodeSelector, affinity/anti-affinity, topology spread, ограничения PVC и состояние нод. Scheduler не запускает контейнер сам, он только назначает Pod на node.'
      },
      {
        title: 'Controller Manager',
        text: 'Controller Manager запускает встроенные controllers: Deployment controller, ReplicaSet controller, Node controller, Job controller и другие. Controller сравнивает желаемое состояние с фактическим и создает изменения. Например, если у Deployment должно быть 3 replicas, а осталось 2 Pod-а, controller создаст еще один.'
      },
      {
        title: 'Cloud Controller Manager',
        text: 'Cloud Controller Manager связывает Kubernetes с облачным провайдером. Он управляет cloud load balancers, routes, volumes и node metadata. В managed Kubernetes часть этой логики скрыта провайдером, но важно понимать, что Service type LoadBalancer и cloud volumes появляются не сами по себе.'
      },
      {
        title: 'Worker node',
        text: 'Worker node — сервер, на котором реально запускаются Pod-ы. На node работают kubelet, container runtime и kube-proxy, а также CNI-плагин и системные DaemonSet-ы: log agents, monitoring agents, network agents.'
      },
      {
        title: 'kubelet',
        text: 'kubelet — агент на каждой worker node. Он получает PodSpec от API Server, просит container runtime создать контейнеры, монтирует volumes, запускает probes, отправляет статусы Pod-ов и следит, чтобы локальная node соответствовала назначенному состоянию.'
      },
      {
        title: 'Container runtime',
        text: 'Container runtime запускает контейнеры. В современных кластерах чаще используется containerd или CRI-O. Docker как runtime напрямую больше не является базовым вариантом Kubernetes, но Docker image остается стандартным форматом упаковки приложения.'
      },
      {
        title: 'kube-proxy',
        text: 'kube-proxy на worker nodes реализует сетевую часть Service: правила iptables/IPVS, virtual IP и балансировку трафика к endpoints. Он не является Ingress Controller и не отвечает за HTTP-маршрутизацию по доменам.'
      }
    ]),

    dataTable(
      'Control Plane и Worker Node',
      [
        { key: 'part', label: 'Компонент' },
        { key: 'where', label: 'Где находится' },
        { key: 'purpose', label: 'За что отвечает' }
      ],
      [
        {
          part: 'API Server',
          where: 'Control Plane',
          purpose: 'Принимает Kubernetes API-запросы, проверяет доступы и сохраняет состояние.'
        },
        {
          part: 'etcd',
          where: 'Control Plane',
          purpose: 'Хранит состояние кластера и все объекты Kubernetes.'
        },
        {
          part: 'Scheduler',
          where: 'Control Plane',
          purpose: 'Назначает новые Pod-ы на подходящие worker nodes.'
        },
        {
          part: 'Controller Manager',
          where: 'Control Plane',
          purpose: 'Запускает controllers, которые приводят фактическое состояние к желаемому.'
        },
        {
          part: 'Cloud Controller Manager',
          where: 'Control Plane',
          purpose: 'Интегрирует кластер с облачными LoadBalancer, volumes, routes и nodes.'
        },
        {
          part: 'kubelet',
          where: 'Worker node',
          purpose: 'Управляет Pod-ами на node и сообщает статусы в API Server.'
        },
        {
          part: 'container runtime',
          where: 'Worker node',
          purpose: 'Запускает контейнеры через containerd, CRI-O или другой CRI-compatible runtime.'
        },
        {
          part: 'kube-proxy',
          where: 'Worker node',
          purpose: 'Реализует Service networking через правила маршрутизации и балансировки.'
        }
      ]
    ),

    list('Основные сущности', [
      {
        title: 'Pod',
        text: 'Pod — минимальная единица запуска в Kubernetes. Внутри Pod может быть один или несколько контейнеров, которые делят network namespace, localhost и volumes. Обычно приложения запускаются не голым Pod, а через Deployment, StatefulSet, DaemonSet или Job.'
      },
      {
        title: 'Deployment',
        text: 'Deployment управляет stateless-приложениями. Он создает ReplicaSet, поддерживает нужное количество replicas, выполняет rolling update и rollback. Типичный пример: API, frontend, worker без локального состояния.'
      },
      {
        title: 'DaemonSet',
        text: 'DaemonSet запускает по одному Pod на каждой подходящей node или на выбранных node-ах. Его используют для node-level агентов: log collector, monitoring agent, CNI/network agent, storage agent.'
      },
      {
        title: 'StatefulSet',
        text: 'StatefulSet нужен для stateful-нагрузок: стабильные имена Pod, стабильная identity, порядок запуска/остановки и постоянные volumes. Примеры: базы данных, очереди, кластеры с лидерством. StatefulSet сложнее Deployment, потому что состояние нужно сохранять и переносить аккуратно.'
      },
      {
        title: 'ConfigMap',
        text: 'ConfigMap хранит несекретную конфигурацию: env-переменные, настройки приложения, конфиги, feature flags. ConfigMap можно подключать как env или как файлы в volume. Пароли, tokens и private keys в ConfigMap хранить нельзя.'
      },
      {
        title: 'Secret',
        text: 'Secret хранит чувствительные значения: passwords, tokens, registry credentials, TLS certificates. Secret кодируется base64, но это не полноценное шифрование само по себе. Для защиты нужны RBAC, encryption at rest, external secret manager и аккуратное обращение с логами.'
      },
      {
        title: 'Job',
        text: 'Job запускает задачу до успешного завершения: миграция базы, импорт данных, batch-processing, одноразовый backup. Отличие от Deployment: Deployment должен работать постоянно, Job должен завершиться с успешным exit code.'
      },
      {
        title: 'CronJob',
        text: 'CronJob запускает Job по расписанию: регулярный backup, очистка временных данных, периодический импорт, scheduled report. Важно настраивать concurrencyPolicy, successfulJobsHistoryLimit, failedJobsHistoryLimit и startingDeadlineSeconds.'
      }
    ]),

    table('Базовые команды kubectl', [
      {
        command: 'kubectl get pods -n app',
        meaning: 'Показывает Pod-ы в namespace app.',
        example: 'Быстрая проверка статуса workload.',
        note: 'Pods',
        result: 'NAME                       READY   STATUS    RESTARTS   AGE\napi-7d9c8f5f6d-xk2l9    1/1     Running   0          4m'
      },
      {
        command: 'kubectl describe pod api-7d9c8f5f6d-xk2l9 -n app',
        meaning: 'Показывает events, image, env, volumes, probes и причины проблем Pod.',
        example: 'Диагностика Pending, CrashLoopBackOff и ImagePullBackOff.',
        note: 'Describe',
        result: 'Events:\n  Normal Pulled  Container image pulled\n  Normal Started Started container api'
      },
      {
        command: 'kubectl logs deployment/api -n app --tail=100',
        meaning: 'Показывает последние логи контейнеров Deployment.',
        example: 'Диагностика ошибки приложения.',
        note: 'Logs',
        result: 'Listening on 0.0.0.0:3000\nGET /health 200'
      },
      {
        command: 'kubectl apply -f deployment.yml',
        meaning: 'Применяет YAML-манифест и создает или обновляет объект.',
        example: 'После изменения Deployment, Service, ConfigMap или Secret.',
        note: 'Apply manifest',
        result: 'deployment.apps/api configured'
      },
      {
        command: 'kubectl rollout status deployment/api -n app',
        meaning: 'Показывает статус rolling update Deployment.',
        example: 'Проверка успешности выката.',
        note: 'Rollout status',
        result: 'deployment "api" successfully rolled out'
      },
      {
        command: 'kubectl rollout undo deployment/api -n app',
        meaning: 'Откатывает Deployment на предыдущую revision.',
        example: 'Rollback после неудачного релиза.',
        note: 'Rollback',
        result: 'deployment.apps/api rolled back'
      }
    ]),

    code(
      'Deployment + Service + ConfigMap + Secret',
      `apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
data:
  APP_ENV: production
---
apiVersion: v1
kind: Secret
metadata:
  name: api-secret
type: Opaque
stringData:
  DATABASE_PASSWORD: change-me
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example.com/team/api:1.0.0
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: api-config
            - secretRef:
                name: api-secret
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  type: ClusterIP
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000`
    ),

    code(
      'Job + CronJob',
      `apiVersion: batch/v1
kind: Job
metadata:
  name: db-migrate
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: registry.example.com/team/api:1.0.0
          command: ["npm", "run", "migrate"]
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: cleanup-temp
spec:
  schedule: "0 3 * * *"
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: cleanup
              image: registry.example.com/team/api:1.0.0
              command: ["npm", "run", "cleanup"]`
    ),

    list('Сеть Kubernetes', [
      {
        title: 'Почему сеть сложная',
        text: 'Сеть Kubernetes соединяет Pod-ы, Service, DNS, Ingress, NetworkPolicy, CNI-плагин, kube-proxy и сетевой уровень worker nodes. Важно разделять две части: что происходит под капотом кластера и что настраивается через манифесты.'
      },
      {
        title: 'CNI-плагины',
        text: 'CNI-плагин создает сетевые интерфейсы Pod-ов, выдает Pod IP, подключает Pod к сети кластера и реализует сетевые правила. Примеры: Calico, Cilium, Flannel, Weave Net. NetworkPolicy работает только если CNI-плагин ее поддерживает.'
      },
      {
        title: 'kube-proxy',
        text: 'kube-proxy реализует Service virtual IP и балансировку к endpoints через iptables или IPVS. Когда запрос идет на ClusterIP Service, kube-proxy помогает направить его к одному из Pod-ов, выбранных selector-ом.'
      },
      {
        title: 'CoreDNS',
        text: 'CoreDNS дает DNS внутри кластера. Service получает имя вида api.app.svc.cluster.local, а Pod-ы могут обращаться к сервисам по короткому имени api внутри namespace или по полному DNS-имени из другого namespace. При сетевых проблемах DNS проверяется отдельно.'
      },
      {
        title: 'Сеть на уровне node',
        text: 'На уровне node важны маршруты, firewall, MTU, overlay/underlay сеть, правила iptables/IPVS, доступ до API Server, доступ между nodes и корректная работа CNI. Если Pod-ы на разных node не общаются, проблема может быть ниже Kubernetes-объектов.'
      },
      {
        title: 'Service',
        text: 'Service дает стабильную точку доступа к Pod-ам, которые могут пересоздаваться и менять IP. Основные типы: ClusterIP для доступа внутри кластера, NodePort для порта на каждой node, LoadBalancer для облачного балансировщика, ExternalName для DNS-псевдонима.'
      },
      {
        title: 'Ingress',
        text: 'Ingress описывает HTTP/HTTPS-маршруты: host, path, TLS и backend Service. Сам объект Ingress ничего не проксирует; нужен Ingress Controller, например nginx-ingress, Traefik или cloud controller. Для TLS часто подключают cert-manager.'
      },
      {
        title: 'NetworkPolicy',
        text: 'NetworkPolicy ограничивает входящий и исходящий трафик Pod-ов. Ее часто используют для принципа default deny: запретить все и разрешить только нужные направления. Для работы policy нужен CNI-плагин с поддержкой NetworkPolicy.'
      },
      {
        title: 'CNI-конфиг',
        text: 'CNI-конфигурация задает, как Pod-ы получают сеть: IPAM, маршрутизация, overlay, policy engine, eBPF или iptables-режим. В managed Kubernetes CNI часто выбран провайдером, а в self-hosted кластере CNI устанавливается отдельно после bootstrap.'
      }
    ]),

    code(
      'Service + Ingress + NetworkPolicy',
      `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 3000
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: api
spec:
  rules:
    - host: api.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-ingress-to-api
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Ingress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: ingress-controller
      ports:
        - protocol: TCP
          port: 3000`
    ),

    list('Хранилище', [
      {
        title: 'PersistentVolume',
        text: 'PV, PersistentVolume, — ресурс хранилища в кластере. Он может быть создан вручную администратором или динамически через StorageClass. PV описывает capacity, access modes, reclaim policy и конкретный backend: cloud disk, NFS, Ceph, local path.'
      },
      {
        title: 'PersistentVolumeClaim',
        text: 'PVC, PersistentVolumeClaim, — запрос приложения на storage. Pod обычно не привязывается к PV напрямую, а использует PVC. PVC описывает нужный размер, access modes и storageClassName, после чего Kubernetes связывает его с подходящим PV или создает PV динамически.'
      },
      {
        title: 'StorageClass',
        text: 'StorageClass описывает тип динамического хранилища: провайдер, параметры диска, reclaimPolicy, volumeBindingMode и allowVolumeExpansion. Например, fast-ssd для production базы и standard для менее критичных workload-ов.'
      },
      {
        title: 'Access Modes',
        text: 'Access Modes описывают, как volume может монтироваться: ReadWriteOnce, ReadOnlyMany, ReadWriteMany, ReadWriteOncePod. RWO обычно подходит для одного writer на одной node, RWX нужен для общего доступа нескольким Pod-ам и требует storage backend с такой поддержкой.'
      }
    ]),

    code(
      'PVC + Deployment volume',
      `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: api-data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: fast-ssd
  resources:
    requests:
      storage: 10Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: registry.example.com/team/api:1.0.0
          volumeMounts:
            - name: data
              mountPath: /var/lib/api
      volumes:
        - name: data
          persistentVolumeClaim:
            claimName: api-data`
    ),

    list('Helm', [
      {
        title: 'Что такое Helm',
        text: 'Helm — пакетный менеджер Kubernetes, похожий по роли на apt для Linux, но работающий с Kubernetes-манифестами. Helm устанавливает, обновляет, настраивает и откатывает приложения в кластере как release.'
      },
      {
        title: 'Helm chart',
        text: 'Chart — пакет Kubernetes-манифестов. Внутри обычно есть Chart.yaml, values.yaml, templates/ и helpers. Chart позволяет переиспользовать один набор манифестов для разных окружений, меняя только values.'
      },
      {
        title: 'values.yaml',
        text: 'values.yaml хранит параметры chart-а: image tag, replicas, resources, env, ingress host, service type, storage size. В разных окружениях обычно есть отдельные values-dev.yaml, values-staging.yaml и values-prod.yaml.'
      },
      {
        title: 'templates',
        text: 'templates — Kubernetes-манифесты с Go template-синтаксисом Helm. В них подставляются значения из values.yaml, например .Values.image.tag или .Values.service.port. Шаблоны позволяют не копировать почти одинаковые YAML-файлы для каждого окружения.'
      },
      {
        title: 'Команды Helm',
        text: 'Базовые команды: helm install устанавливает release, helm upgrade обновляет, helm upgrade --install делает install или upgrade одной командой, helm rollback откатывает release, helm template показывает итоговые YAML, helm lint проверяет chart, helm history показывает историю релизов.'
      }
    ]),

    table('Команды Helm', [
      {
        command: 'helm lint ./chart',
        meaning: 'Проверяет chart на типовые ошибки.',
        example: 'Перед публикацией или установкой chart.',
        note: 'Lint chart',
        result: '1 chart(s) linted, 0 chart(s) failed'
      },
      {
        command: 'helm template api ./chart -f values-dev.yaml',
        meaning: 'Показывает итоговые Kubernetes-манифесты без установки.',
        example: 'Проверка values и templates.',
        note: 'Render chart',
        result: '---\n# Source: api/templates/deployment.yaml\napiVersion: apps/v1\nkind: Deployment'
      },
      {
        command: 'helm upgrade --install api ./chart -n app -f values-prod.yaml',
        meaning: 'Устанавливает или обновляет release api.',
        example: 'Деплой приложения через Helm.',
        note: 'Upgrade release',
        result: 'Release "api" has been upgraded. Happy Helming!'
      },
      {
        command: 'helm rollback api 3 -n app',
        meaning: 'Откатывает release api на revision 3.',
        example: 'Rollback после неудачного релиза.',
        note: 'Rollback release',
        result: 'Rollback was a success! Happy Helming!'
      }
    ]),

    list('Развертывание Kubernetes', [
      {
        title: 'kubeadm',
        text: 'kubeadm — официальный инструмент bootstrap-а self-hosted Kubernetes-кластера. Он помогает создать control plane и присоединить worker nodes, но не решает все вокруг: CNI, ingress controller, storage, monitoring, backup и upgrade-процедуры настраиваются отдельно.'
      },
      {
        title: 'kubespray',
        text: 'kubespray — Ansible-based способ разворачивать production-like Kubernetes на собственных серверах. Он автоматизирует установку control plane, workers, CNI, container runtime и часть системных настроек. Подходит для bare metal и VM, когда managed Kubernetes недоступен или не подходит.'
      },
      {
        title: 'Managed Kubernetes',
        text: 'Managed Kubernetes — кластер от облачного провайдера: EKS, GKE, AKS, Yandex Managed Service for Kubernetes и аналоги. Провайдер берет на себя большую часть control plane, upgrade и интеграций с load balancer/storage. DevOps все равно отвечает за workloads, RBAC, network policy, observability, costs и безопасность.'
      }
    ]),

    list('Продвинутые темы', [
      {
        title: 'RBAC',
        text: 'RBAC управляет доступами через Role, ClusterRole, RoleBinding и ClusterRoleBinding. Он отвечает на вопросы: кто может смотреть Pod-ы, кто может менять Deployment, кто может читать Secrets. Минимальные права особенно важны для CI/CD service accounts и production namespaces.'
      },
      {
        title: 'HPA',
        text: 'HPA, Horizontal Pod Autoscaler, автоматически меняет количество replicas по метрикам: CPU, memory или custom metrics. Для работы нужны metrics-server или другой источник метрик. HPA масштабирует Pod-ы, но не добавляет новые node — этим занимается Cluster Autoscaler или облачный autoscaling.'
      },
      {
        title: 'Operators',
        text: 'Operator — Kubernetes controller для управления сложным приложением через Custom Resources. Operator кодирует эксплуатационные знания: установка, backup, failover, upgrade, scaling. Примеры: database operators, Prometheus Operator, cert-manager.'
      },
      {
        title: 'Service Mesh',
        text: 'Service Mesh, например Istio или Linkerd, добавляет отдельный уровень управления сервисным трафиком: mTLS, retries, timeouts, traffic splitting, observability, circuit breaking и policy. Он полезен в сложных микросервисных системах, но добавляет операционную сложность.'
      },
      {
        title: 'Backup etcd',
        text: 'Backup etcd нужен для восстановления состояния control plane. В self-hosted кластере нужно регулярно делать snapshot etcd, хранить его вне кластера и проверять restore-процедуру. В managed Kubernetes backup control plane часто скрыт провайдером, но backup приложений и данных все равно остается задачей команды.'
      },
      {
        title: 'GitOps',
        text: 'GitOps с Argo CD или Flux хранит желаемое состояние Kubernetes в Git. Controller сравнивает кластер с репозиторием и синхронизирует изменения. Это дает review, audit trail, rollback через Git и меньше ручных kubectl apply в production.'
      },
      {
        title: 'Multi-cluster стратегии',
        text: 'Multi-cluster используют для отказоустойчивости, разделения окружений, географии, compliance или изоляции команд. Важные темы: единый GitOps-подход, секреты, ingress/global load balancing, observability, политики доступа, version skew и стоимость поддержки.'
      },
      {
        title: 'Troubleshooting на уровне кластера',
        text: 'Cluster-level troubleshooting начинается с kubectl get nodes, describe node, events, статусов system Pod-ов в kube-system, CoreDNS, CNI, kube-proxy, metrics-server, API Server и etcd. Если проблема не в приложении, проверяются node resources, network routes, DNS, certificates, RBAC, admission controllers и cloud integrations.'
      }
    ])
  ]
}
