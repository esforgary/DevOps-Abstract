import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-clouds',
  title: 'Облака',
  summary: 'IaaS, PaaS, SaaS, VM, SSH, VPC, security groups, S3, managed services, IAM и стоимость.',
  blocks: [
    paragraph(
      'Зачем DevOps-у облака',
      'Большинство новых проектов стартуют в облаке или постепенно туда мигрируют. DevOps должен понимать, как из облачных building blocks собирается инфраструктура: compute, сеть, балансировка, object storage, managed databases, Kubernetes, IAM, мониторинг, backup, безопасность, стоимость и автоматизация через Terraform.'
    ),

    callout(
      'Контекст провайдеров',
      'В международных материалах чаще встречаются AWS, GCP и Azure. В российских проектах часто используются Yandex Cloud, VK Cloud, Selectel, SberCloud, MTS Cloud и private cloud. Названия сервисов разные, но базовые идеи почти одинаковые: VM, сеть, IAM, object storage, load balancer, managed database и managed Kubernetes.',
      'info'
    ),

    list('Оглавление облаков', [
      {
        title: 'IaaS, PaaS, SaaS',
        text: 'IaaS дает низкоуровневые ресурсы: VM, disks, network, load balancers. PaaS дает готовую платформу: managed database, managed Kubernetes, serverless, queues. SaaS дает готовое приложение как сервис: GitLab SaaS, monitoring SaaS, почта, CRM. DevOps чаще всего работает на границе IaaS и PaaS.'
      },
      {
        title: 'Провайдеры',
        text: 'Главное не выучить названия всех сервисов конкретного облака, а понимать паттерны. EC2, Compute Engine и Compute Cloud решают похожую задачу VM. S3, Cloud Storage и Object Storage решают хранение объектов. EKS, GKE и Managed Kubernetes решают запуск Kubernetes без ручного control plane.'
      },
      {
        title: 'Regions и Availability Zones',
        text: 'Region - географический регион размещения ресурсов. Availability Zone - отдельная зона внутри региона с независимой инфраструктурой. Для отказоустойчивости сервисы размещают минимум в двух зонах, а данные и backup-и проектируют с учетом регионов и задержек.'
      },
      {
        title: 'VM и SSH',
        text: 'VM - базовый compute-ресурс. Для DevOps важно понимать image, instance type, vCPU/RAM, boot disk, data disk, cloud-init, metadata service, SSH keys, public/private IP, security group, lifecycle и заменяемость VM. SSH доступ лучше делать через bastion, VPN или SSM-подобные механизмы, а не открывать всем.'
      },
      {
        title: 'VPC, subnets и routing',
        text: 'VPC или cloud network - изолированная сеть проекта. Subnet задает IP-диапазон в зоне. Route table определяет, куда идет трафик: внутри VPC, в интернет, через NAT, VPN, peering или private endpoint. Ошибка routing часто выглядит как timeout.'
      },
      {
        title: 'Security groups и firewall rules',
        text: 'Security group или firewall rule описывает, какой входящий и исходящий трафик разрешен. Базовый принцип: наружу открыты только 80/443, SSH только через доверенный источник, базы и Redis только из private subnet приложения, внутренние сервисы не доступны из интернета.'
      },
      {
        title: 'Load balancer',
        text: 'Load balancer принимает трафик и распределяет его между backend-ами. L4 работает на TCP/UDP, L7 понимает HTTP/HTTPS, host, path, headers и TLS termination. Health checks нужны, чтобы исключать сломанные backend-ы из маршрутизации.'
      },
      {
        title: 'Object Storage / S3',
        text: 'Object storage хранит файлы как objects в bucket. Типовые задачи: backup-и, artifacts, static assets, логи, exports, media. Важны bucket policy, IAM, versioning, lifecycle, encryption, public access block, retention, replication и стоимость хранения/запросов/egress.'
      },
      {
        title: 'Managed services',
        text: 'Managed service снимает часть операционной работы с команды: провайдер управляет control plane, backup-ами, обновлениями или отказоустойчивостью. Примеры: managed PostgreSQL, managed Redis, managed Kubernetes, managed load balancer, managed monitoring. Ответственность DevOps не исчезает: сеть, доступы, параметры, стоимость, миграции и наблюдаемость остаются.'
      },
      {
        title: 'IAM',
        text: 'IAM управляет правами людей, сервисов и автоматизации. Основные идеи: users, groups, roles, service accounts, policies, trust relationships, access keys, temporary credentials и audit. Важнейший принцип - least privilege.'
      },
      {
        title: 'Cloud monitoring и logs',
        text: 'Облака обычно дают managed monitoring, logs и audit. Их стоит подключать сразу: метрики VM, load balancer, database, Kubernetes, object storage, billing alerts и audit logs. Даже если используется Prometheus/Grafana, cloud-native метрики помогают видеть слой провайдера.'
      },
      {
        title: 'Backup и disaster recovery',
        text: 'Backup в облаке включает snapshots, database backups, object versioning, cross-region replication и restore tests. Disaster recovery требует понимать RPO, RTO, multi-AZ, multi-region, failover, DNS switching и восстановление инфраструктуры из кода.'
      },
      {
        title: 'Cost management',
        text: 'Облако легко масштабируется и так же легко создает лишний счет. Нужно контролировать idle VM, unattached disks, snapshots, load balancers, NAT traffic, egress, overprovisioned managed databases, object storage lifecycle, autoscaling limits, logs retention и забытые test environments.'
      },
      {
        title: 'Infrastructure as Code',
        text: 'Cloud-инфраструктуру лучше описывать через Terraform или аналогичный IaC. Ручные изменения в cloud console плохо повторяются, не проходят review и создают drift. Базовый процесс: code -> plan -> review -> apply -> monitoring.'
      }
    ]),

    dataTable(
      'IaaS, PaaS, SaaS',
      [
        { key: 'model', label: 'Модель' },
        { key: 'meaning', label: 'Что дает' },
        { key: 'devops', label: 'Что делает DevOps' }
      ],
      [
        {
          model: 'IaaS',
          meaning: 'VM, диски, сети, firewall, load balancer, object storage.',
          devops: 'Собирает инфраструктуру, настраивает ОС, сеть, доступы, мониторинг и backup.'
        },
        {
          model: 'PaaS',
          meaning: 'Managed DB, managed Kubernetes, serverless, managed queues, managed cache.',
          devops: 'Настраивает параметры сервиса, сеть, IAM, backup, alerts, limits и интеграцию с приложением.'
        },
        {
          model: 'SaaS',
          meaning: 'Готовое приложение как сервис: GitLab SaaS, Jira, monitoring SaaS, почта.',
          devops: 'Настраивает доступы, интеграции, audit, SSO, webhooks и процесс использования.'
        },
        {
          model: 'Private cloud',
          meaning: 'Облачная модель внутри собственной инфраструктуры компании.',
          devops: 'Работает с теми же паттернами, но больше ответственности за платформу и железо.'
        }
      ]
    ),

    dataTable(
      'Аналоги сервисов у провайдеров',
      [
        { key: 'task', label: 'Задача' },
        { key: 'aws', label: 'AWS' },
        { key: 'gcp', label: 'GCP' },
        { key: 'common', label: 'Общее понятие' }
      ],
      [
        {
          task: 'Виртуальные машины',
          aws: 'EC2',
          gcp: 'Compute Engine',
          common: 'Compute / VM / Instance'
        },
        {
          task: 'Объектное хранилище',
          aws: 'S3',
          gcp: 'Cloud Storage',
          common: 'Object Storage / Bucket'
        },
        {
          task: 'Managed Kubernetes',
          aws: 'EKS',
          gcp: 'GKE',
          common: 'Managed Kubernetes'
        },
        {
          task: 'Managed PostgreSQL',
          aws: 'RDS / Aurora',
          gcp: 'Cloud SQL',
          common: 'Managed Database'
        },
        {
          task: 'IAM',
          aws: 'IAM',
          gcp: 'IAM',
          common: 'Users / Roles / Policies / Service Accounts'
        },
        {
          task: 'Load Balancer',
          aws: 'ELB / ALB / NLB',
          gcp: 'Cloud Load Balancing',
          common: 'L4/L7 Load Balancer'
        },
        {
          task: 'Monitoring',
          aws: 'CloudWatch',
          gcp: 'Cloud Monitoring',
          common: 'Metrics / Logs / Alerts / Audit'
        }
      ]
    ),

    dataTable(
      'Основные cloud-ресурсы',
      [
        { key: 'resource', label: 'Ресурс' },
        { key: 'purpose', label: 'Зачем нужен' },
        { key: 'ops', label: 'Что важно DevOps' }
      ],
      [
        {
          resource: 'VM / Instance',
          purpose: 'Запуск приложений, agents, bastion, self-hosted сервисов.',
          ops: 'Image, size, disks, private IP, SSH, cloud-init, logs, metrics, replace strategy.'
        },
        {
          resource: 'Disk / Volume',
          purpose: 'Постоянное блочное хранилище для VM и баз.',
          ops: 'Size, IOPS, throughput, snapshots, encryption, attachment, filesystem.'
        },
        {
          resource: 'Snapshot',
          purpose: 'Точка восстановления диска или базы.',
          ops: 'Schedule, retention, restore test, cross-region copy, cost.'
        },
        {
          resource: 'VPC / Network',
          purpose: 'Изолированная сеть проекта.',
          ops: 'CIDR, subnets, routes, NAT, firewall, peering, VPN, DNS.'
        },
        {
          resource: 'Security Group',
          purpose: 'Фильтрация трафика до ресурса.',
          ops: 'Inbound/outbound rules, exact sources, no wide SSH, DB private only.'
        },
        {
          resource: 'Load Balancer',
          purpose: 'Входная точка и распределение трафика.',
          ops: 'Listeners, target groups, health checks, TLS, logs, backend status.'
        },
        {
          resource: 'Object Storage',
          purpose: 'Backup, artifacts, logs, static assets, media.',
          ops: 'Bucket policy, encryption, lifecycle, versioning, public access, egress.'
        },
        {
          resource: 'IAM Role / Service Account',
          purpose: 'Права для workload-ов, CI/CD и людей.',
          ops: 'Least privilege, temporary credentials, audit, key rotation.'
        },
        {
          resource: 'Managed Database',
          purpose: 'PostgreSQL/MySQL/Redis без ручной эксплуатации сервера базы.',
          ops: 'Backups, maintenance window, replicas, parameters, network, monitoring, cost.'
        },
        {
          resource: 'Managed Kubernetes',
          purpose: 'Kubernetes-кластер с управляемым control plane.',
          ops: 'Node groups, version upgrade, CNI, ingress, storage, RBAC, autoscaling.'
        }
      ]
    ),

    list('Compute: VM, images и SSH', [
      {
        title: 'Image',
        text: 'Image - шаблон диска, из которого создается VM. Это может быть Ubuntu, Debian, AlmaLinux, hardened image или custom image с предустановленными агентами. Важно понимать, кто обновляет image и как быстро закрываются CVE.'
      },
      {
        title: 'Instance type',
        text: 'Instance type определяет CPU, RAM, network и иногда storage performance. Ошибка sizing приводит к переплате или нехватке ресурсов. Для production лучше смотреть метрики, а не выбирать размер на глаз.'
      },
      {
        title: 'Boot disk и data disk',
        text: 'Boot disk содержит ОС, data disk хранит данные приложения или базы. Для stateful-сервисов данные лучше держать отдельно от boot disk, чтобы можно было заменить VM без потери данных.'
      },
      {
        title: 'Cloud-init / user-data',
        text: 'Cloud-init выполняет первичную настройку VM: пользователи, SSH keys, пакеты, systemd units, agents, конфиги. Это не замена Ansible/Terraform, но удобный способ bootstrap-а.'
      },
      {
        title: 'Metadata service',
        text: 'Metadata service дает VM информацию о себе и иногда временные credentials. Он полезен, но требует защиты от SSRF: приложение не должно позволять внешнему пользователю читать metadata endpoint.'
      },
      {
        title: 'Bastion host',
        text: 'Bastion - промежуточный сервер для SSH-доступа в private network. Вместо открытия SSH на каждую VM в интернет доступ идет через одну контролируемую точку с audit, MFA/VPN и ограниченными правилами.'
      },
      {
        title: 'Immutable infrastructure',
        text: 'Идея: VM не чинится руками бесконечно, а пересоздается из image/IaC при изменениях. Это снижает drift и делает окружения повторяемыми. На практике часто комбинируется с Ansible, Packer и Terraform.'
      }
    ]),

    list('Cloud networking', [
      {
        title: 'CIDR и IP-план',
        text: 'Перед созданием VPC нужно выбрать CIDR так, чтобы он не конфликтовал с офисной сетью, VPN, peering и другими окружениями. Пересечение CIDR ломает маршрутизацию и усложняет миграции.'
      },
      {
        title: 'Public и private subnet',
        text: 'Public subnet имеет маршрут в internet gateway и может принимать внешний трафик. Private subnet не принимает прямой вход из интернета, а наружу выходит через NAT. Базы, Redis и backend-сервисы обычно живут в private subnet.'
      },
      {
        title: 'Route table',
        text: 'Route table говорит, куда отправлять пакеты. Например 0.0.0.0/0 через internet gateway для public subnet или через NAT gateway для private subnet. Если route отсутствует или указан неверно, сервисы получают timeout.'
      },
      {
        title: 'NAT gateway',
        text: 'NAT gateway позволяет private instances выходить в интернет за обновлениями, image pulls или API calls, не открывая их для входящих подключений из интернета. NAT часто создает заметную стоимость, особенно на egress traffic.'
      },
      {
        title: 'VPN и peering',
        text: 'VPN соединяет cloud network с офисом или другой инфраструктурой через зашифрованный туннель. Peering соединяет две cloud networks напрямую. Важны маршруты, CIDR без overlap, firewall rules и DNS.'
      },
      {
        title: 'Private endpoint',
        text: 'Private endpoint дает доступ к managed service по private network, без публичного интернета. Это полезно для object storage, managed database, registry и internal APIs.'
      },
      {
        title: 'DNS',
        text: 'DNS связывает домены с load balancer, ingress, CDN или VM. Для DevOps важны A/CNAME/TXT records, TTL, split-horizon DNS, internal zones, validation certificates и аккуратное переключение traffic.'
      },
      {
        title: 'CDN',
        text: 'CDN кэширует static assets и иногда динамический контент ближе к пользователям. Нужно понимать cache-control headers, invalidation, origin, TLS, custom domain и риск отдачи устаревшего контента.'
      }
    ]),

    list('Storage и backup', [
      {
        title: 'Block storage',
        text: 'Block storage подключается к VM как диск. Подходит для filesystem, database data directory и stateful-сервисов. Важны IOPS, throughput, snapshots, encryption, resize и поведение при detach/attach.'
      },
      {
        title: 'Object storage',
        text: 'Object storage хранит objects в bucket. Это не filesystem, а key-value объектное хранилище. Подходит для backup-ов, artifacts, static files, logs archive и обмена файлами между сервисами.'
      },
      {
        title: 'File storage',
        text: 'File storage дает shared filesystem вроде NFS. Нужен, когда нескольким VM/Pod-ам нужен общий файловый доступ. Важно помнить latency, locking, throughput и отказоустойчивость.'
      },
      {
        title: 'Snapshots',
        text: 'Snapshot сохраняет состояние диска или volume. Snapshot полезен перед опасными изменениями и для backup, но restore test обязателен. Snapshot базы без учета консистентности может быть неполным.'
      },
      {
        title: 'Lifecycle policy',
        text: 'Lifecycle policy автоматически перемещает или удаляет объекты по возрасту. Например свежие backup-и хранятся в hot storage, старые уходят в archive, очень старые удаляются. Это снижает стоимость и риск переполнения.'
      },
      {
        title: 'Cross-region copy',
        text: 'Копия backup-а в другом регионе защищает от аварии региона или ошибки доступа. Минусы: стоимость хранения, egress, задержка и более сложный restore-процесс.'
      }
    ]),

    list('Managed services', [
      {
        title: 'Managed PostgreSQL / MySQL',
        text: 'Провайдер управляет сервером базы, backup-ами, minor updates, replication и monitoring. Команда все равно отвечает за schema migrations, users, network access, query load, cost, parameters и restore testing.'
      },
      {
        title: 'Managed Redis',
        text: 'Managed Redis полезен для cache, sessions и rate limits. Важно настроить maxmemory policy, persistence по необходимости, replicas, private access, TLS/auth и monitoring evictions/latency.'
      },
      {
        title: 'Managed Kubernetes',
        text: 'Managed Kubernetes снимает ручной control plane, но не снимает ответственность за workloads. Важны node groups, autoscaling, ingress, storage classes, RBAC, network policies, upgrades, monitoring и costs.'
      },
      {
        title: 'Managed queues',
        text: 'Cloud queues/pubsub снимают эксплуатацию брокера. Важно понимать ack, retry, DLQ, visibility timeout, ordering, consumer lag и лимиты сервиса.'
      },
      {
        title: 'Serverless',
        text: 'Serverless запускает функцию или контейнер без управления VM. Удобно для событийных задач, cron, webhooks и легкой обработки. Нужно учитывать cold start, timeout, retries, IAM, observability и vendor lock-in.'
      },
      {
        title: 'Managed registry',
        text: 'Container registry хранит Docker images. Важны private access, image retention, vulnerability scanning, immutable tags, cleanup policy и доступы CI/CD.'
      }
    ]),

    list('IAM и безопасность', [
      {
        title: 'Identity',
        text: 'Identity - пользователь, service account, role или workload identity. Люди и приложения должны иметь разные identities. Для automation лучше service account с минимальными правами, а не личный ключ человека.'
      },
      {
        title: 'Policy',
        text: 'Policy описывает разрешенные действия над ресурсами. Хорошая policy конкретна: какой сервис, какие действия, какие ресурсы, какие условия. Широкие права вроде admin или * подходят только для короткой лаборатории, не для production.'
      },
      {
        title: 'Temporary credentials',
        text: 'Временные credentials безопаснее долгоживущих access keys. В Kubernetes и CI/CD лучше использовать workload identity, OIDC federation или role assumption, если провайдер это поддерживает.'
      },
      {
        title: 'Access keys',
        text: 'Access keys требуют rotation, хранения в secret manager и audit. Утекший ключ считается скомпрометированным и должен быть отозван. Ключи не должны попадать в Git, logs, Docker images и Terraform state.'
      },
      {
        title: 'Audit logs',
        text: 'Cloud audit logs показывают, кто создал VM, изменил security group, выдал права, удалил bucket или поменял database. Для расследования инцидента audit logs не менее важны, чем application logs.'
      },
      {
        title: 'Encryption',
        text: 'Шифрование бывает at rest и in transit. At rest защищает данные на диске или в object storage, in transit защищает передачу через TLS/VPN. Также важны KMS keys, rotation и доступ к ключам.'
      }
    ]),

    dataTable(
      'Security и cost checklist',
      [
        { key: 'area', label: 'Область' },
        { key: 'bad', label: 'Плохой признак' },
        { key: 'good', label: 'Нормальный подход' }
      ],
      [
        {
          area: 'SSH',
          bad: '22 открыт на 0.0.0.0/0.',
          good: 'Bastion/VPN, trusted IP, ключи, audit, запрет root-login.'
        },
        {
          area: 'База',
          bad: 'PostgreSQL доступен из интернета.',
          good: 'Private subnet, SG только от приложения, TLS/auth, backup.'
        },
        {
          area: 'Object storage',
          bad: 'Bucket публичный без причины.',
          good: 'Public access block, IAM policy, encryption, lifecycle, versioning.'
        },
        {
          area: 'IAM',
          bad: 'CI/CD использует admin key.',
          good: 'Service account, least privilege, temporary credentials, audit.'
        },
        {
          area: 'Стоимость',
          bad: 'Нет tags, budgets и владельцев ресурсов.',
          good: 'Tags owner/env/service, budgets, alerts, cleanup, rightsizing.'
        },
        {
          area: 'Backup',
          bad: 'Backup есть, restore никогда не выполнялся.',
          good: 'Schedule, retention, encryption, offsite copy, restore test.'
        }
      ]
    ),

    table('Команды и проверки в облаке', [
      {
        command: 'ssh ops@10.0.10.15',
        meaning: 'Подключается к VM по private IP.',
        example: 'Проверка доступа через bastion или VPN.',
        note: 'SSH к VM',
        result: 'Welcome to Ubuntu 24.04 LTS\nops@web-01:~$'
      },
      {
        command: 'curl -I https://app.example.com/health',
        meaning: 'Проверяет внешний endpoint приложения.',
        example: 'Проверка load balancer, DNS, TLS и приложения.',
        note: 'Healthcheck',
        result: 'HTTP/2 200\nserver: nginx\ncontent-type: application/json'
      },
      {
        command: 'dig app.example.com +short',
        meaning: 'Показывает, куда указывает DNS-запись.',
        example: 'Диагностика доступа к приложению после изменения LB.',
        note: 'DNS',
        result: '203.0.113.42'
      },
      {
        command: 'nc -vz db.internal 5432',
        meaning: 'Проверяет TCP-доступ до managed PostgreSQL.',
        example: 'Диагностика security group, route table или DNS.',
        note: 'DB network',
        result: 'Connection to db.internal 5432 port [tcp/postgresql] succeeded!'
      },
      {
        command: 'aws s3 ls s3://company-backups/postgres/',
        meaning: 'Показывает backup-и в object storage.',
        example: 'Проверка, что backup попадает вне сервера базы.',
        note: 'Object storage',
        result: '2026-07-26 03:10:12  182334918 app_db.dump'
      },
      {
        command: 'aws sts get-caller-identity',
        meaning: 'Показывает текущую AWS identity.',
        example: 'Проверка, под какой ролью работает CLI или pipeline.',
        note: 'IAM identity',
        result: '{\n  "Arn": "arn:aws:sts::123456789012:assumed-role/deploy-role/ci"\n}'
      },
      {
        command: 'gcloud auth list',
        meaning: 'Показывает активные GCP accounts.',
        example: 'Проверка, какой аккаунт используется локально или в CI.',
        note: 'GCP identity',
        result: 'Credentialed Accounts\nACTIVE  ACCOUNT\n*       ci-deploy@example.iam.gserviceaccount.com'
      },
      {
        command: 'terraform plan',
        meaning: 'Показывает будущие изменения cloud-инфраструктуры.',
        example: 'Перед применением изменений в облаке.',
        note: 'IaC plan',
        result: 'Plan: 3 to add, 1 to change, 0 to destroy.'
      }
    ]),

    code(
      'Пример cloud-init для VM',
      `#cloud-config
package_update: true
packages:
  - nginx
  - prometheus-node-exporter
users:
  - name: ops
    groups: sudo
    shell: /bin/bash
    ssh_authorized_keys:
      - ssh-ed25519 AAAA... devops-key
runcmd:
  - systemctl enable --now nginx
  - systemctl enable --now prometheus-node-exporter`
    ),

    code(
      'Пример Terraform: сеть + VM',
      `resource "cloud_network" "main" {
  name = "prod-network"
}

resource "cloud_subnet" "private" {
  name           = "prod-private-a"
  network_id     = cloud_network.main.id
  cidr_block     = "10.10.10.0/24"
  zone           = "ru-central1-a"
}

resource "cloud_security_group" "web" {
  name       = "web-sg"
  network_id = cloud_network.main.id

  ingress {
    protocol    = "tcp"
    port        = 443
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    protocol    = "tcp"
    port        = 22
    cidr_blocks = ["203.0.113.10/32"]
  }
}

resource "cloud_instance" "web" {
  name              = "web-01"
  subnet_id         = cloud_subnet.private.id
  security_group_ids = [cloud_security_group.web.id]
}`
    ),

    practiceGuide('Практика по облакам', [
      {
        title: 'Развернуть VM и подключиться по SSH',
        goal: 'Базовая VM с ключами, private network, firewall и node monitoring.',
        steps: [
          {
            title: 'План ресурса',
            text: 'Выбрать region, zone, image, instance type, boot disk, private subnet и tags owner/env/service. Для production SSH через bastion/VPN предпочтительнее публичного SSH.'
          },
          {
            title: 'SSH-ключ и user',
            text: 'Добавить публичный SSH-ключ в metadata, cloud-init или провайдерский механизм. Root-login отключается, рабочий пользователь получает sudo только при необходимости.'
          },
          {
            title: 'Security group',
            text: 'Открыть только нужные порты и источники: 443 для пользователей, 22 только с доверенного адреса или bastion, внутренние порты только из private subnet.'
          },
          {
            title: 'Bootstrap',
            text: 'Через cloud-init установить базовые пакеты, node exporter, log agent и systemd service приложения.',
            commands: ['ssh ops@10.0.10.15', 'systemctl status prometheus-node-exporter']
          },
          {
            title: 'Проверка',
            text: 'Проверить SSH, открытые порты, cloud-init logs, метрики node exporter и отсутствие лишнего public доступа.',
            commands: ['sudo ss -tulpn', 'curl http://10.0.10.15:9100/metrics | head']
          }
        ],
        check: 'Итоговая проверка: VM доступна только нужным источникам, метрики и логи собираются, повторное создание возможно через IaC.'
      },
      {
        title: 'Спроектировать VPC для приложения',
        goal: 'Public вход отделен от private backend-ов и базы.',
        steps: [
          {
            title: 'CIDR-план',
            text: 'Выбрать CIDR без пересечения с офисной сетью, VPN, peering и другими окружениями. Разделить ranges под public, private и database subnets.'
          },
          {
            title: 'Public subnet',
            text: 'В public subnet размещаются load balancer, NAT gateway или bastion. Приложение и база не обязаны иметь public IP.'
          },
          {
            title: 'Private subnet',
            text: 'В private subnet размещаются backend VM, Kubernetes nodes и внутренние сервисы. Исходящий интернет идет через NAT, входящий - только через load balancer или private routes.'
          },
          {
            title: 'Database subnet',
            text: 'Managed database или database VM размещается в отдельной private-зоне с доступом только от application security group.'
          },
          {
            title: 'Проверка маршрутов',
            text: 'Проверить, что внешний пользователь видит только LB, приложение видит базу, база не принимает трафик из интернета.',
            commands: ['dig app.example.com +short', 'nc -vz db.internal 5432']
          }
        ],
        check: 'Итоговая проверка: трафик идет по маршруту Internet -> LB -> app private subnet -> DB private subnet.'
      },
      {
        title: 'Открыть приложение через load balancer',
        goal: 'Путь DNS -> LB -> backend без ручных догадок.',
        steps: [
          {
            title: 'Backend group',
            text: 'Добавить backend-ы приложения в target/backend group. Healthcheck должен проверять настоящий endpoint приложения, а не просто открытый порт.'
          },
          {
            title: 'Listener и TLS',
            text: 'Настроить listener 443, сертификат, redirect 80 -> 443 и правила маршрутизации. TLS termination обычно выполняется на LB или ingress.'
          },
          {
            title: 'DNS',
            text: 'Направить домен на адрес load balancer через A/CNAME-запись согласно правилам провайдера.',
            commands: ['dig app.example.com +short']
          },
          {
            title: 'Логи и метрики',
            text: 'Включить access logs load balancer, метрики request count, 4xx/5xx, latency и backend health.'
          },
          {
            title: 'Проверка маршрута',
            text: 'Проверить внешний запрос, health backend-ов и логи приложения.',
            commands: ['curl -I https://app.example.com/health']
          }
        ],
        check: 'Итоговая проверка: DNS ведет на LB, health checks зеленые, внешний HTTPS возвращает 200.'
      },
      {
        title: 'Настроить object storage для backup-ов',
        goal: 'Backup-и лежат вне сервера, защищены и имеют lifecycle.',
        steps: [
          {
            title: 'Bucket',
            text: 'Создать bucket с понятным именем, tags, отключенным public access и включенным encryption.'
          },
          {
            title: 'IAM',
            text: 'Выдать backup job только права на запись в конкретный prefix, а restore job - права на чтение. Admin-доступ не нужен.'
          },
          {
            title: 'Versioning и lifecycle',
            text: 'Включить versioning, если это нужно для защиты от перезаписи, и настроить lifecycle: свежие backup-и в hot storage, старые в archive, лишние удаляются.'
          },
          {
            title: 'Upload',
            text: 'Скрипт backup-а загружает файл в bucket и пишет checksum/metadata.',
            commands: ['aws s3 cp app_db.dump s3://company-backups/postgres/app_db.dump', 'aws s3 ls s3://company-backups/postgres/']
          },
          {
            title: 'Restore test',
            text: 'Периодически скачивать backup в отдельную среду и выполнять восстановление. Без restore test backup не считается подтвержденным.'
          }
        ],
        check: 'Итоговая проверка: backup доступен в bucket, не публичен, шифруется, удаляется по lifecycle и успешно восстанавливается.'
      },
      {
        title: 'Подключить managed PostgreSQL',
        goal: 'Приложение использует управляемую базу через private network.',
        steps: [
          {
            title: 'Создание инстанса',
            text: 'Выбрать PostgreSQL version, размер CPU/RAM, storage, zone/replica layout, backup window, maintenance window и private network.'
          },
          {
            title: 'Доступ',
            text: 'Создать application user с минимальными правами, открыть доступ только от application security group или subnet.'
          },
          {
            title: 'Параметры',
            text: 'Проверить max_connections, logging slow queries, timezone, extensions, backup retention и monitoring.'
          },
          {
            title: 'Secret',
            text: 'DSN и пароль положить в secret manager, CI variables, Vault или Kubernetes Secret. Значение не должно попадать в Git.'
          },
          {
            title: 'Проверка приложения',
            text: 'С сервера приложения выполнить SQL smoke test и затем healthcheck приложения.',
            commands: ['psql -h db.internal -U app_user -d app_db -c "SELECT 1;"', 'curl -I https://app.example.com/health']
          }
        ],
        check: 'Итоговая проверка: приложение подключается к базе по private адресу, backup включен, alerts настроены.'
      },
      {
        title: 'Поднять managed Kubernetes',
        goal: 'Кластер с node groups, ingress, storage и базовым monitoring.',
        steps: [
          {
            title: 'Control plane',
            text: 'Выбрать region/zone layout, version Kubernetes, network, service CIDR и доступ к API server.'
          },
          {
            title: 'Node groups',
            text: 'Создать node groups по ролям: system, app, optional spot/preemptible. Настроить autoscaling, labels и taints при необходимости.'
          },
          {
            title: 'Addons',
            text: 'Проверить CNI, CoreDNS, kube-proxy, storage class, metrics-server, ingress controller и cert-manager.'
          },
          {
            title: 'RBAC и доступы',
            text: 'Выдать людям и CI/CD минимальные роли. Admin kubeconfig не должен использоваться в обычном pipeline.'
          },
          {
            title: 'Smoke test',
            text: 'Задеплоить тестовый Deployment + Service + Ingress и проверить внешний доступ.',
            commands: ['kubectl get nodes', 'kubectl get pods -A', 'kubectl get storageclass']
          }
        ],
        check: 'Итоговая проверка: cluster Ready, DNS работает, ingress отвечает, storage class создает PVC, monitoring видит nodes и pods.'
      },
      {
        title: 'Провести cost audit',
        goal: 'Найти лишние ресурсы и причины роста счета.',
        steps: [
          {
            title: 'Tags',
            text: 'Проверить, что у ресурсов есть tags/labels owner, service, environment, cost-center. Без tags сложно понять владельца расходов.'
          },
          {
            title: 'Idle resources',
            text: 'Найти остановленные или простаивающие VM, unattached disks, старые snapshots, пустые load balancers, неиспользуемые public IP и тестовые базы.'
          },
          {
            title: 'Traffic и logs',
            text: 'Проверить egress traffic, NAT gateway traffic, CDN misses, logs retention и object storage lifecycle.'
          },
          {
            title: 'Rightsizing',
            text: 'Сравнить instance/database size с реальными метриками CPU/RAM/IO. Overprovisioning часто дороже редких пиков.'
          },
          {
            title: 'Budgets',
            text: 'Настроить budgets и billing alerts по project/environment/team.'
          }
        ],
        check: 'Итоговая проверка: у каждого крупного расхода есть владелец, причина и план оптимизации.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Что такое IaaS, PaaS и SaaS?',
        text: 'IaaS дает инфраструктурные ресурсы: VM, сети, диски. PaaS дает управляемую платформу: базы, Kubernetes, serverless, очереди. SaaS дает готовое приложение как сервис. Чем выше уровень, тем меньше ручной эксплуатации, но тем больше зависимость от провайдера и его ограничений.'
      },
      {
        title: 'Что такое region и availability zone?',
        text: 'Region - географическая область, zone - отдельная зона доступности внутри региона. Размещение в нескольких zones повышает отказоустойчивость. Multi-region нужен для более сильного DR, но сложнее и дороже.'
      },
      {
        title: 'Чем public subnet отличается от private subnet?',
        text: 'Public subnet имеет маршрут в internet gateway и может принимать внешний трафик. Private subnet не принимает прямой вход из интернета и обычно выходит наружу через NAT. Базы и внутренние сервисы лучше держать в private subnet.'
      },
      {
        title: 'Что такое security group?',
        text: 'Security group - облачный firewall для ресурса или группы ресурсов. Он определяет разрешенный inbound и outbound traffic. На собеседовании важно сказать про минимальные правила: SSH не на весь интернет, база только от приложения, наружу только нужные endpoints.'
      },
      {
        title: 'Чем security group отличается от firewall внутри ОС?',
        text: 'Security group работает на уровне облачной сети до VM, а host firewall работает внутри ОС. Лучше использовать оба слоя: cloud firewall ограничивает доступ к ресурсу, host firewall защищает сам сервер.'
      },
      {
        title: 'Зачем нужен NAT gateway?',
        text: 'NAT gateway позволяет private resources выходить в интернет без входящего доступа из интернета. Например VM в private subnet скачивает обновления или Docker images. NAT может быть заметной статьей расходов из-за traffic processing.'
      },
      {
        title: 'Что такое object storage и чем он отличается от диска?',
        text: 'Object storage хранит объекты по ключам в bucket и доступен через API. Это не блочный диск и не обычная файловая система. Он подходит для backup-ов, artifacts, static files и logs archive, но не для database data directory.'
      },
      {
        title: 'Что такое S3?',
        text: 'S3 - популярная модель object storage, изначально AWS Simple Storage Service. Многие провайдеры дают S3-compatible API. Важно понимать bucket, object key, versioning, lifecycle, encryption, IAM policy, public access и egress cost.'
      },
      {
        title: 'Почему managed database не отменяет ответственность DevOps?',
        text: 'Провайдер обслуживает часть платформы, но не знает требования приложения. Нужны network access, users, secrets, migrations, monitoring, backup policy, restore tests, parameters, capacity и cost control.'
      },
      {
        title: 'Что такое IAM least privilege?',
        text: 'Identity получает только нужные действия над нужными ресурсами. CI/CD для деплоя не должен иметь admin-права на весь аккаунт. Least privilege снижает ущерб при ошибке, утечке token-а или неправильном pipeline.'
      },
      {
        title: 'Что такое service account?',
        text: 'Service account - identity для приложения, VM, Kubernetes workload или CI/CD job. Он нужен, чтобы не использовать личные credentials человека. Права service account должны быть минимальными и проверяемыми через audit.'
      },
      {
        title: 'Что такое cloud-init?',
        text: 'Cloud-init выполняет первичную настройку VM при создании: пользователи, SSH keys, packages, files, commands и services. Он полезен для bootstrap, но сложную конфигурацию обычно лучше держать в Ansible, image build или Terraform-процессе.'
      },
      {
        title: 'Что такое metadata service и почему он опасен?',
        text: 'Metadata service дает VM информацию и иногда временные credentials. Если приложение уязвимо к SSRF, злоумышленник может попытаться прочитать metadata endpoint и получить cloud credentials. Поэтому нужны SSRF-защита, IMDSv2-подобные механизмы и минимальные IAM-права.'
      },
      {
        title: 'Что такое load balancer health check?',
        text: 'Health check проверяет, можно ли отправлять трафик на backend. Хороший healthcheck проверяет готовность приложения, а не просто открытый порт. Если healthcheck неверный, LB может отправлять трафик на сломанный backend или убрать рабочий.'
      },
      {
        title: 'Что такое autoscaling?',
        text: 'Autoscaling автоматически меняет количество VM, Pod-ов или емкость сервиса по метрикам или расписанию. Важно задавать min/max, cooldown, health checks и понимать, что autoscaling не лечит медленную базу или внешний API.'
      },
      {
        title: 'Что такое spot/preemptible instances?',
        text: 'Spot или preemptible instances стоят дешевле, но провайдер может забрать их в любой момент. Они подходят для stateless, batch и fault-tolerant задач, но опасны для единственного production database или singleton-сервиса.'
      },
      {
        title: 'Что такое disaster recovery?',
        text: 'Disaster recovery - план восстановления после серьезной аварии: потеря сервера, зоны, региона, базы или доступа. Важны RPO, RTO, backup, restore test, IaC, runbooks, DNS switching и регулярные учения.'
      },
      {
        title: 'Почему может вырасти счет в облаке?',
        text: 'Частые причины: забытые VM, unattached disks, snapshots, лишние load balancers, NAT/egress traffic, object storage без lifecycle, overprovisioned databases, autoscaling без лимитов, долгий retention логов и test environments без владельца.'
      },
      {
        title: 'Почему облако лучше описывать через Terraform?',
        text: 'IaC дает повторяемость, review, history, plan, rollback через Git и меньше ручного drift. Cloud console удобна для просмотра и аварийных действий, но постоянная инфраструктура должна быть описана кодом.'
      },
      {
        title: 'Что смотреть при недоступности приложения в облаке?',
        text: 'Путь проверяется по слоям: DNS, CDN/LB, listener, certificate, backend health, security group, route table, target app, logs, metrics и dependencies. Ошибка часто находится не в одном месте, а в разрыве между слоями.'
      },
      {
        title: 'Как безопасно открыть доступ к базе в облаке?',
        text: 'База размещается в private network, security group разрешает порт только от приложения или bastion, публичный доступ выключен, auth/TLS включены, credentials лежат в secret manager, backup и monitoring настроены.'
      },
      {
        title: 'Что такое vendor lock-in?',
        text: 'Vendor lock-in - зависимость от конкретного провайдера и его API. Чем больше managed/serverless-сервисов используется, тем сложнее миграция. Это не всегда плохо: managed services экономят время, но зависимость нужно осознавать.'
      }
    ])
  ]
}
