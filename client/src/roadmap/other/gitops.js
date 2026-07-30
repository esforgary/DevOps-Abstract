import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-gitops',
  title: 'GitOps: ArgoCD',
  summary: 'Git как источник истины, Argo CD, sync, drift, rollback, Helm, Kustomize, App of Apps и pull delivery.',
  blocks: [
    paragraph(
      'Зачем DevOps-у GitOps',
      'GitOps - подход, при котором Git становится источником истины для инфраструктуры и деплоя. В Git хранится desired state: Kubernetes manifests, Helm values, Kustomize overlays, версии image, namespace, ingress, policies и часть конфигурации. Argo CD работает внутри Kubernetes, сравнивает Git с live state кластера, показывает diff и синхронизирует кластер с репозиторием.'
    ),

    callout(
      'Главная мысль',
      'CI и GitOps решают разные задачи. CI собирает artifact: container image, chart, manifest update. Argo CD отвечает за delivery: берет состояние из Git и приводит кластер к этому состоянию. Production kubeconfig не должен жить в каждом CI job, если delivery можно сделать pull-моделью через controller внутри кластера.',
      'warning'
    ),

    list('Оглавление GitOps и Argo CD', [
      {
        title: 'Git как source of truth',
        text: 'Все важное состояние хранится в Git: какая версия приложения развернута, какие values используются, какие resources должны существовать. Git дает history, review, rollback, audit и понятный процесс изменений.'
      },
      {
        title: 'Desired state',
        text: 'Desired state - желаемое состояние из Git. Это не только Deployment, но и Service, Ingress, ConfigMap, HPA, NetworkPolicy, ServiceAccount, Helm values, Kustomize patches и CRD-объекты.'
      },
      {
        title: 'Live state',
        text: 'Live state - фактическое состояние Kubernetes cluster. Если кто-то изменил replicas через kubectl, admission controller добавил поля или ресурс сломался, live state может отличаться от Git.'
      },
      {
        title: 'Drift',
        text: 'Drift - расхождение между desired state и live state. Argo CD показывает diff и статус OutOfSync. Drift часто появляется после ручных правок в кластере, аварийных hotfix, внешних controllers или неверных ignore rules.'
      },
      {
        title: 'Pull delivery',
        text: 'Pull delivery означает, что controller внутри кластера сам тянет изменения из Git. Это снижает количество внешних систем с прямым production-доступом к Kubernetes API.'
      },
      {
        title: 'Push delivery',
        text: 'Push delivery означает, что CI/CD job сам подключается к cluster и применяет manifests через kubectl или helm. Это проще начать, но сложнее безопасно масштабировать по окружениям и clusters.'
      },
      {
        title: 'Argo CD Application',
        text: 'Application - главный объект Argo CD. Он связывает source repo/path/chart, target revision, destination cluster/namespace и sync policy. Через Application Argo CD понимает, что именно надо синхронизировать.'
      },
      {
        title: 'AppProject',
        text: 'AppProject ограничивает, какие repos, clusters, namespaces и resource kinds доступны группе Applications. Это важный слой безопасности и мультикомандной изоляции.'
      },
      {
        title: 'Sync',
        text: 'Sync - применение desired state в cluster. Sync может быть manual или automated. Automated sync часто включает prune и self-heal, но для production это требует хороших review, tests и observability.'
      },
      {
        title: 'Prune',
        text: 'Prune удаляет ресурсы из cluster, если они удалены из Git. Это полезно для чистоты, но опасно без review: случайное удаление manifest может удалить production resource.'
      },
      {
        title: 'Self-heal',
        text: 'Self-heal возвращает cluster к Git, если live state изменили вручную. Это защищает от drift, но требует осознанных исключений для полей, которыми управляют другие controllers.'
      },
      {
        title: 'Rollback через Git',
        text: 'GitOps rollback обычно выполняется через revert commit, возврат image tag или Helm values. Argo CD синхронизирует cluster с предыдущим desired state, а история причины отката остается в Git.'
      },
      {
        title: 'Helm в Argo CD',
        text: 'Argo CD умеет рендерить Helm chart и применять результат. Для окружений обычно используются разные values files: values-dev.yaml, values-stage.yaml, values-prod.yaml.'
      },
      {
        title: 'Kustomize в Argo CD',
        text: 'Kustomize позволяет держать base manifests и overlays для окружений. Base описывает общую часть, overlays меняют replicas, image tag, ingress host, resources и patches.'
      },
      {
        title: 'App of Apps',
        text: 'App of Apps - паттерн, где один корневой Application создает другие Applications. Удобно для bootstrap кластера и управления набором сервисов, но требует понятной структуры репозитория.'
      },
      {
        title: 'ApplicationSet',
        text: 'ApplicationSet генерирует Applications по шаблону: для множества clusters, namespaces, directories или environments. Это полезно для multi-cluster и массового деплоя одинаковых приложений.'
      },
      {
        title: 'Sync waves и hooks',
        text: 'Sync waves задают порядок применения resources. Hooks позволяют запускать job до sync, после sync или при rollback. Это нужно для миграций, bootstrap и зависимых ресурсов.'
      },
      {
        title: 'Secrets в GitOps',
        text: 'Открытые secrets нельзя хранить в Git. Типовые решения: External Secrets Operator, Sealed Secrets, SOPS, Vault, cloud secret manager. В Git хранится зашифрованный secret или ссылка на внешний secret.'
      },
      {
        title: 'Image update',
        text: 'CI может обновлять image tag в Git после сборки. Другой вариант - Argo CD Image Updater, который сам меняет tag по policy. Важно не использовать latest в production без контроля.'
      },
      {
        title: 'Multi-cluster',
        text: 'Argo CD может управлять несколькими Kubernetes clusters. Для этого нужны cluster credentials, AppProjects, RBAC, naming convention и ограничения, чтобы приложение не попало в неправильный cluster.'
      }
    ]),

    dataTable(
      'GitOps vs обычный CI/CD deploy',
      [
        { key: 'point', label: 'Пункт' },
        { key: 'gitops', label: 'GitOps / Pull' },
        { key: 'classic', label: 'Классический Push' }
      ],
      [
        {
          point: 'Кто применяет изменения',
          gitops: 'Controller внутри cluster, например Argo CD.',
          classic: 'CI/CD job с kubectl, helm или API credentials.'
        },
        {
          point: 'Источник истины',
          gitops: 'Git repository с manifests, chart values или overlays.',
          classic: 'Pipeline script, artifact, переменные CI, иногда ручная команда.'
        },
        {
          point: 'Доступ к cluster',
          gitops: 'Argo CD имеет доступ к cluster, CI может не иметь production kubeconfig.',
          classic: 'CI должен иметь доступ к cluster или deploy endpoint.'
        },
        {
          point: 'Drift detection',
          gitops: 'Argo CD постоянно сравнивает Git и live state.',
          classic: 'Drift часто виден только при ручной проверке или следующем deploy.'
        },
        {
          point: 'Rollback',
          gitops: 'Revert commit, возврат values или image tag в Git.',
          classic: 'Повторный deploy старой версии или ручной kubectl/helm rollback.'
        },
        {
          point: 'Аудит',
          gitops: 'История изменений видна в Git, PR/MR и Argo CD events.',
          classic: 'История зависит от CI logs и дисциплины команды.'
        },
        {
          point: 'Риск',
          gitops: 'Неверный auto-sync/prune может удалить ресурсы, если Git ошибочен.',
          classic: 'Секреты и kubeconfig в CI, разные scripts по окружениям, слабый drift control.'
        }
      ]
    ),

    dataTable(
      'Архитектура Argo CD',
      [
        { key: 'component', label: 'Компонент' },
        { key: 'role', label: 'Роль' },
        { key: 'ops', label: 'Что смотреть' }
      ],
      [
        {
          component: 'argocd-server',
          role: 'API server и UI Argo CD.',
          ops: 'Ingress/TLS, SSO, RBAC, access logs, availability.'
        },
        {
          component: 'application-controller',
          role: 'Сравнивает desired/live state и выполняет sync.',
          ops: 'Controller logs, reconcile errors, queue, permissions, cluster access.'
        },
        {
          component: 'repo-server',
          role: 'Клонирует repos и рендерит manifests, Helm charts и Kustomize.',
          ops: 'Repo credentials, render errors, Helm dependencies, plugin errors, CPU/RAM.'
        },
        {
          component: 'dex-server',
          role: 'SSO/OIDC integration, если включен.',
          ops: 'OIDC client, redirect URL, groups mapping.'
        },
        {
          component: 'redis',
          role: 'Cache для Argo CD.',
          ops: 'Availability, memory, restart impact.'
        },
        {
          component: 'Application CRD',
          role: 'Описание одного GitOps-приложения.',
          ops: 'source, destination, syncPolicy, project, status.'
        },
        {
          component: 'AppProject CRD',
          role: 'Границы доступа для группы приложений.',
          ops: 'sourceRepos, destinations, clusterResourceWhitelist, namespaceResourceWhitelist.'
        },
        {
          component: 'ApplicationSet controller',
          role: 'Генерирует Applications по шаблонам.',
          ops: 'Generators, template, permissions, массовые изменения.'
        }
      ]
    ),

    dataTable(
      'Статусы Argo CD',
      [
        { key: 'status', label: 'Статус' },
        { key: 'meaning', label: 'Что означает' },
        { key: 'reaction', label: 'Реакция' }
      ],
      [
        {
          status: 'Synced',
          meaning: 'Live state соответствует desired state из Git.',
          reaction: 'Дальше смотреть health, rollout и бизнес-метрики.'
        },
        {
          status: 'OutOfSync',
          meaning: 'Cluster отличается от Git.',
          reaction: 'Открыть diff, найти drift, ожидающее изменение или ошибку render.'
        },
        {
          status: 'Healthy',
          meaning: 'Resources выглядят рабочими по health checks.',
          reaction: 'Нормальное состояние, но приложение все равно может иметь бизнес-ошибки.'
        },
        {
          status: 'Progressing',
          meaning: 'Resources еще обновляются или ждут готовности.',
          reaction: 'Смотреть rollout, readiness probes, events и время ожидания.'
        },
        {
          status: 'Degraded',
          meaning: 'Resource сломан или не достиг нужного состояния.',
          reaction: 'kubectl describe, logs, events, image pull, probes, quota, permissions.'
        },
        {
          status: 'Missing',
          meaning: 'Resource есть в Git, но отсутствует в cluster.',
          reaction: 'Sync, permissions, namespace, hooks, resource pruning и controller logs.'
        },
        {
          status: 'Unknown',
          meaning: 'Argo CD не может определить состояние.',
          reaction: 'Права к cluster, CRD health checks, API errors и controller logs.'
        }
      ]
    ),

    dataTable(
      'Manifest tools в GitOps',
      [
        { key: 'tool', label: 'Инструмент' },
        { key: 'role', label: 'Как используется' },
        { key: 'note', label: 'Важно' }
      ],
      [
        {
          tool: 'Plain YAML',
          role: 'В Git лежат обычные Kubernetes manifests.',
          note: 'Просто и прозрачно, но много копипасты между окружениями.'
        },
        {
          tool: 'Kustomize',
          role: 'Base + overlays для dev/stage/prod.',
          note: 'Хороший вариант для Kubernetes-native customization без templating.'
        },
        {
          tool: 'Helm',
          role: 'Chart + values files для окружений.',
          note: 'Удобно для параметризации, но важно видеть rendered manifests и diff.'
        },
        {
          tool: 'Jsonnet / plugins',
          role: 'Генерация manifests более гибким языком.',
          note: 'Мощно, но повышает сложность onboarding и troubleshooting.'
        },
        {
          tool: 'ApplicationSet',
          role: 'Генерация Applications по clusters, directories, git files или matrix.',
          note: 'Сильный инструмент для multi-cluster, но ошибка шаблона может затронуть много приложений.'
        }
      ]
    ),

    dataTable(
      'Что хранить в GitOps-репозитории',
      [
        { key: 'item', label: 'Что' },
        { key: 'store', label: 'Хранить' },
        { key: 'avoid', label: 'Не хранить открыто' }
      ],
      [
        {
          item: 'Kubernetes manifests',
          store: 'Deployment, Service, Ingress, HPA, NetworkPolicy, ServiceAccount.',
          avoid: 'Автогенерируемый шум и временные debug patches.'
        },
        {
          item: 'Helm values',
          store: 'values-dev.yaml, values-stage.yaml, values-prod.yaml.',
          avoid: 'Пароли, tokens, private keys.'
        },
        {
          item: 'Kustomize overlays',
          store: 'base и overlays с patches по окружениям.',
          avoid: 'Ручные изменения, которые не проходят review.'
        },
        {
          item: 'Secrets references',
          store: 'ExternalSecret, SealedSecret, SOPS encrypted secret.',
          avoid: 'Обычный Secret с base64 как будто это шифрование.'
        },
        {
          item: 'Argo CD Applications',
          store: 'Application, AppProject, ApplicationSet.',
          avoid: 'Cluster credentials и admin tokens.'
        },
        {
          item: 'Policy',
          store: 'OPA/Kyverno policies, namespace conventions, resource limits.',
          avoid: 'Исключения без комментария и владельца.'
        }
      ]
    ),

    list('Репозиторий GitOps: понятная структура', [
      {
        title: 'App repo и env repo',
        text: 'Частый вариант: код приложения живет в app repo, а manifests/Helm values - в отдельном env или deploy repo. CI в app repo собирает image, а затем обновляет tag в env repo.'
      },
      {
        title: 'Monorepo для manifests',
        text: 'Один deploy repo может хранить apps, environments и clusters. Это удобно для единого обзора, но нужны owners, review rules и аккуратная структура directories.'
      },
      {
        title: 'Разделение окружений',
        text: 'dev, stage и prod должны иметь разные values/overlays и часто разные Argo CD Applications. Production изменения проходят через более строгий review.'
      },
      {
        title: 'Имена и labels',
        text: 'Applications, namespaces, labels и paths должны называться единообразно. Хороший naming ускоряет поиск в Argo UI, kubectl и мониторинге.'
      },
      {
        title: 'Неиспользование latest',
        text: 'latest мешает audit и rollback. Для production лучше immutable tags: git sha, semver или build number. Еще лучше - image digest.'
      }
    ]),

    table('Команды Argo CD и GitOps', [
      {
        command: 'kubectl get pods -n argocd',
        meaning: 'Показывает pod-ы Argo CD.',
        example: 'Первичная диагностика установки Argo CD.',
        note: 'Argo CD pods',
        result: 'NAME                                      READY STATUS\nargocd-application-controller-0          1/1   Running\nargocd-repo-server-7c9c8b76c7-xf2tp      1/1   Running\nargocd-server-6dff7f8b6f-m8l2q           1/1   Running'
      },
      {
        command: 'argocd app list',
        meaning: 'Список Applications и их sync/health status.',
        example: 'Быстрая оценка состояния GitOps-деплоев.',
        note: 'Apps',
        result: 'NAME       CLUSTER  NAMESPACE STATUS     HEALTH\napi-prod   in-cluster app       Synced     Healthy\nweb-prod   in-cluster web       OutOfSync  Healthy'
      },
      {
        command: 'argocd app get api-prod',
        meaning: 'Подробная информация по Application.',
        example: 'Диагностика source, destination, sync policy и resources.',
        note: 'App details',
        result: 'Name: api-prod\nProject: production\nSync Status: Synced\nHealth Status: Healthy\nRepo: https://git.example.com/platform/gitops.git\nPath: apps/api/overlays/prod'
      },
      {
        command: 'argocd app diff api-prod',
        meaning: 'Diff между Git и live state.',
        example: 'Поиск drift или просмотр pending changes до sync.',
        note: 'Diff',
        result: '===== apps/Deployment api =====\n- replicas: 2\n+ replicas: 3\n- image: registry/app:1.4.0\n+ image: registry/app:1.4.1'
      },
      {
        command: 'argocd app sync api-prod',
        meaning: 'Синхронизация Application с Git.',
        example: 'Manual sync после review или emergency rollback через Git.',
        note: 'Sync',
        result: 'TIMESTAMP                  GROUP KIND       NAMESPACE NAME STATUS\n2026-07-26T16:20:01+03:00 apps  Deployment app       api  Synced\nName: api-prod\nSync Status: Synced\nHealth Status: Healthy'
      },
      {
        command: 'argocd app history api-prod',
        meaning: 'История deploy/sync операций Application.',
        example: 'Разбор, какая версия и когда была применена.',
        note: 'History',
        result: 'ID DATE                           REVISION\n7  2026-07-26 16:20:01 +0300 MSK  a1b2c3d\n6  2026-07-26 15:10:44 +0300 MSK  91fe022'
      },
      {
        command: 'argocd app rollback api-prod 6',
        meaning: 'Rollback к предыдущей revision через Argo CD history.',
        example: 'Аварийный откат, если процесс rollback через Git временно недоступен.',
        note: 'Rollback',
        result: 'Application api-prod rolled back to history ID 6'
      },
      {
        command: 'kubectl get applications -n argocd',
        meaning: 'Applications через Kubernetes API.',
        example: 'Диагностика без argocd CLI.',
        note: 'Applications',
        result: 'NAME       SYNC STATUS   HEALTH STATUS\napi-prod   Synced        Healthy\nweb-prod   OutOfSync     Healthy'
      },
      {
        command: 'kubectl describe application api-prod -n argocd',
        meaning: 'Events и status Application.',
        example: 'Поиск причины Degraded, Missing или sync errors.',
        note: 'Describe app',
        result: 'Events:\n  Normal  OperationStarted  Sync operation to a1b2c3d started\n  Normal  ResourceUpdated   Updated apps/Deployment api'
      },
      {
        command: 'kubectl logs -n argocd deployment/argocd-repo-server --tail=100',
        meaning: 'Логи repo-server.',
        example: 'Ошибки клонирования repo, Helm render, Kustomize build или plugins.',
        note: 'Repo server logs',
        result: 'time=\"2026-07-26T13:20:01Z\" level=info msg=\"manifest generated\" repo=\"https://git.example.com/platform/gitops.git\"'
      },
      {
        command: 'kubectl rollout status deployment/api -n app',
        meaning: 'Статус Kubernetes rollout после sync.',
        example: 'Подтверждение, что Deployment действительно развернулся.',
        note: 'Rollout',
        result: 'deployment \"api\" successfully rolled out'
      },
      {
        command: 'git revert a1b2c3d',
        meaning: 'Rollback desired state через Git.',
        example: 'Возврат плохого image tag или manifest change.',
        note: 'Git rollback',
        result: '[main 9f8e7d6] Revert \"deploy api 1.4.1\"'
      }
    ]),

    code(
      'Application: plain manifests или Kustomize',
      `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: api-prod
  namespace: argocd
spec:
  project: production
  source:
    repoURL: https://git.example.com/platform/gitops.git
    targetRevision: main
    path: apps/api/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: app
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true`
    ),

    code(
      'Application: Helm chart через Argo CD',
      `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: web-prod
  namespace: argocd
spec:
  project: production
  source:
    repoURL: https://git.example.com/platform/charts.git
    targetRevision: 1.8.2
    chart: web
    helm:
      valueFiles:
        - values-prod.yaml
      parameters:
        - name: image.tag
          value: "1.4.1"
  destination:
    server: https://kubernetes.default.svc
    namespace: web
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`
    ),

    code(
      'AppProject: ограничения для production',
      `apiVersion: argoproj.io/v1alpha1
kind: AppProject
metadata:
  name: production
  namespace: argocd
spec:
  sourceRepos:
    - https://git.example.com/platform/gitops.git
    - https://git.example.com/platform/charts.git
  destinations:
    - namespace: app
      server: https://kubernetes.default.svc
    - namespace: web
      server: https://kubernetes.default.svc
  namespaceResourceWhitelist:
    - group: apps
      kind: Deployment
    - group: ""
      kind: Service
    - group: networking.k8s.io
      kind: Ingress`
    ),

    code(
      'ApplicationSet: генерация приложений по окружениям',
      `apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata:
  name: api-environments
  namespace: argocd
spec:
  generators:
    - list:
        elements:
          - env: dev
            namespace: api-dev
          - env: stage
            namespace: api-stage
          - env: prod
            namespace: api-prod
  template:
    metadata:
      name: "api-{{env}}"
    spec:
      project: default
      source:
        repoURL: https://git.example.com/platform/gitops.git
        targetRevision: main
        path: "apps/api/overlays/{{env}}"
      destination:
        server: https://kubernetes.default.svc
        namespace: "{{namespace}}"`
    ),

    code(
      'Kustomize: base и overlays',
      `apps/api/
  base/
    deployment.yaml
    service.yaml
    kustomization.yaml
  overlays/
    dev/
      kustomization.yaml
      patch-resources.yaml
    prod/
      kustomization.yaml
      patch-resources.yaml
      ingress.yaml`
    ),

    code(
      'Kustomize overlay: prod',
      `apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: app
resources:
  - ../../base
  - ingress.yaml
images:
  - name: registry.example.com/api
    newTag: "1.4.1"
patches:
  - path: patch-resources.yaml`
    ),

    code(
      'Sync waves: порядок применения ресурсов',
      `apiVersion: batch/v1
kind: Job
metadata:
  name: db-migrations
  annotations:
    argocd.argoproj.io/sync-wave: "1"
    argocd.argoproj.io/hook: PreSync
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: registry.example.com/api-migrations:1.4.1
          command: ["./migrate"]`
    ),

    code(
      'GitLab CI: сборка image и обновление GitOps repo',
      `stages:
  - build
  - update-gitops

build:image:
  stage: build
  script:
    - docker build -t registry.example.com/api:$CI_COMMIT_SHA .
    - docker push registry.example.com/api:$CI_COMMIT_SHA

update:gitops:
  stage: update-gitops
  script:
    - git clone https://git.example.com/platform/gitops.git
    - cd gitops/apps/api/overlays/dev
    - kustomize edit set image registry.example.com/api=registry.example.com/api:$CI_COMMIT_SHA
    - git add kustomization.yaml
    - git commit -m "deploy api $CI_COMMIT_SHA to dev"
    - git push`
    ),

    practiceGuide('Практика GitOps и Argo CD от А до Я', [
      {
        title: 'Поставить Argo CD в локальный cluster',
        goal: 'Получить рабочий Argo CD, UI, CLI и namespace argocd.',
        steps: [
          {
            title: 'Cluster',
            text: 'Для практики подходит minikube, kind или k3d. Kubernetes cluster должен быть доступен через kubectl, а текущий context должен указывать на учебный cluster.',
            commands: ['kubectl config current-context', 'kubectl get nodes']
          },
          {
            title: 'Namespace',
            text: 'Создать namespace argocd и применить installation manifests Argo CD из официального release manifest или Helm chart.',
            commands: ['kubectl create namespace argocd', 'kubectl apply -n argocd -f install.yaml']
          },
          {
            title: 'Pods',
            text: 'Дождаться Running для argocd-server, repo-server, application-controller, redis и dex, если он установлен.',
            commands: ['kubectl get pods -n argocd']
          },
          {
            title: 'Доступ к UI',
            text: 'Для локальной практики использовать port-forward на argocd-server. В production доступ обычно делается через Ingress с TLS и SSO.',
            commands: ['kubectl port-forward svc/argocd-server -n argocd 8080:443']
          },
          {
            title: 'CLI login',
            text: 'Получить initial admin password, выполнить login через argocd CLI и сразу заменить пароль или подключить SSO в реальной среде.',
            commands: ['argocd login localhost:8080']
          }
        ],
        check: 'Итог: Argo CD UI открывается, CLI подключается, все основные pods в namespace argocd готовы.'
      },
      {
        title: 'Подключить репозиторий и задеплоить приложение',
        goal: 'Git repo становится источником деплоя в Kubernetes.',
        steps: [
          {
            title: 'Deploy repo',
            text: 'Подготовить Git repository с manifests, Helm chart или Kustomize overlays. Для начала достаточно Deployment и Service в apps/demo/overlays/dev.',
          },
          {
            title: 'Repo credentials',
            text: 'Добавить repo в Argo CD. Для private repo использовать deploy key или token с минимальными правами на чтение.',
            commands: ['argocd repo add https://git.example.com/platform/gitops.git']
          },
          {
            title: 'Application',
            text: 'Создать Application с repoURL, path, targetRevision, destination namespace и project. Для первого deploy удобнее manual sync.',
            commands: ['kubectl apply -f application.yaml']
          },
          {
            title: 'Sync',
            text: 'Выполнить sync и дождаться Healthy. Если status Degraded или Missing, смотреть events, logs, namespace и resource permissions.',
            commands: ['argocd app sync demo-dev', 'argocd app get demo-dev', 'kubectl get all -n demo']
          },
          {
            title: 'Проверка результата',
            text: 'Service должен иметь endpoints, Deployment - доступные replicas, Pod-ы - Ready. При наличии Ingress или port-forward endpoint должен отдавать ожидаемый ответ.',
            result: 'Application demo-dev имеет Synced/Healthy, Kubernetes resources созданы из Git.'
          }
        ],
        check: 'Итог: commit в Git определяет, что запущено в cluster.'
      },
      {
        title: 'Настроить Helm chart через Argo CD',
        goal: 'Деплой Helm chart с отдельными values для окружения.',
        steps: [
          {
            title: 'Chart',
            text: 'Подготовить chart или использовать существующий. В values-dev.yaml и values-prod.yaml вынести image tag, replicas, resources, ingress host, env и feature flags.',
          },
          {
            title: 'Application source',
            text: 'В Application указать repoURL chart repository, chart name, targetRevision и helm.valueFiles. Для Git-hosted chart source указывается path до chart.',
          },
          {
            title: 'Rendered manifests',
            text: 'Перед sync полезно локально выполнить helm template или смотреть diff в Argo CD. Ошибки шаблонов проявляются на repo-server.',
            commands: ['helm template web ./chart -f values-prod.yaml']
          },
          {
            title: 'Sync policy',
            text: 'Для dev можно включить automated sync. Для prod часто используют manual sync или auto-sync только после merge в protected branch.',
          },
          {
            title: 'Проверка',
            text: 'После sync смотреть Deployment, rollout, Service endpoints и Ingress. Helm release как отдельный объект в cluster не обязательно будет управляться так же, как при helm install.',
            commands: ['argocd app diff web-prod', 'argocd app sync web-prod', 'kubectl rollout status deployment/web -n web']
          }
        ],
        check: 'Итог: Argo CD рендерит chart, применяет manifests и показывает diff по values.'
      },
      {
        title: 'Сделать Kustomize overlays для dev/stage/prod',
        goal: 'Одна база manifests и разные настройки окружений без копипасты.',
        steps: [
          {
            title: 'Base',
            text: 'В base положить общие Deployment, Service, ConfigMap и kustomization.yaml. Base не должен содержать production-only values.',
          },
          {
            title: 'Overlays',
            text: 'В overlays/dev, overlays/stage и overlays/prod добавить kustomization.yaml, namespace, image tag, replicas, resources и patches.',
          },
          {
            title: 'Локальный render',
            text: 'Перед commit выполнить kustomize build для каждого overlay. Это сразу покажет ошибки paths, patches и images.',
            commands: ['kustomize build apps/api/overlays/dev', 'kustomize build apps/api/overlays/prod']
          },
          {
            title: 'Applications',
            text: 'Для каждого overlay создать отдельный Argo CD Application или сгенерировать их через ApplicationSet.',
          },
          {
            title: 'Проверка diff',
            text: 'Argo CD должен показывать понятный diff: например, в prod replicas=3, в dev replicas=1, разные ingress hosts и resource limits.',
            result: 'Окружения отличаются overlay-ами, а общая база не дублируется.'
          }
        ],
        check: 'Итог: dev/stage/prod управляются одной структурой manifests с ясными отличиями.'
      },
      {
        title: 'Внедрить App of Apps',
        goal: 'Один root Application управляет набором дочерних Applications.',
        steps: [
          {
            title: 'Root directory',
            text: 'Создать директорию clusters/prod/apps, где лежат Application manifests для всех сервисов production cluster.',
          },
          {
            title: 'Root Application',
            text: 'Создать Application, который указывает на clusters/prod/apps. Он применит дочерние Applications как обычные Kubernetes resources.',
          },
          {
            title: 'Projects и namespaces',
            text: 'Дочерние Applications должны ссылаться на правильные AppProjects и namespaces. Root Application не должен обходить ограничения безопасности.',
          },
          {
            title: 'Sync порядок',
            text: 'Для зависимостей использовать sync waves: сначала namespaces и CRDs, затем databases/operators, затем приложения.',
          },
          {
            title: 'Проверка',
            text: 'После sync root Application должны появиться дочерние Applications. Каждая дочерняя Application отдельно показывает свой sync и health status.',
            result: 'Root Application управляет списком Applications, а не смешивает все manifests в один огромный deploy.'
          }
        ],
        check: 'Итог: кластер можно bootstrap-ить из одного root Application.'
      },
      {
        title: 'Настроить ApplicationSet для нескольких окружений',
        goal: 'Автоматически создавать Applications по шаблону.',
        steps: [
          {
            title: 'Generator',
            text: 'Выбрать generator: list для небольшого списка окружений, git directories для приложений из repo, clusters для multi-cluster, matrix для комбинации cluster+app.',
          },
          {
            title: 'Template',
            text: 'В template описать имя Application, project, source path и destination namespace с переменными generator-а.',
          },
          {
            title: 'Ограничения',
            text: 'ApplicationSet может создать много Applications сразу. Изменение шаблона требует review, особенно если используется prune или production destinations.',
          },
          {
            title: 'Проверка',
            text: 'После применения ApplicationSet убедиться, что созданные Applications указывают на правильные paths и namespaces.',
            commands: ['kubectl get applicationsets -n argocd', 'kubectl get applications -n argocd']
          }
        ],
        check: 'Итог: новые environments или clusters добавляются через данные generator-а, а не ручную копипасту Applications.'
      },
      {
        title: 'Организовать rollback через Git',
        goal: 'Откат релиза с audit trail и без ручного patch в cluster.',
        steps: [
          {
            title: 'Плохая версия',
            text: 'Определить commit, который изменил image tag, chart version или values. По Argo CD history и Git history видно, какая revision была применена.',
            commands: ['argocd app history api-prod', 'git log --oneline']
          },
          {
            title: 'Revert',
            text: 'Вернуть manifest или values к рабочей версии через revert commit или отдельный fix commit. Для production изменение проходит review.',
            commands: ['git revert a1b2c3d']
          },
          {
            title: 'Sync',
            text: 'Дождаться auto-sync или выполнить manual sync. Затем смотреть rollout status, health и метрики приложения.',
            commands: ['argocd app sync api-prod', 'kubectl rollout status deployment/api -n app']
          },
          {
            title: 'После отката',
            text: 'В incident notes указать причину, commit, affected version и дальнейшие действия. Откат не заменяет разбор причины.',
            result: 'Кластер соответствует предыдущему desired state, история отката видна в Git.'
          }
        ],
        check: 'Итог: rollback выполнен через Git, а не скрытой ручной правкой в production.'
      },
      {
        title: 'Разобрать OutOfSync или Degraded',
        goal: 'Пошаговая диагностика типовой проблемы Argo CD.',
        steps: [
          {
            title: 'Diff',
            text: 'Для OutOfSync сначала смотреть diff. Если отличие ожидаемое, нужен sync. Если отличие ручное, выяснить причину ручной правки.',
            commands: ['argocd app diff api-prod']
          },
          {
            title: 'Render',
            text: 'Если manifests не генерируются, смотреть repo-server logs, Helm dependencies, values files, Kustomize paths и credentials к repo.',
            commands: ['kubectl logs -n argocd deployment/argocd-repo-server --tail=100']
          },
          {
            title: 'Kubernetes events',
            text: 'Если sync прошел, но health Degraded, смотреть describe и events конкретного Deployment, Pod, Ingress, Job или CRD.',
            commands: ['kubectl describe deployment api -n app', 'kubectl get events -n app --sort-by=.metadata.creationTimestamp']
          },
          {
            title: 'Permissions',
            text: 'Если Argo CD не может создать resource, смотреть AppProject restrictions, Kubernetes RBAC, namespace existence и cluster credentials.',
          },
          {
            title: 'Исключения diff',
            text: 'Если diff появляется из-за полей, которыми управляет другой controller, использовать ignoreDifferences только после понимания причины.',
            result: 'Причина OutOfSync/Degraded ясна: drift, render error, RBAC, namespace, invalid manifest или проблема workload.'
          }
        ],
        check: 'Итог: проблема найдена по diff, logs и Kubernetes events, а не угадана по статусу.'
      },
      {
        title: 'Настроить secrets для GitOps',
        goal: 'Secrets не хранятся открытым текстом в Git.',
        steps: [
          {
            title: 'Выбор подхода',
            text: 'Для Kubernetes часто используют External Secrets Operator, Sealed Secrets или SOPS. Для cloud-native окружений удобно читать secrets из cloud secret manager.'
          },
          {
            title: 'Git representation',
            text: 'В Git хранится ExternalSecret, encrypted Secret или ссылка на secret. Обычный Kubernetes Secret в base64 не является безопасным хранением.'
          },
          {
            title: 'Доступы',
            text: 'ServiceAccount, который читает внешний secret manager, получает минимальные права только на нужные secrets.'
          },
          {
            title: 'Rotation',
            text: 'Процесс rotation должен быть описан: изменение секрета, rollout приложения, контроль ошибок, rollback при необходимости.'
          },
          {
            title: 'Проверка',
            text: 'В Git нет открытых паролей, Argo CD применяет secret reference, приложение получает secret в runtime.',
            result: 'Secret управляется через GitOps без раскрытия значения в репозитории.'
          }
        ],
        check: 'Итог: GitOps не превращает Git в хранилище паролей.'
      },
      {
        title: 'Подготовить Argo CD к production',
        goal: 'Минимальный production checklist для GitOps-controller.',
        steps: [
          {
            title: 'Доступ',
            text: 'Включить SSO/OIDC, отключить общую работу под admin, настроить RBAC по командам и AppProjects.'
          },
          {
            title: 'Репозитории',
            text: 'Deploy keys/tokens имеют минимальные права. Production repos защищены branch protection, review rules и обязательными checks.'
          },
          {
            title: 'Sync policy',
            text: 'Для dev возможен auto-sync. Для prod политика зависит от зрелости команды: часто manual sync или auto-sync после merge в protected branch.'
          },
          {
            title: 'Observability',
            text: 'Метрики Argo CD, alerts на sync failures, degraded apps, repo-server errors, controller errors и долгий OutOfSync.'
          },
          {
            title: 'Backup',
            text: 'Argo CD Applications, AppProjects, repositories и config должны быть восстановимы из Git или backup. Сам GitOps repo становится критичным компонентом.'
          },
          {
            title: 'Runbook',
            text: 'Документировать действия при Degraded, failed sync, broken repo credentials, rollback, массовом prune и недоступном Git.',
            result: 'Argo CD имеет SSO/RBAC, alerts, защищенные repos и понятный процесс rollback.'
          }
        ],
        check: 'Итог: GitOps-controller готов к реальной эксплуатации, а не только к демо.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Что такое GitOps?',
        text: 'GitOps - подход, где желаемое состояние системы хранится в Git, а controller синхронизирует live state с этим состоянием. Для Kubernetes это означает, что manifests, Helm values, Kustomize overlays и версии image проходят через Git review и применяются Argo CD или Flux.'
      },
      {
        title: 'Зачем нужен Argo CD?',
        text: 'Argo CD автоматизирует delivery в Kubernetes по GitOps-модели. Он следит за repo, рендерит manifests, сравнивает их с cluster, показывает diff, выполняет sync, обнаруживает drift и показывает health ресурсов.'
      },
      {
        title: 'Чем GitOps отличается от обычного CI/CD?',
        text: 'В обычном push-подходе CI job сам применяет изменения в cluster. В GitOps pull-подходе controller внутри cluster тянет состояние из Git. Это дает лучший audit, drift detection и снижает необходимость давать CI прямой production-доступ.'
      },
      {
        title: 'Что такое desired state и live state?',
        text: 'Desired state - состояние, описанное в Git. Live state - то, что реально находится в Kubernetes. Argo CD постоянно сравнивает эти состояния. Если они отличаются, приложение получает статус OutOfSync.'
      },
      {
        title: 'Что такое drift?',
        text: 'Drift - расхождение между Git и cluster. Например, replicas изменили через kubectl, кто-то удалил Service, admission controller поменял поля или apply прошел не из Git. Argo CD показывает drift через diff.'
      },
      {
        title: 'Что такое Argo CD Application?',
        text: 'Application - CRD, который описывает, откуда брать manifests и куда их применять. В нем задаются repoURL, path или chart, targetRevision, destination cluster/namespace, project и sync policy.'
      },
      {
        title: 'Что такое AppProject?',
        text: 'AppProject ограничивает Applications: разрешенные repositories, clusters, namespaces и resource kinds. Это основной способ разделить команды и окружения внутри одного Argo CD.'
      },
      {
        title: 'Что означает Synced и OutOfSync?',
        text: 'Synced означает, что live state совпадает с desired state. OutOfSync означает отличие cluster от Git: ожидающее изменение, drift, удаленный ресурс, измененное поле или render/diff особенность.'
      },
      {
        title: 'Что означает Healthy и Degraded?',
        text: 'Healthy означает, что resources выглядят рабочими по health checks Argo CD. Degraded означает, что ресурс не достиг нужного состояния: Deployment не развернулся, Pod не Ready, Job упал, Ingress или CRD имеют ошибку.'
      },
      {
        title: 'Почему sync status и health status - разные вещи?',
        text: 'Sync status отвечает на вопрос: совпадает ли cluster с Git. Health status отвечает на вопрос: работает ли resource. Приложение может быть Synced, но Degraded, если Git применен, но Pod-ы падают.'
      },
      {
        title: 'Что такое auto-sync?',
        text: 'Auto-sync автоматически применяет изменения из Git. Это удобно для dev и зрелых production-процессов, но требует review, tests, protected branches, alerts и понимания prune/self-heal.'
      },
      {
        title: 'Что такое prune?',
        text: 'Prune удаляет ресурсы из cluster, если они удалены из Git. Он поддерживает чистоту, но опасен при случайном удалении manifest или неверном path. Для production prune требует аккуратного review.'
      },
      {
        title: 'Что такое self-heal?',
        text: 'Self-heal возвращает cluster к Git при ручном drift. Если кто-то изменил replicas через kubectl, Argo CD может вернуть значение из Git. Это полезно, но требует ignoreDifferences для полей, которыми управляют другие controllers.'
      },
      {
        title: 'Как сделать rollback в GitOps?',
        text: 'Базовый rollback - revert commit или возврат image tag/Helm values/Kustomize overlay к рабочей версии. После этого Argo CD синхронизирует cluster. Такой откат имеет audit trail в Git.'
      },
      {
        title: 'Чем Helm отличается от Kustomize в Argo CD?',
        text: 'Helm использует templates и values files, подходит для packaged apps и сильной параметризации. Kustomize использует base и overlays без templating, хорошо ложится на Kubernetes-native manifests. Argo CD умеет работать с обоими подходами.'
      },
      {
        title: 'Что такое App of Apps?',
        text: 'App of Apps - паттерн, где root Application управляет дочерними Applications. Это удобно для bootstrap cluster и централизованного списка приложений, но может усложнить понимание зависимостей.'
      },
      {
        title: 'Что такое ApplicationSet?',
        text: 'ApplicationSet генерирует Applications по шаблону: из списка, Git directories, clusters или matrix. Это полезно для multi-cluster и множества environments, но требует осторожности, потому что ошибка шаблона массово влияет на Applications.'
      },
      {
        title: 'Что такое sync waves и hooks?',
        text: 'Sync waves задают порядок применения resources. Hooks запускают Job или другой resource на этапах PreSync, Sync, PostSync и SyncFail. Они нужны для миграций, CRDs, bootstrap и зависимых операций.'
      },
      {
        title: 'Как хранить secrets в GitOps?',
        text: 'Открытые secrets в Git не хранятся. Используются External Secrets Operator, Sealed Secrets, SOPS, Vault или cloud secret manager. В Git хранится encrypted value или описание, откуда secret подтянуть.'
      },
      {
        title: 'Что такое Argo CD Image Updater?',
        text: 'Image Updater может обновлять image tags в Git или Argo CD parameters по заданной policy. Это автоматизирует доставку новых images, но требует правил, чтобы production не обновлялся случайно на неподходящую версию.'
      },
      {
        title: 'Почему latest tag плох для GitOps?',
        text: 'latest не дает надежного audit и rollback. Один и тот же manifest может запускать разные images в разное время. Для GitOps лучше immutable tag: commit SHA, semver, build number или digest.'
      },
      {
        title: 'Что смотреть при OutOfSync?',
        text: 'Сначала diff. Затем source path, branch/revision, rendered manifests, manual cluster changes, ignored differences, generated fields и статус sync. Если diff ожидаемый, нужен sync; если нет - выясняется источник drift.'
      },
      {
        title: 'Что смотреть при Degraded?',
        text: 'Events, kubectl describe, pod logs, rollout status, image pull errors, probes, resource quotas, RBAC, namespace, CRDs и controller logs. Degraded чаще связан не с Git, а с тем, что Kubernetes resource не стал рабочим.'
      },
      {
        title: 'Какие риски у GitOps?',
        text: 'Ошибочный commit может быстро попасть в cluster, prune может удалить ресурс, auto-sync без review опасен, secrets можно случайно раскрыть в Git, ApplicationSet может массово создать неправильные Applications, а неверный RBAC может дать лишние права.'
      },
      {
        title: 'Что обязательно настроить в production Argo CD?',
        text: 'SSO/OIDC, RBAC, AppProjects, защищенные repos, branch protection, alerts, backup, понятный rollback, ограниченные repo credentials, observability Argo CD components и процесс review для production changes.'
      }
    ])
  ]
}
