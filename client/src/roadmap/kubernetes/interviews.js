import { list, paragraph } from '../helpers'

export default {
  id: 'kubernetes-interviews',
  title: 'Вопросы',
  summary: 'Архитектура, workloads, сеть, storage, security, Helm и диагностика.',
  blocks: [
    paragraph(
      'Фокус собеседования',
      'Kubernetes часто становится самой большой темой на DevOps-собеседовании. Важно уметь объяснить архитектуру кластера, разницу между объектами, путь сетевого запроса, хранение данных, RBAC, autoscaling и порядок диагностики. Ответ должен звучать как рабочее понимание системы: что за компонент, зачем нужен, как связан с остальными и как проверяется проблема.'
    ),

    list('Архитектура и базовая модель', [
      {
        title: 'Как устроена архитектура Kubernetes?',
        text: 'Кластер делится на Control Plane и Worker Nodes. Control Plane принимает изменения через API Server, хранит состояние в etcd, планирует Pod-ы через Scheduler и запускает controllers, которые приводят фактическое состояние к желаемому. Worker node запускает workload-и через kubelet, container runtime, kube-proxy и CNI-плагин. Главная идея: Kubernetes хранит желаемое состояние и постоянно сверяет его с реальностью.'
      },
      {
        title: 'Что входит в Control Plane?',
        text: 'API Server - точка входа в Kubernetes API. etcd - key-value хранилище состояния. Scheduler выбирает node для новых Pod-ов. Controller Manager запускает controllers, например Deployment, ReplicaSet, Node и Job controllers. Cloud Controller Manager связывает кластер с облаком: load balancer, routes, volumes и metadata nodes.'
      },
      {
        title: 'Что находится на worker node?',
        text: 'На worker node находятся kubelet, container runtime, kube-proxy, CNI-плагин и Pod-ы приложения. kubelet получает PodSpec и следит за контейнерами, runtime запускает контейнеры, kube-proxy реализует Service networking, CNI подключает Pod к сети кластера. Системные агенты часто запускаются через DaemonSet.'
      },
      {
        title: 'Как работает reconciliation loop?',
        text: 'Controller сравнивает желаемое состояние в API Server с фактическим состоянием в кластере. Если Deployment должен иметь 3 replicas, а работает 2 Pod-а, controller создаст недостающий Pod. Если Pod удален вручную, владеющий controller восстановит его. Поэтому Kubernetes управляется декларативно: описывается результат, а controllers добиваются этого результата.'
      },
      {
        title: 'Почему минимальная единица Kubernetes - Pod, а не контейнер?',
        text: 'Scheduler размещает на node именно Pod. Контейнеры внутри одного Pod делят network namespace, IP, localhost и volumes. Это позволяет запускать рядом основное приложение, sidecar, initContainer или proxy как одну логическую единицу. Голый контейнер Kubernetes не планирует напрямую.'
      },
      {
        title: 'Что такое manifest и desired state?',
        text: 'Manifest - YAML-описание объекта Kubernetes: Deployment, Service, ConfigMap, Secret, Ingress и других. Desired state - желаемое состояние из manifest-а. Kubernetes не исполняет список команд как bash-скрипт, а хранит объект и пытается привести кластер к описанному состоянию.'
      },
      {
        title: 'Что такое API Server?',
        text: 'API Server принимает запросы от kubectl, controllers, scheduler, kubelet, CI/CD и внешних интеграций. Он выполняет authentication, authorization, admission checks, validation и сохраняет объект в etcd. Почти все действия в Kubernetes проходят через API Server.'
      },
      {
        title: 'Зачем нужен etcd?',
        text: 'etcd хранит состояние Kubernetes-кластера: объекты, конфигурации, статусы и метаданные. Потеря etcd без backup означает потерю состояния Control Plane. В production важно понимать snapshot, restore, quorum и доступность etcd.'
      },
      {
        title: 'Что делает Scheduler?',
        text: 'Scheduler назначает новый Pod на подходящую node. Он учитывает requests, taints/tolerations, nodeSelector, affinity, topology spread, доступность PVC и состояние nodes. Scheduler не запускает контейнеры сам: после назначения это делает kubelet на выбранной node.'
      },
      {
        title: 'Что делает kubelet?',
        text: 'kubelet - агент на worker node. Он получает PodSpec, взаимодействует с container runtime, запускает контейнеры, монтирует volumes, выполняет probes и отправляет статус обратно в API Server. Если container падает, kubelet перезапускает его согласно restartPolicy.'
      },
      {
        title: 'Что такое CRI, CNI и CSI?',
        text: 'CRI - интерфейс Kubernetes к container runtime, например containerd или CRI-O. CNI - интерфейс сетевых плагинов, которые подключают Pod-ы к сети. CSI - интерфейс storage-драйверов, через который Kubernetes работает с дисками, volumes и внешними хранилищами.'
      },
      {
        title: 'Что такое labels, selectors и annotations?',
        text: 'Labels - пары key/value для выбора объектов. Selectors используют labels, чтобы Service нашел Pod-ы, Deployment управлял своими Pod-ами, NetworkPolicy выбрала цель. Annotations хранят служебные metadata, которые обычно не участвуют в выборке: checksums, подсказки для ingress controller, данные инструментов.'
      },
      {
        title: 'Что такое namespace и что он изолирует?',
        text: 'Namespace делит ресурсы внутри одного кластера по логическим зонам: dev, staging, prod, team-a. Он изолирует имена объектов, RBAC, quotas и часть политик. Namespace сам по себе не является полной security или network изоляцией: для сети нужны NetworkPolicy, для доступа - RBAC, для ресурсов - ResourceQuota и LimitRange.'
      },
      {
        title: 'Чем kubectl apply отличается от create?',
        text: 'kubectl create создает объект и падает, если объект уже существует. kubectl apply применяет declarative manifest: создает объект или обновляет существующий. Для инфраструктуры как кода чаще используется apply, потому что YAML можно хранить в Git и повторно применять.'
      },
      {
        title: 'Что такое ownerReferences?',
        text: 'ownerReferences показывает, какой объект владеет другим объектом. Например, Deployment владеет ReplicaSet, ReplicaSet владеет Pod-ами. Это нужно для garbage collection и понимания цепочки управления. При диагностике важно смотреть не только Pod, но и объект выше: ReplicaSet, Deployment, StatefulSet или Job.'
      }
    ]),

    list('Workloads, rollout и жизненный цикл', [
      {
        title: 'Чем отличаются Deployment, StatefulSet и DaemonSet?',
        text: 'Deployment нужен для stateless-приложений: replicas взаимозаменяемы, обновления идут через rolling update, rollback встроен. StatefulSet нужен для stateful-нагрузок: стабильные имена Pod-ов, порядок запуска/остановки, отдельные PVC и стабильная identity. DaemonSet запускает Pod на каждой выбранной node, например logging agent, monitoring agent, CNI или storage agent.'
      },
      {
        title: 'Чем Deployment отличается от ReplicaSet?',
        text: 'ReplicaSet поддерживает нужное количество одинаковых Pod-ов. Deployment управляет ReplicaSet-ами и добавляет rollout, rollback, revision history и стратегию обновления. В обычной работе почти всегда создается Deployment, а ReplicaSet остается внутренним слоем управления replicas.'
      },
      {
        title: 'Что такое rolling update?',
        text: 'Rolling update постепенно заменяет старые Pod-ы новыми, чтобы приложение оставалось доступным. Deployment создает новый ReplicaSet, поднимает часть новых Pod-ов и убирает часть старых. На поведение влияют maxSurge и maxUnavailable: сколько дополнительных Pod-ов можно создать и сколько может быть недоступно во время обновления.'
      },
      {
        title: 'Что такое rollback Deployment?',
        text: 'Rollback возвращает Deployment к предыдущей revision. Обычно используется kubectl rollout undo deployment/name. Перед откатом важно посмотреть rollout history, events, logs и причину сбоя. Rollback работает хорошо, если образа версионируются тегами или digest-ами, а конфиги совместимы с предыдущей версией.'
      },
      {
        title: 'Что такое strategy Recreate?',
        text: 'Recreate сначала останавливает старые Pod-ы, затем запускает новые. Это дает простой и предсказуемый переход, но создает downtime. Recreate подходит, когда две версии не могут работать одновременно, например при несовместимой миграции или exclusive lock на ресурс.'
      },
      {
        title: 'Что такое maxSurge и maxUnavailable?',
        text: 'maxSurge задает, сколько Pod-ов сверх желаемого количества можно создать во время rollout. maxUnavailable задает, сколько Pod-ов может быть недоступно во время обновления. Например replicas 4, maxSurge 1 и maxUnavailable 1 позволяют временно иметь до 5 Pod-ов и не опускаться ниже 3 доступных.'
      },
      {
        title: 'Что такое StatefulSet и зачем headless Service?',
        text: 'StatefulSet дает Pod-ам стабильные имена вроде db-0, db-1 и стабильные volumes. Headless Service с clusterIP: None нужен для DNS-записей на конкретные Pod-ы StatefulSet, например db-0.db.default.svc.cluster.local. Это важно для кластеров баз данных и систем с репликацией.'
      },
      {
        title: 'Что такое DaemonSet и где он применяется?',
        text: 'DaemonSet гарантирует запуск Pod-а на каждой подходящей node. Примеры: node exporter, fluent bit, log collector, CNI agent, storage driver, security agent. Если появляется новая node, DaemonSet автоматически добавляет туда Pod.'
      },
      {
        title: 'Что такое Job и CronJob?',
        text: 'Job запускает задачу до успешного завершения, например миграцию базы или batch-import. CronJob создает Job по расписанию, например nightly backup или очистку временных файлов. Важно настраивать restartPolicy, backoffLimit, concurrencyPolicy и историю успешных/ошибочных запусков.'
      },
      {
        title: 'Что такое initContainer?',
        text: 'initContainer запускается перед основными контейнерами Pod-а и должен завершиться успешно. Его используют для подготовки файлов, ожидания зависимости, миграции схемы, генерации конфигов или проверки доступности сервиса. Если initContainer падает, основной контейнер не стартует.'
      },
      {
        title: 'Что такое sidecar?',
        text: 'Sidecar - дополнительный контейнер рядом с основным приложением в одном Pod. Он делит с приложением сеть и volumes. Примеры: service mesh proxy, log shipper, config reloader, backup helper. Sidecar полезен, когда вспомогательная функция должна жить вместе с конкретным экземпляром приложения.'
      },
      {
        title: 'Что такое readiness, liveness и startup probes?',
        text: 'Readiness показывает, готов ли Pod принимать трафик; если проверка падает, Pod убирается из endpoints Service. Liveness показывает, жив ли процесс; если проверка падает, kubelet перезапускает контейнер. Startup дает приложению больше времени на старт и защищает от ранних liveness-рестартов.'
      },
      {
        title: 'Чем readiness отличается от liveness?',
        text: 'Readiness влияет на трафик, но не перезапускает контейнер. Liveness влияет на перезапуск контейнера, но не должна использоваться для временной недоступности зависимости. Частая ошибка: liveness проверяет базу данных; при проблеме с базой все Pod-ы начинают перезапускаться, хотя приложение могло бы восстановиться само.'
      },
      {
        title: 'Что такое restartPolicy?',
        text: 'restartPolicy определяет, когда kubelet перезапускает контейнеры в Pod. Для обычных workload-ов чаще используется Always. Для Job часто используется Never или OnFailure. Важно понимать, что Deployment рассчитан на долгоживущие процессы, а Job - на процессы, которые должны завершиться.'
      },
      {
        title: 'Что такое graceful termination?',
        text: 'При удалении Pod Kubernetes отправляет SIGTERM, ждет terminationGracePeriodSeconds и затем может отправить SIGKILL. Приложение должно корректно закрывать соединения, прекращать принимать новые запросы и завершать текущие операции. Readiness обычно должна упасть до завершения, чтобы Service перестал слать трафик.'
      }
    ]),

    list('Сеть, Service, Ingress и DNS', [
      {
        title: 'Какие типы Service бывают в Kubernetes?',
        text: 'ClusterIP открывает Service внутри кластера. NodePort открывает порт на каждой node. LoadBalancer создает внешний балансировщик у cloud provider или интеграции bare metal. ExternalName делает DNS-псевдоним на внешний адрес. Headless Service с clusterIP: None не получает virtual IP и возвращает DNS-записи backend Pod-ов.'
      },
      {
        title: 'Чем Service отличается от Ingress?',
        text: 'Service дает стабильную точку доступа к Pod-ам и балансирует трафик по endpoints. Ingress описывает правила HTTP/HTTPS-входа: host, path, TLS и backend Service. Service нужен почти всегда внутри кластера, Ingress нужен для web-доступа снаружи по домену.'
      },
      {
        title: 'В чем разница между Ingress и Ingress Controller?',
        text: 'Ingress - это Kubernetes-объект с правилами маршрутизации. Ingress Controller - реальный компонент, который читает эти правила и настраивает прокси или load balancer, например NGINX, Traefik или cloud LB. Без controller объект Ingress будет существовать, но трафик не начнет ходить.'
      },
      {
        title: 'Что такое Gateway API и чем он отличается от Ingress?',
        text: 'Gateway API - более новая и гибкая модель управления входящим трафиком. Она разделяет роли инфраструктурной команды и команды приложения через GatewayClass, Gateway и Routes. Ingress остается стабильным и очень распространенным, но его API заморожен, а новые возможности развиваются вокруг Gateway API.'
      },
      {
        title: 'Как работает DNS внутри Kubernetes?',
        text: 'CoreDNS создает DNS-имена для Service и некоторых Pod-ов. Внутри namespace можно обращаться к Service по короткому имени, например api. Из другого namespace обычно используется api.namespace.svc.cluster.local. Если DNS не работает, проверяются Pod-ы CoreDNS, kube-dns Service, resolv.conf внутри Pod и сетевой доступ до DNS.'
      },
      {
        title: 'Что такое EndpointSlice?',
        text: 'EndpointSlice хранит набор backend endpoints для Service. Обычно Kubernetes автоматически создает EndpointSlice для Service с selector-ом. Если Service не направляет трафик, нужно смотреть selector, labels Pod-ов, readiness Pod-ов и наличие endpoints или EndpointSlices.'
      },
      {
        title: 'Почему Service может не направлять трафик в Pod?',
        text: 'Типовые причины: selector Service не совпадает с labels Pod-ов, Pod не Ready, targetPort не совпадает с containerPort, выбран неправильный namespace, NetworkPolicy блокирует трафик, приложение слушает не тот интерфейс или порт. Проверка начинается с kubectl get endpointslice, kubectl describe service и kubectl describe pod.'
      },
      {
        title: 'Что такое kube-proxy?',
        text: 'kube-proxy реализует Service networking на nodes. Он следит за Service и EndpointSlice, затем программирует правила маршрутизации через iptables, IPVS или другой dataplane. kube-proxy не проксирует HTTP по host/path и не заменяет Ingress Controller.'
      },
      {
        title: 'Что такое CNI?',
        text: 'CNI - стандарт подключения контейнеров к сети. Kubernetes вызывает CNI-плагин, чтобы создать сетевой интерфейс Pod-а, выдать IP и настроить маршрутизацию. Популярные реализации: Calico, Cilium, Flannel. NetworkPolicy и eBPF-возможности зависят от выбранного CNI.'
      },
      {
        title: 'Что такое NetworkPolicy?',
        text: 'NetworkPolicy описывает разрешенный ingress и egress трафик для выбранных Pod-ов. По умолчанию Pod-ы обычно могут общаться свободно, пока policy не вводит ограничения. Для модели default deny создается политика, которая запрещает все, затем добавляются точечные разрешения. Нужен CNI с поддержкой NetworkPolicy.'
      },
      {
        title: 'Что такое ClusterIP, NodePort и LoadBalancer?',
        text: 'ClusterIP доступен только внутри кластера и чаще всего используется для backend-сервисов. NodePort открывает порт на каждой node, что удобно для лабораторий, но редко как финальная production-модель. LoadBalancer просит инфраструктуру создать внешний балансировщик и направить трафик на Service.'
      },
      {
        title: 'Как приложение доступно из браузера пользователя?',
        text: 'Обычно запрос идет в DNS, затем во внешний load balancer, затем в Ingress Controller, дальше по Ingress rule в Service, затем через endpoints к Pod. Внутри Pod запрос принимает контейнер приложения. На каждом шаге может быть отдельная проблема: DNS, TLS, LB, IngressClass, Service selector, readiness, port mapping или само приложение.'
      },
      {
        title: 'Что такое TLS termination в Kubernetes?',
        text: 'TLS termination обычно выполняется на Ingress Controller или external load balancer. Сертификат хранится в Kubernetes Secret типа kubernetes.io/tls или управляется cert-manager. После termination трафик может идти к Service как HTTP или повторно шифроваться до backend, если это требуется политикой безопасности.'
      },
      {
        title: 'Что такое cert-manager?',
        text: 'cert-manager автоматизирует выпуск и обновление TLS-сертификатов в Kubernetes. Он создает Certificate, обращается к Issuer или ClusterIssuer, получает сертификат и кладет его в Secret. Часто используется вместе с Ingress и Lets Encrypt.'
      },
      {
        title: 'Что проверять, если Ingress не работает?',
        text: 'Проверка: установлен ли Ingress Controller, совпадает ли ingressClassName, есть ли external address, правильно ли настроены host/path, существует ли backend Service, есть ли endpoints у Service, корректен ли TLS Secret и указывает ли DNS на нужный балансировщик.'
      }
    ]),

    list('Storage, конфигурация и секреты', [
      {
        title: 'Что такое PV, PVC и StorageClass?',
        text: 'PV - ресурс хранилища в кластере. PVC - запрос приложения на хранилище. StorageClass - профиль динамического provisioner-а: какой драйвер использовать, какие параметры диска выдать, что делать после удаления PVC и когда привязывать volume. Pod обычно использует PVC, а не PV напрямую.'
      },
      {
        title: 'Какие Access Modes бывают у PV/PVC?',
        text: 'ReadWriteOnce разрешает запись одному node-потребителю, ReadOnlyMany разрешает чтение многими, ReadWriteMany разрешает запись многими, ReadWriteOncePod ограничивает запись одним Pod-ом. Реальная поддержка зависит от storage backend: не каждый диск умеет RWX.'
      },
      {
        title: 'Что такое reclaimPolicy?',
        text: 'reclaimPolicy определяет судьбу PV после удаления PVC. Delete удаляет связанный storage asset, Retain оставляет данные и требует ручной очистки или повторной привязки. Для важных данных Retain безопаснее, но требует операционной дисциплины.'
      },
      {
        title: 'Что такое volumeBindingMode?',
        text: 'volumeBindingMode определяет, когда PVC связывается с PV. Immediate связывает сразу при создании PVC. WaitForFirstConsumer откладывает выбор до появления Pod, чтобы Scheduler мог учесть zone, node affinity и topology storage. Это важно для дисков, доступных только в конкретной зоне.'
      },
      {
        title: 'Чем ConfigMap отличается от Secret?',
        text: 'ConfigMap хранит несекретную конфигурацию: URLs, feature flags, настройки приложения. Secret хранит чувствительные данные: passwords, tokens, TLS keys. Base64 в Secret - не шифрование, поэтому нужны RBAC, encryption at rest, external secret manager и запрет вывода секретов в логи.'
      },
      {
        title: 'Как приложение получает конфигурацию внутри Pod?',
        text: 'Конфигурация передается через env, envFrom, mounted files из ConfigMap/Secret, command args или Downward API. Env удобны для простых параметров, volume-файлы лучше для конфигов и сертификатов. При изменении ConfigMap/Secret Pod часто нужно пересоздать, если приложение не умеет перечитывать файлы само.'
      },
      {
        title: 'Что такое imagePullSecret?',
        text: 'imagePullSecret хранит credentials для приватного container registry. Он подключается к Pod или ServiceAccount, чтобы kubelet смог скачать image. При ImagePullBackOff проверяются имя image, tag, доступ к registry, namespace secret-а и ссылка imagePullSecrets в PodSpec.'
      },
      {
        title: 'Как безопасно работать с Secrets?',
        text: 'Минимальный набор: не хранить секреты в Git в открытом виде, ограничить доступ RBAC, включить encryption at rest, не печатать значения в логи, использовать отдельные secrets на окружение, ротацию и external secret manager. В GitOps-подходе часто используют Sealed Secrets, External Secrets Operator или SOPS.'
      },
      {
        title: 'Что такое emptyDir, hostPath и projected volume?',
        text: 'emptyDir живет вместе с Pod и удаляется при удалении Pod. hostPath монтирует путь с node и опасен без строгого контроля, потому что привязывает Pod к конкретной машине и расширяет доступ к host. projected volume объединяет источники вроде Secret, ConfigMap, ServiceAccount token и Downward API.'
      },
      {
        title: 'Почему база данных в Kubernetes сложнее обычного stateless workload?',
        text: 'Базе нужны стабильное хранилище, backup, restore, репликация, порядок запуска, корректные probes, ресурсы и план обновления. StatefulSet решает identity и PVC, но не решает все эксплуатационные задачи. Поэтому production базы часто запускают через managed service или специализированный operator.'
      }
    ]),

    list('Security, RBAC и доступы', [
      {
        title: 'Как устроен RBAC?',
        text: 'RBAC состоит из Role, ClusterRole, RoleBinding и ClusterRoleBinding. Role дает права внутри namespace, ClusterRole может давать права на уровне кластера или описывать переиспользуемый набор прав. Binding связывает роль с user, group или ServiceAccount. Хорошая практика - least privilege.'
      },
      {
        title: 'Чем Role отличается от ClusterRole?',
        text: 'Role работает в конкретном namespace. ClusterRole работает на уровне кластера или используется как шаблон прав для разных namespace. Например, доступ к Pod в namespace app - Role, доступ к nodes или persistentvolumes - ClusterRole, потому что эти ресурсы не namespaced.'
      },
      {
        title: 'Что такое ServiceAccount?',
        text: 'ServiceAccount - identity для Pod-ов, controllers и автоматизации. Он отличается от user account: user обычно представляет человека, а ServiceAccount - workload или pipeline. Pod получает default ServiceAccount namespace-а, если явно не указан другой.'
      },
      {
        title: 'Зачем ServiceAccount в CI/CD?',
        text: 'CI/CD может деплоить в кластер через ServiceAccount с ограниченными правами. Например, pipeline получает доступ только к namespace app и может менять Deployment, Service, ConfigMap, но не читать все Secrets кластера и не управлять nodes. Это снижает ущерб при утечке token-а.'
      },
      {
        title: 'Что такое admission controller?',
        text: 'Admission controller проверяет или изменяет запрос после authentication/authorization, но до сохранения объекта. Примеры: запрет privileged Pod, добавление sidecar, проверка resource limits, policy через OPA Gatekeeper или Kyverno. Это последний слой контроля перед записью объекта в etcd.'
      },
      {
        title: 'Что такое Pod Security Standards?',
        text: 'Pod Security Standards описывают уровни безопасности Pod: privileged, baseline и restricted. Они помогают запретить опасные настройки вроде privileged containers, hostNetwork, hostPath и запуска от root. На практике применяются через Pod Security Admission или policy engines.'
      },
      {
        title: 'Что такое SecurityContext?',
        text: 'SecurityContext задает параметры безопасности Pod или container: runAsUser, runAsNonRoot, readOnlyRootFilesystem, capabilities, seccompProfile, allowPrivilegeEscalation. На собеседовании важно показать принцип: container должен получать минимум прав, необходимых для работы.'
      },
      {
        title: 'Что такое NetworkPolicy в security-контексте?',
        text: 'NetworkPolicy снижает blast radius сетевой проблемы. Например, frontend может ходить только в backend, backend только в database, а database не принимает трафик от неизвестных Pod-ов. Это не заменяет authentication приложения, но закрывает лишние сетевые пути.'
      },
      {
        title: 'Как ограничить доступ к Kubernetes API из Pod?',
        text: 'Используется отдельный ServiceAccount с минимальным RBAC или отключение automountServiceAccountToken, если доступ к API не нужен. Для production Pod-ов не стоит оставлять широкие default-права. Проверка выполняется через kubectl auth can-i --as system:serviceaccount:namespace:name.'
      },
      {
        title: 'Что такое Secret encryption at rest?',
        text: 'Encryption at rest шифрует Secrets при хранении в etcd. Без нее Secret закодирован base64 в объекте Kubernetes и может быть прочитан теми, у кого есть доступ к etcd или API. Даже с encryption at rest нужны RBAC, аудит, ротация и ограничение доступа к secret values.'
      }
    ]),

    list('Scheduling, ресурсы и autoscaling', [
      {
        title: 'Что такое requests и limits?',
        text: 'requests - ресурсы, которые Kubernetes учитывает при планировании Pod на node. limits - верхняя граница потребления ресурса. Для CPU limit приводит к throttling, для memory превышение limit может завершиться OOMKilled. Без requests Scheduler не понимает реальную потребность приложения.'
      },
      {
        title: 'Что такое QoS classes?',
        text: 'QoS class влияет на поведение при нехватке ресурсов. Guaranteed получается, когда CPU/memory requests равны limits для всех containers. Burstable - когда requests или limits заданы частично или не равны. BestEffort - когда requests и limits не заданы. При pressure BestEffort обычно выселяется первым.'
      },
      {
        title: 'Как работает HPA?',
        text: 'HPA периодически читает метрики и меняет replicas у scalable workload, например Deployment или StatefulSet. Часто используется CPU или memory через metrics-server, но возможны custom и external metrics. HPA не работает с DaemonSet и не добавляет nodes; для nodes нужен Cluster Autoscaler.'
      },
      {
        title: 'Чем HPA отличается от VPA и Cluster Autoscaler?',
        text: 'HPA меняет количество Pod-ов. VPA меняет requests/limits контейнеров. Cluster Autoscaler добавляет или удаляет worker nodes, когда Pod-ы не помещаются или ресурсы простаивают. Эти механизмы решают разные уровни масштабирования и могут конфликтовать без аккуратной настройки.'
      },
      {
        title: 'Что такое affinity и anti-affinity?',
        text: 'Affinity притягивает Pod к node или к другим Pod-ам по labels. Anti-affinity отталкивает Pod от node или от Pod-ов с определенными labels. Например, replicas одного backend можно распределить по разным nodes или зонам, чтобы отказ одной node не убил все экземпляры.'
      },
      {
        title: 'Чем nodeSelector, affinity, taints и tolerations отличаются?',
        text: 'nodeSelector - простой выбор node по label. Affinity дает более гибкие hard и soft правила. Taints ставятся на node и отталкивают Pod-ы. Tolerations ставятся на Pod и разрешают ему попасть на tainted node, но не заставляют Scheduler выбрать именно ее.'
      },
      {
        title: 'Что такое taints и tolerations?',
        text: 'Taint на node говорит: сюда нельзя планировать обычные Pod-ы без подходящей toleration. Toleration на Pod говорит: этот Pod допускает такой taint. Эффекты: NoSchedule, PreferNoSchedule и NoExecute. Типовой пример: dedicated nodes для ingress, GPU, infra workload или control plane.'
      },
      {
        title: 'Что такое topology spread constraints?',
        text: 'Topology spread constraints распределяют Pod-ы по доменам: nodes, zones, racks или другим labels. Это помогает избегать ситуации, когда все replicas одного приложения случайно оказались на одной node или в одной зоне. В отличие от anti-affinity, механизм лучше подходит для контролируемого баланса.'
      },
      {
        title: 'Что такое cordon и drain?',
        text: 'cordon помечает node как unschedulable: новые Pod-ы туда не планируются. drain выселяет Pod-ы с node для maintenance, upgrade или удаления node. При drain учитываются DaemonSet, local data, PDB и graceful termination. После обслуживания node возвращается через uncordon.'
      },
      {
        title: 'Что такое PodDisruptionBudget?',
        text: 'PDB ограничивает количество Pod-ов приложения, которые могут быть одновременно недоступны при добровольных disruptions, например drain node. Он помогает сохранить доступность во время maintenance. PDB не спасает от всех аварий, но влияет на eviction API и управляемые операции.'
      },
      {
        title: 'Что такое ResourceQuota и LimitRange?',
        text: 'ResourceQuota ограничивает суммарное потребление namespace: CPU, memory, storage, количество objects. LimitRange задает defaults и min/max для requests/limits объектов. Вместе они помогают не дать одному namespace съесть весь кластер.'
      },
      {
        title: 'Что такое PriorityClass и preemption?',
        text: 'PriorityClass задает важность Pod-а. Если ресурсов не хватает, Scheduler может вытеснить Pod-ы с меньшим priority, чтобы разместить более важный Pod. Это мощный механизм, который нужно применять осторожно, иначе можно случайно ухудшить доступность менее приоритетных сервисов.'
      }
    ]),

    list('Helm, GitOps и расширение Kubernetes', [
      {
        title: 'Что такое Helm chart?',
        text: 'Helm chart - пакет Kubernetes-манифестов с шаблонами и values. Он позволяет устанавливать приложение как release и менять параметры через values-dev.yaml, values-prod.yaml или --set. Helm полезен, когда один и тот же набор ресурсов нужно переиспользовать для разных окружений.'
      },
      {
        title: 'Что такое Helm release?',
        text: 'Release - конкретная установка chart-а в кластер. У release есть имя, namespace, revision history и values, с которыми chart был установлен. Команды helm history, helm upgrade и helm rollback работают именно с release.'
      },
      {
        title: 'Чем Helm отличается от Kustomize?',
        text: 'Helm использует шаблоны и values, собирая манифесты как пакет. Kustomize использует base и overlays, применяя patches без template-синтаксиса. Helm удобен для распространяемых приложений и параметризации, Kustomize часто удобен для легких окружений поверх уже готовых YAML.'
      },
      {
        title: 'Что такое CRD?',
        text: 'CRD, CustomResourceDefinition, добавляет в Kubernetes новый тип ресурса. Например, Certificate у cert-manager или Prometheus у Prometheus Operator. CRD расширяет API, но сам по себе не выполняет логику; для автоматизации обычно нужен controller или operator.'
      },
      {
        title: 'Что такое Operator?',
        text: 'Operator - controller, который управляет сложным приложением через custom resources. Он автоматизирует операции вроде install, backup, restore, failover, scaling и upgrade. Operator переносит эксплуатационные знания внутрь Kubernetes control loop.'
      },
      {
        title: 'Что такое GitOps?',
        text: 'GitOps хранит желаемое состояние кластера в Git, а controller вроде Argo CD или Flux синхронизирует кластер с репозиторием. Плюсы: review, audit trail, rollback через Git, меньше ручных изменений в production. Минус: нужна дисциплина, чтобы не править кластер руками мимо Git.'
      },
      {
        title: 'Что такое Argo CD?',
        text: 'Argo CD - GitOps-инструмент для Kubernetes. Он сравнивает manifest-ы в Git с реальным состоянием кластера, показывает drift и применяет изменения. На собеседовании важно понимать sync, health, desired/live state, rollback через Git и работу с Helm/Kustomize.'
      },
      {
        title: 'Что такое Flux?',
        text: 'Flux - GitOps-controller для синхронизации Kubernetes с Git и container registries. Он может отслеживать репозитории, Helm releases, Kustomize overlays и обновления image tags. По смыслу Flux и Argo CD решают одну задачу, но отличаются UX и архитектурой.'
      },
      {
        title: 'Что такое Service Mesh?',
        text: 'Service Mesh добавляет слой управления service-to-service трафиком: mTLS, retries, timeouts, traffic splitting, circuit breaking, telemetry и policy. Примеры: Istio и Linkerd. Он полезен в сложной микросервисной среде, но увеличивает сложность эксплуатации.'
      },
      {
        title: 'Что такое managed Kubernetes?',
        text: 'Managed Kubernetes - кластер, где провайдер управляет Control Plane и частью интеграций. Примеры: EKS, GKE, AKS. Команда все равно отвечает за workloads, RBAC, network policy, ingress, secrets, observability, costs, backup приложений и релизный процесс.'
      }
    ]),

    list('Диагностика и типовые инциденты', [
      {
        title: 'Что делать, если Pod в Pending?',
        text: 'Pending означает, что Pod еще не запущен на node. Проверка: kubectl describe pod и Events. Частые причины: не хватает CPU/RAM по requests, taints без tolerations, nodeSelector или affinity не совпали с nodes, PVC не привязался, namespace quota исчерпана, image еще не причем, потому что контейнер не дошел до запуска.'
      },
      {
        title: 'Что делать при CrashLoopBackOff?',
        text: 'CrashLoopBackOff означает, что контейнер стартует и падает снова. Проверка: kubectl logs --previous, kubectl describe pod, exit code, command/args, env, ConfigMap, Secret, подключение к базе, миграции, права на volume, liveness probe. Часто причина находится в последних строках предыдущего запуска.'
      },
      {
        title: 'Что делать при ImagePullBackOff?',
        text: 'Проверка начинается с describe pod и Events. Частые причины: неверное имя image, неверный tag, приватный registry без imagePullSecret, истекшие credentials, rate limit, недоступность registry, неправильный namespace secret-а. После исправления Kubernetes повторит pull автоматически.'
      },
      {
        title: 'Что делать при OOMKilled?',
        text: 'OOMKilled означает, что контейнер превысил memory limit или node испытывала memory pressure. Проверка: kubectl describe pod, last state, exit code 137, metrics, логи приложения. Решение: найти утечку или пиковую нагрузку, настроить memory requests/limits, профилировать приложение, добавить replicas или вынести тяжелую задачу.'
      },
      {
        title: 'Что делать, если Pod Running, но приложение недоступно?',
        text: 'Проверка по слоям: readiness, logs, приложение слушает 0.0.0.0 и нужный порт, Service selector, endpoints, targetPort, NetworkPolicy, Ingress rules, DNS и внешний load balancer. Running означает только запуск контейнера, но не гарантирует готовность приложения принимать трафик.'
      },
      {
        title: 'Как читать kubectl describe pod?',
        text: 'В describe важны Status, Conditions, Containers, Last State, Restart Count, Environment, Mounts, Volumes, Node, QoS Class, Tolerations и Events. Events часто дают прямую причину: FailedScheduling, FailedMount, FailedPull, Unhealthy, BackOff или Killing.'
      },
      {
        title: 'Какие команды нужны для первой диагностики Kubernetes?',
        text: 'Базовый набор: kubectl get pods -A, kubectl describe pod, kubectl logs, kubectl get events --sort-by=.metadata.creationTimestamp, kubectl get svc, kubectl get endpointslice, kubectl get ingress, kubectl get nodes, kubectl describe node. Для сетевой проверки полезен временный debug Pod.'
      },
      {
        title: 'Как диагностировать проблему DNS в кластере?',
        text: 'Проверка: Pod-ы CoreDNS в kube-system, Service kube-dns, логи CoreDNS, nslookup из debug Pod, содержимое /etc/resolv.conf внутри Pod, доступ до DNS service IP и NetworkPolicy. Если DNS падает, Service по IP может работать, а по имени - нет.'
      },
      {
        title: 'Как диагностировать проблему с Service?',
        text: 'Проверка: kubectl get svc, selector Service, labels Pod-ов, kubectl get endpointslice, readiness Pod-ов, targetPort/containerPort, namespace, NetworkPolicy и фактическое приложение внутри Pod. Если endpoints пустые, Service не имеет backend-ов для балансировки.'
      },
      {
        title: 'Как диагностировать проблему с Ingress?',
        text: 'Проверка: установлен и запущен Ingress Controller, ingressClassName, ADDRESS у Ingress, DNS домена, TLS Secret, host/path rules, backend Service, endpoints, логи ingress controller. Если curl по ClusterIP работает, а через домен нет, проблема вероятнее во внешнем пути: DNS, LB, Ingress Controller или TLS.'
      },
      {
        title: 'Как откатить неудачный релиз?',
        text: 'Для Deployment используется kubectl rollout undo deployment/name. Для Helm - helm rollback release revision. Для GitOps - revert commit или возврат нужной версии manifest-а в Git. Хороший rollback возможен, если image tags неизменяемые, миграции обратимы или совместимы, а config version контролируется.'
      },
      {
        title: 'Что делать, если PVC не привязывается?',
        text: 'Проверка: kubectl describe pvc, storageClassName, доступный StorageClass, provisioner, accessModes, requested size, volumeBindingMode, events storage controller. При WaitForFirstConsumer PVC может ждать Pod, потому что выбор volume зависит от node или zone.'
      },
      {
        title: 'Что делать, если node NotReady?',
        text: 'Проверка: kubectl describe node, conditions, kubelet status, container runtime, disk pressure, memory pressure, network unavailable, CNI, доступ до API Server, certificates и системные логи node. Если node уходит в NotReady, Pod-ы могут быть пересозданы на других nodes при наличии capacity.'
      },
      {
        title: 'Почему HPA не масштабирует приложение?',
        text: 'Проверка: kubectl describe hpa, metrics-server, resource requests, target metrics, scaleTargetRef, min/maxReplicas, readiness Pod-ов и текущие metrics. Для CPU utilization нужны CPU requests; без них HPA не может корректно считать процент utilization.'
      },
      {
        title: 'Почему rollout завис?',
        text: 'Частые причины: новые Pod-ы не проходят readiness, ImagePullBackOff, CrashLoopBackOff, не хватает ресурсов, не монтируется PVC, неверный ConfigMap/Secret, слишком строгие maxUnavailable/PDB. Проверка: kubectl rollout status, kubectl describe deployment, ReplicaSet и Pod events.'
      }
    ])
  ]
}
