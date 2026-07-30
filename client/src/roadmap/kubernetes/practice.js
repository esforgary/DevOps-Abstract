import { code, practiceGuide, table } from '../helpers'

export default {
  id: 'kubernetes-practice',
  title: 'Практика',
  summary: 'Локальный кластер, ручной деплой, probes, полный стек и Helm chart.',
  blocks: [
    practiceGuide('Kubernetes-процессы от А до Я', [
      {
        title: 'Поставить кластер локально',
        goal: 'Локальный Kubernetes через minikube, kind или k3d, чтобы безопасно применять манифесты и ломать стенд.',
        steps: [
          {
            title: 'Выбрать вариант локального кластера',
            text: 'Для учебной практики подходят три варианта. minikube удобен для первого знакомства и addon-ов. kind запускает Kubernetes-ноды как Docker containers и хорошо подходит для CI. k3d запускает k3s внутри Docker и быстро поднимает легкий кластер. Достаточно выбрать один основной вариант, но полезно понимать все три.',
            commands: ['minikube version', 'kind version', 'k3d version', 'kubectl version --client'],
            result: 'На машине доступны kubectl и один из локальных инструментов: minikube, kind или k3d.',
            verify: 'kubectl version --client показывает версию клиента без ошибки.'
          },
          {
            title: 'Поднять кластер через minikube',
            text: 'minikube создает локальный Kubernetes-кластер в VM или Docker. Для старта достаточно одного node. После запуска нужно проверить, что kubectl смотрит в правильный context и видит node в Ready.',
            commands: ['minikube start --driver=docker', 'kubectl config current-context', 'kubectl get nodes'],
            result: 'Появляется context minikube, node находится в статусе Ready.',
            verify: 'kubectl get nodes показывает minikube со статусом Ready.'
          },
          {
            title: 'Поднять кластер через kind',
            text: 'kind удобен, когда нужен кластер внутри Docker. Для практики можно создать один control-plane node и один worker node через config-файл. Это ближе к реальной архитектуре, чем одиночная node.',
            commands: ['kind create cluster --name devops-lab', 'kubectl cluster-info --context kind-devops-lab', 'kubectl get nodes'],
            result: 'Создан kind-кластер devops-lab, kubectl видит control-plane node.',
            verify: 'kubectl config current-context показывает kind-devops-lab.'
          },
          {
            title: 'Поднять кластер через k3d',
            text: 'k3d запускает легкий k3s-кластер внутри Docker. Он быстро стартует и хорошо подходит для экспериментов с несколькими agents. Порт 8080 можно пробросить на встроенный load balancer, чтобы тестировать Ingress или Service.',
            commands: ['k3d cluster create devops-lab --agents 2 -p "8080:80@loadbalancer"', 'kubectl get nodes', 'kubectl get pods -A'],
            result: 'Создан k3d-кластер с control-plane и двумя worker agents.',
            verify: 'kubectl get pods -A показывает системные Pod-ы в Running или Completed.'
          },
          {
            title: 'Создать рабочий namespace',
            text: 'Практику лучше вести в отдельном namespace, чтобы учебные объекты не смешивались с системными. Все дальнейшие команды можно запускать с -n devops или настроить namespace в context.',
            commands: ['kubectl create namespace devops', 'kubectl config set-context --current --namespace=devops', 'kubectl get ns'],
            result: 'Namespace devops создан и выбран как текущий.',
            verify: 'kubectl config view --minify показывает namespace: devops.'
          },
          {
            title: 'Проверить системные компоненты',
            text: 'Перед деплоем приложений нужно убедиться, что DNS и системные Pod-ы работают. Если CoreDNS не Running, Service discovery внутри кластера будет ломаться, даже если application YAML написан правильно.',
            commands: ['kubectl get pods -A', 'kubectl get svc -A', 'kubectl get events -A --sort-by=.lastTimestamp'],
            result: 'Системные Pod-ы работают, kube-system не содержит постоянных CrashLoopBackOff.',
            verify: 'CoreDNS находится в Running, nodes Ready, events не показывают постоянных сетевых ошибок.'
          }
        ],
        check: 'Локальный кластер готов, если kubectl смотрит в нужный context, node находится в Ready, namespace devops создан, CoreDNS работает, а kubectl get pods -A не показывает критичных падений.'
      },
      {
        title: 'Задеплоить приложение вручную',
        goal: 'Написать манифесты руками: Deployment, Service и ConfigMap, обновить image, посмотреть RollingUpdate, сделать rollback и масштабирование.',
        steps: [
          {
            title: 'Подготовить папку манифестов',
            text: 'В проекте удобно держать отдельную папку k8s/base. Туда кладутся ConfigMap, Deployment и Service. На первом этапе без Helm важно руками увидеть, как связаны labels, selectors, ports, envFrom и rollout.',
            commands: ['mkdir -p k8s/base', 'touch k8s/base/configmap.yml k8s/base/deployment.yml k8s/base/service.yml'],
            result: 'Появилась папка k8s/base с тремя основными манифестами.',
            verify: 'ls k8s/base показывает configmap.yml, deployment.yml и service.yml.'
          },
          {
            title: 'Описать ConfigMap',
            text: 'ConfigMap хранит несекретные настройки приложения: APP_ENV, LOG_LEVEL, FEATURE_FLAG, публичный URL. Эти значения подключаются в Deployment через envFrom или отдельные env entries.',
            commands: ['kubectl apply -f k8s/base/configmap.yml', 'kubectl get configmap'],
            result: 'ConfigMap api-config создан в namespace devops.',
            verify: 'kubectl describe configmap api-config показывает ключи APP_ENV и LOG_LEVEL.'
          },
          {
            title: 'Описать Deployment',
            text: 'Deployment должен содержать replicas, selector, template labels, container image, ports, envFrom, resources и probes. selector и labels обязаны совпадать, иначе Deployment создаст Pod-ы, но Service не найдет endpoints.',
            commands: ['kubectl apply -f k8s/base/deployment.yml', 'kubectl get deploy,pods', 'kubectl rollout status deployment/api'],
            result: 'Deployment api создает Pod-ы, rollout завершается успешно.',
            verify: 'kubectl get pods показывает READY 1/1, а rollout status сообщает successfully rolled out.'
          },
          {
            title: 'Описать Service',
            text: 'Service дает стабильный DNS и virtual IP для Pod-ов. В Service selector должен совпадать с label Pod-ов, port — внешний порт Service внутри кластера, targetPort — порт контейнера.',
            commands: ['kubectl apply -f k8s/base/service.yml', 'kubectl get svc,endpoints', 'kubectl describe svc api'],
            result: 'Service api создан и получил endpoints на Pod-ы Deployment.',
            verify: 'kubectl get endpoints api показывает IP Pod-ов, а не пустой список.'
          },
          {
            title: 'Открыть доступ локально',
            text: 'Для локальной проверки можно использовать port-forward. Это не production-способ публикации, а быстрый туннель от localhost к Service или Pod.',
            commands: ['kubectl port-forward svc/api 8080:80', 'curl -I http://127.0.0.1:8080/health'],
            result: 'Приложение отвечает через localhost:8080.',
            verify: 'curl возвращает HTTP 200 или ожидаемый health-ответ.'
          },
          {
            title: 'Посмотреть RollingUpdate',
            text: 'Обновление image через kubectl set image меняет Pod template, создает новую ReplicaSet и постепенно заменяет старые Pod-ы. Deployment сохраняет revision history, поэтому rollout можно откатить.',
            commands: ['kubectl set image deployment/api api=nginx:1.27-alpine', 'kubectl rollout status deployment/api', 'kubectl rollout history deployment/api'],
            result: 'Deployment проходит rolling update и получает новую revision.',
            verify: 'kubectl rollout history deployment/api показывает новую revision.'
          },
          {
            title: 'Сделать rollback',
            text: 'Rollback возвращает Deployment к предыдущей revision. Это важно для собеседований: Kubernetes не только выкатывает новую версию, но и хранит историю rollout для быстрого отката.',
            commands: ['kubectl rollout undo deployment/api', 'kubectl rollout status deployment/api', 'kubectl rollout history deployment/api'],
            result: 'Deployment откатился на предыдущую версию image.',
            verify: 'kubectl describe deploy api показывает image из предыдущей revision.'
          },
          {
            title: 'Масштабировать replicas',
            text: 'Scale меняет количество Pod-ов. Увеличение до 5 показывает работу ReplicaSet и балансировку Service. Уменьшение до 1 показывает, что лишние Pod-ы удаляются, а Service продолжает указывать на оставшийся endpoint.',
            commands: ['kubectl scale deployment/api --replicas=5', 'kubectl get pods -l app=api', 'kubectl scale deployment/api --replicas=1', 'kubectl get endpoints api'],
            result: 'Количество Pod-ов меняется с 1 до 5 и обратно до 1.',
            verify: 'kubectl get pods -l app=api показывает ожидаемое количество Running Pod-ов.'
          }
        ],
        check: 'Ручной деплой освоен, если ConfigMap, Deployment и Service применяются через kubectl apply, Service получает endpoints, приложение открывается через port-forward, RollingUpdate виден в history, rollback работает, а replicas масштабируются до 5 и обратно до 1.'
      },
      {
        title: 'Поиграть с проверками',
        goal: 'Добавить readiness и liveness probes, сломать каждую проверку отдельно и увидеть разное поведение Kubernetes.',
        steps: [
          {
            title: 'Добавить readinessProbe',
            text: 'Readiness probe показывает, готов ли Pod принимать трафик. Если readiness падает, Pod остается Running, но убирается из endpoints Service. Это защищает пользователей от трафика на неготовый container.',
            commands: ['kubectl apply -f k8s/base/deployment.yml', 'kubectl get pods', 'kubectl get endpoints api'],
            result: 'Pod Running и Ready, Service endpoints содержит IP Pod-а.',
            verify: 'kubectl get pods показывает READY 1/1.'
          },
          {
            title: 'Сломать readiness',
            text: 'Для эксперимента path readiness можно заменить на несуществующий /not-ready. Kubernetes перестанет отправлять трафик в Pod через Service, но kubelet не будет перезапускать container, потому что liveness остается рабочей.',
            commands: ['kubectl patch deployment api --type=json -p "[{\\"op\\":\\"replace\\",\\"path\\":\\"/spec/template/spec/containers/0/readinessProbe/httpGet/path\\",\\"value\\":\\"/not-ready\\"}]"', 'kubectl rollout status deployment/api', 'kubectl get pods', 'kubectl get endpoints api'],
            result: 'Pod Running, но READY становится 0/1, endpoints Service пустеют.',
            verify: 'kubectl describe pod показывает Readiness probe failed, но restart count не растет.'
          },
          {
            title: 'Вернуть readiness',
            text: 'После возврата path /health Pod снова становится Ready, а Service получает endpoints. Это демонстрирует роль readiness в управлении трафиком.',
            commands: ['kubectl patch deployment api --type=json -p "[{\\"op\\":\\"replace\\",\\"path\\":\\"/spec/template/spec/containers/0/readinessProbe/httpGet/path\\",\\"value\\":\\"/health\\"}]"', 'kubectl rollout status deployment/api', 'kubectl get endpoints api'],
            result: 'Pod снова READY 1/1, endpoints Service восстановлены.',
            verify: 'curl через port-forward снова получает успешный ответ.'
          },
          {
            title: 'Сломать liveness',
            text: 'Liveness probe показывает, жив ли container. Если liveness падает, kubelet перезапускает container. Для эксперимента path liveness можно заменить на /dead. В отличие от readiness, здесь должен расти restart count.',
            commands: ['kubectl patch deployment api --type=json -p "[{\\"op\\":\\"replace\\",\\"path\\":\\"/spec/template/spec/containers/0/livenessProbe/httpGet/path\\",\\"value\\":\\"/dead\\"}]"', 'kubectl get pods -w', 'kubectl describe pod -l app=api'],
            result: 'Pod начинает перезапускаться, restart count увеличивается.',
            verify: 'kubectl describe pod показывает Liveness probe failed и Killing container.'
          },
          {
            title: 'Вернуть liveness',
            text: 'После восстановления liveness path Pod должен стабилизироваться. Этот сценарий показывает разницу: readiness управляет попаданием Pod-а в Service, liveness управляет рестартом container.',
            commands: ['kubectl patch deployment api --type=json -p "[{\\"op\\":\\"replace\\",\\"path\\":\\"/spec/template/spec/containers/0/livenessProbe/httpGet/path\\",\\"value\\":\\"/health\\"}]"', 'kubectl rollout status deployment/api', 'kubectl get pods'],
            result: 'Deployment стабилизируется, новые рестарты прекращаются.',
            verify: 'Через несколько минут restart count больше не растет.'
          }
        ],
        check: 'Probes понятны, если сломанная readiness убирает Pod из Service без рестарта, сломанная liveness вызывает рестарты, а восстановление path возвращает Deployment в стабильное состояние.'
      },
      {
        title: 'Полный стек приложения',
        goal: 'Развернуть frontend, backend и PostgreSQL, при этом понять, когда базу можно не тащить в Kubernetes.',
        steps: [
          {
            title: 'Разделить компоненты',
            text: 'Полный стек обычно состоит из frontend, backend, database и внешнего доступа. Frontend и backend хорошо подходят для Deployment. PostgreSQL можно запускать в Kubernetes через StatefulSet/PVC для практики, но в production часто лучше managed database вне кластера.',
            commands: ['mkdir -p k8s/stack', 'touch k8s/stack/postgres.yml k8s/stack/backend.yml k8s/stack/frontend.yml k8s/stack/ingress.yml'],
            result: 'Появилась папка k8s/stack под манифесты полного приложения.',
            verify: 'ls k8s/stack показывает файлы postgres, backend, frontend и ingress.'
          },
          {
            title: 'Описать Secret и ConfigMap',
            text: 'Backend получает DATABASE_URL, APP_ENV и feature flags. Пароль базы хранится в Secret, а несекретные параметры в ConfigMap. Secret не должен попадать в публичный репозиторий с настоящими значениями.',
            commands: ['kubectl apply -f k8s/stack/secrets.yml', 'kubectl apply -f k8s/stack/config.yml'],
            result: 'Созданы Secret и ConfigMap для backend.',
            verify: 'kubectl get secret,configmap показывает backend-secret и backend-config.'
          },
          {
            title: 'Поднять PostgreSQL для учебного стенда',
            text: 'Для практики PostgreSQL можно описать StatefulSet с PVC и ClusterIP Service. Это показывает storage, DNS и зависимость backend от базы. Для production стоит отдельно оценивать managed database, backup, replication, monitoring и disaster recovery.',
            commands: ['kubectl apply -f k8s/stack/postgres.yml', 'kubectl rollout status statefulset/postgres', 'kubectl get pvc'],
            result: 'PostgreSQL Pod запущен, PVC привязан, Service postgres доступен внутри namespace.',
            verify: 'kubectl get pvc показывает Bound, а kubectl get pods показывает postgres-0 Running.'
          },
          {
            title: 'Поднять backend',
            text: 'Backend описывается Deployment и Service. В env указывается DATABASE_URL с host postgres, а не localhost. Kubernetes DNS разрешит postgres в ClusterIP Service базы внутри namespace.',
            commands: ['kubectl apply -f k8s/stack/backend.yml', 'kubectl rollout status deployment/backend', 'kubectl logs deployment/backend --tail=50'],
            result: 'Backend подключается к PostgreSQL и отвечает на /health.',
            verify: 'kubectl port-forward svc/backend 8080:80 и curl http://127.0.0.1:8080/health возвращают успешный ответ.'
          },
          {
            title: 'Поднять frontend',
            text: 'Frontend обычно собирается в Docker image и запускается как Deployment за Service. Если frontend — статический SPA, внутри image может быть Nginx. API URL должен указывать на backend Service или Ingress host.',
            commands: ['kubectl apply -f k8s/stack/frontend.yml', 'kubectl rollout status deployment/frontend', 'kubectl get svc frontend'],
            result: 'Frontend Deployment запущен и доступен через Service.',
            verify: 'kubectl port-forward svc/frontend 8081:80 и curl -I http://127.0.0.1:8081 возвращают HTTP 200.'
          },
          {
            title: 'Добавить Ingress',
            text: 'Ingress связывает внешний host с frontend и backend paths. Например, / открывает frontend, а /api отправляет трафик в backend Service. Для локального кластера нужен Ingress Controller или addon.',
            commands: ['kubectl apply -f k8s/stack/ingress.yml', 'kubectl get ingress', 'kubectl describe ingress app'],
            result: 'Ingress содержит правила для frontend и backend.',
            verify: 'curl с Host header попадает в нужный Service.'
          },
          {
            title: 'Проверить связи внутри кластера',
            text: 'После деплоя важно проверить DNS, endpoints, logs и сетевую связность. Backend должен видеть postgres по имени Service, frontend должен ходить в backend, а Ingress должен маршрутизировать наружный HTTP-трафик.',
            commands: ['kubectl get pods,svc,endpoints,ingress', 'kubectl exec deployment/backend -- nslookup postgres', 'kubectl logs deployment/backend --tail=100'],
            result: 'Все workload-ы Running, Service endpoints заполнены, DNS работает.',
            verify: 'nslookup postgres возвращает cluster DNS-адрес, endpoints не пустые, logs не содержат connection refused.'
          }
        ],
        check: 'Полный стек готов, если PostgreSQL или внешняя managed DB доступна backend-у, backend отвечает на health, frontend открывается, Service endpoints заполнены, Ingress маршрутизирует HTTP, а logs не показывают сетевых ошибок.'
      },
      {
        title: 'Helm chart для приложения',
        goal: 'Обернуть манифесты в chart, вынести replicas, image tag, resource limits и ingress host в values, затем задеплоить dev и prod в разные namespaces.',
        steps: [
          {
            title: 'Создать chart',
            text: 'Helm chart должен лежать отдельно от обычных манифестов, например charts/api. Внутри находятся Chart.yaml, values.yaml и templates. Стандартный helm create создает много лишних примеров, поэтому после генерации их нужно упростить под приложение.',
            commands: ['mkdir -p charts', 'helm create charts/api', 'rm charts/api/templates/*.txt'],
            result: 'Появился chart charts/api со стандартной структурой.',
            verify: 'ls charts/api показывает Chart.yaml, values.yaml и templates.'
          },
          {
            title: 'Вынести параметры в values',
            text: 'В values.yaml должны жить параметры, которые отличаются между окружениями: replicas, image.repository, image.tag, resources.requests/limits, service.port, ingress.host, env и feature flags. В templates нельзя жестко зашивать production host и tag.',
            commands: ['nano charts/api/values.yaml'],
            result: 'values.yaml содержит replicas, image tag, resource limits и ingress host.',
            verify: 'helm template api charts/api показывает, что значения подставляются в YAML.'
          },
          {
            title: 'Сделать values-dev и values-prod',
            text: 'values-dev.yaml обычно содержит меньше replicas, dev host и более слабые resources. values-prod.yaml содержит production host, больше replicas, строгие limits и production image tag. Так один chart разворачивается в разные окружения без копирования templates.',
            commands: ['nano charts/api/values-dev.yaml', 'nano charts/api/values-prod.yaml'],
            result: 'Есть отдельные values для dev и prod окружений.',
            verify: 'diff values-dev.yaml values-prod.yaml показывает только параметры окружения, а не дублирование templates.'
          },
          {
            title: 'Проверить render и lint',
            text: 'Перед установкой chart нужно отрендерить итоговые манифесты и прогнать lint. Это ловит ошибки шаблонов, пропущенные значения, неправильные отступы YAML и невалидные поля.',
            commands: ['helm lint charts/api', 'helm template api charts/api -f charts/api/values-dev.yaml'],
            result: 'Chart проходит lint, template выводит Deployment, Service и Ingress.',
            verify: 'helm template не содержит пустых image tags и неверных host.'
          },
          {
            title: 'Задеплоить dev namespace',
            text: 'Dev release ставится в namespace app-dev через values-dev.yaml. Команда upgrade --install подходит для повторяемого деплоя: если release нет, Helm его установит, если есть — обновит.',
            commands: ['kubectl create namespace app-dev', 'helm upgrade --install api charts/api -n app-dev -f charts/api/values-dev.yaml', 'helm status api -n app-dev'],
            result: 'Release api установлен в namespace app-dev.',
            verify: 'kubectl get deploy,svc,ingress -n app-dev показывает объекты chart-а.'
          },
          {
            title: 'Задеплоить prod namespace',
            text: 'Prod release ставится отдельным namespace app-prod через values-prod.yaml. Так dev и prod используют один chart, но разные replicas, image tags, resources и ingress hosts.',
            commands: ['kubectl create namespace app-prod', 'helm upgrade --install api charts/api -n app-prod -f charts/api/values-prod.yaml', 'helm list -A'],
            result: 'Release api установлен отдельно в app-prod.',
            verify: 'helm list -A показывает releases api в app-dev и app-prod.'
          },
          {
            title: 'Проверить upgrade и rollback',
            text: 'Helm хранит историю revisions release. При обновлении image tag появляется новая revision. Если релиз сломался, helm rollback возвращает предыдущую revision.',
            commands: ['helm upgrade api charts/api -n app-dev -f charts/api/values-dev.yaml --set image.tag=1.0.1', 'helm history api -n app-dev', 'helm rollback api 1 -n app-dev'],
            result: 'Release обновляется на новый tag и может быть откатан на предыдущую revision.',
            verify: 'helm history показывает revisions, а kubectl describe deploy показывает image tag текущей revision.'
          }
        ],
        check: 'Helm-практика готова, если chart рендерится через helm template, проходит helm lint, values-dev и values-prod отличаются только параметрами окружения, release ставится в два namespace, upgrade меняет image tag, а rollback возвращает предыдущую revision.'
      }
    ]),

    code(
      'k8s/base/configmap.yml',
      `apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
data:
  APP_ENV: dev
  LOG_LEVEL: info`
    ),

    code(
      'k8s/base/deployment.yml',
      `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
  strategy:
    type: RollingUpdate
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
          image: nginx:1.26-alpine
          ports:
            - containerPort: 80
          envFrom:
            - configMapRef:
                name: api-config
          readinessProbe:
            httpGet:
              path: /
              port: 80
            initialDelaySeconds: 3
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /
              port: 80
            initialDelaySeconds: 10
            periodSeconds: 10
          resources:
            requests:
              cpu: 50m
              memory: 64Mi
            limits:
              cpu: 250m
              memory: 128Mi`
    ),

    code(
      'k8s/base/service.yml',
      `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  type: ClusterIP
  selector:
    app: api
  ports:
    - name: http
      port: 80
      targetPort: 80`
    ),

    code(
      'charts/api/values.yaml',
      `replicas: 2

image:
  repository: nginx
  tag: 1.27-alpine

service:
  port: 80

ingress:
  enabled: true
  host: api.example.com

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 500m
    memory: 256Mi`
    ),

    code(
      'charts/api/templates/deployment.yaml',
      `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
    spec:
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports:
            - containerPort: {{ .Values.service.port }}
          resources:
            {{- toYaml .Values.resources | nindent 12 }}`
    ),

    code(
      'charts/api/values-dev.yaml',
      `replicas: 1

image:
  tag: dev

ingress:
  host: api-dev.local

resources:
  requests:
    cpu: 50m
    memory: 64Mi
  limits:
    cpu: 250m
    memory: 128Mi`
    ),

    code(
      'charts/api/values-prod.yaml',
      `replicas: 3

image:
  tag: 1.0.0

ingress:
  host: api.example.com

resources:
  requests:
    cpu: 250m
    memory: 256Mi
  limits:
    cpu: "1"
    memory: 512Mi`
    ),

    table('Команды практики Kubernetes', [
      {
        command: 'kubectl get nodes',
        meaning: 'Проверяет, что локальный кластер доступен и nodes готовы.',
        example: 'После запуска minikube, kind или k3d.',
        note: 'Cluster nodes',
        result: 'NAME                STATUS   ROLES           AGE   VERSION\ndevops-lab-control   Ready    control-plane   2m    v1.30.0'
      },
      {
        command: 'kubectl apply -f k8s/base',
        meaning: 'Применяет ConfigMap, Deployment и Service из папки base.',
        example: 'Ручной деплой приложения без Helm.',
        note: 'Apply manifests',
        result: 'configmap/api-config created\ndeployment.apps/api created\nservice/api created'
      },
      {
        command: 'kubectl rollout status deployment/api',
        meaning: 'Показывает состояние RollingUpdate.',
        example: 'После apply, set image или rollback.',
        note: 'Rollout',
        result: 'deployment "api" successfully rolled out'
      },
      {
        command: 'kubectl scale deployment/api --replicas=5',
        meaning: 'Меняет количество replicas Deployment.',
        example: 'Практика масштабирования до 5 Pod-ов.',
        note: 'Scale up',
        result: 'deployment.apps/api scaled'
      },
      {
        command: 'kubectl get endpoints api',
        meaning: 'Показывает, есть ли Pod-ы за Service.',
        example: 'Проверка Service selector и readiness.',
        note: 'Service endpoints',
        result: 'NAME   ENDPOINTS                         AGE\napi    10.244.1.5:80,10.244.1.6:80     3m'
      },
      {
        command: 'helm upgrade --install api charts/api -n app-dev -f charts/api/values-dev.yaml',
        meaning: 'Устанавливает или обновляет Helm release в dev namespace.',
        example: 'Деплой chart-а в dev.',
        note: 'Helm dev deploy',
        result: 'Release "api" has been upgraded. Happy Helming!'
      }
    ])
  ]
}
