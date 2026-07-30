import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-terraform',
  title: 'Terraform',
  summary: 'Infrastructure as Code, provider, resource, state, backend, modules, plan/apply и безопасные изменения.',
  blocks: [
    paragraph(
      'Зачем DevOps-у Terraform',
      'Terraform чаще всего встречается в проектах с облаками, но не ограничивается ими. Он описывает инфраструктуру как код: облачные ресурсы, сети, виртуальные машины, Kubernetes, DNS, GitHub, Cloudflare, мониторинг и другие платформы через provider API. Отличие от Ansible в том, что Terraform в основном создает и меняет инфраструктурные ресурсы, а Ansible чаще настраивает уже созданные серверы и приложения.'
    ),

    callout(
      'Главная мысль',
      'Terraform не просто запускает команды. Он сравнивает код, state и реальную инфраструктуру, строит plan и применяет изменения. Поэтому главная привычка DevOps-а: читать plan до apply и понимать, почему ресурс будет создан, изменен, заменен или удален.',
      'warning'
    ),

    list('Оглавление Terraform', [
      {
        title: 'Infrastructure as Code',
        text: 'IaC означает, что инфраструктура описана в репозитории, проходит review, версионируется, запускается из CI/CD и может быть воспроизведена. Это снижает количество ручных изменений в cloud console и делает инфраструктуру понятной для команды.'
      },
      {
        title: 'Provider',
        text: 'Provider - плагин Terraform для конкретной платформы: AWS, GCP, Azure, Yandex Cloud, VK Cloud, Kubernetes, Helm, GitHub, GitLab, Cloudflare, PostgreSQL. Provider знает API, типы resources/data sources и способ авторизации.'
      },
      {
        title: 'Resource',
        text: 'Resource - объект, которым Terraform управляет: VM, VPC, subnet, security group, bucket, load balancer, database, DNS record. В resource описывается желаемое состояние, а Terraform решает, что создать, изменить или удалить.'
      },
      {
        title: 'Data source',
        text: 'Data source читает существующую информацию, но не управляет ей. Например, получить id существующей сети, образ VM, account id, secret metadata или список availability zones.'
      },
      {
        title: 'State',
        text: 'State хранит соответствие между Terraform-кодом и реальными объектами. Без state Terraform не знает, какие ресурсы уже созданы. State критичен: его нельзя терять, коммитить в Git или хранить без контроля доступа.'
      },
      {
        title: 'Backend',
        text: 'Backend определяет, где хранится state. Для личной практики возможен local backend, но для команды нужен remote backend: S3-подобное хранилище, Terraform Cloud, GitLab-managed state или backend конкретного облака.'
      },
      {
        title: 'State locking',
        text: 'Locking защищает state от одновременного apply. Если два pipeline-а одновременно меняют один state, инфраструктура и state могут разъехаться. В production locking обязателен.'
      },
      {
        title: 'Plan',
        text: 'terraform plan показывает будущие изменения: add, change, destroy, replace. Это главный этап review. Любое destroy или forces replacement требует отдельного внимания.'
      },
      {
        title: 'Apply',
        text: 'terraform apply применяет plan через API provider-а. Безопасный процесс: fmt, validate, plan, review, approval, apply. Apply без просмотра plan допустим только в учебных или полностью автоматизированных контролируемых сценариях.'
      },
      {
        title: 'Variables',
        text: 'Variables задают параметры конфигурации: region, environment, CIDR, instance size, replica count. Они делают код переиспользуемым, но secrets нельзя хранить в открытых tfvars.'
      },
      {
        title: 'Outputs',
        text: 'Outputs возвращают важные значения после apply: IP, DNS, bucket name, load balancer address, kubeconfig hints. Sensitive outputs скрывают значение в CLI, но не гарантируют отсутствие секрета в state.'
      },
      {
        title: 'Locals',
        text: 'Locals помогают вычислять повторяющиеся значения: names, tags, common labels, maps. Они уменьшают копипасту и делают naming единым.'
      },
      {
        title: 'Modules',
        text: 'Module - переиспользуемый блок Terraform-кода. Модули нужны для сетей, VM, Kubernetes clusters, databases, buckets и стандартных окружений. Хороший module имеет понятные inputs, outputs, README и версию.'
      },
      {
        title: 'Environments',
        text: 'Окружения dev/stage/prod можно разделять директориями, workspaces или отдельными state. Для junior+ безопаснее понимать подход с отдельными директориями и отдельным state на окружение.'
      },
      {
        title: 'Import',
        text: 'terraform import привязывает существующий ручной ресурс к state. После import ресурс нужно описать в коде так, чтобы plan не предлагал удалить или пересоздать его.'
      },
      {
        title: 'Drift',
        text: 'Drift - расхождение между кодом/state и реальной инфраструктурой. Часто появляется после ручных изменений в cloud console. terraform plan показывает drift, а команда решает: вернуть ресурс к коду или обновить код.'
      },
      {
        title: 'Lifecycle',
        text: 'Lifecycle управляет поведением ресурса: prevent_destroy, ignore_changes, create_before_destroy, replace_triggered_by. Эти настройки полезны, но могут скрыть реальные проблемы, если применять их без причины.'
      },
      {
        title: 'Provisioners',
        text: 'Provisioners запускают команды после создания ресурса, но считаются последним вариантом. Для настройки серверов лучше cloud-init, images, Ansible, Kubernetes или отдельный deployment-процесс.'
      }
    ]),

    dataTable(
      'Основные сущности Terraform',
      [
        { key: 'term', label: 'Понятие' },
        { key: 'meaning', label: 'Что означает' },
        { key: 'example', label: 'Пример' }
      ],
      [
        {
          term: 'Provider',
          meaning: 'Плагин для работы с API платформы.',
          example: 'aws, google, azurerm, yandex, kubernetes, helm, github, cloudflare.'
        },
        {
          term: 'Resource',
          meaning: 'Объект, которым Terraform управляет.',
          example: 'VM, subnet, security group, bucket, database, DNS record.'
        },
        {
          term: 'Data source',
          meaning: 'Чтение существующего объекта или информации.',
          example: 'Поиск image id, account id, existing VPC, secret metadata.'
        },
        {
          term: 'State',
          meaning: 'Файл соответствия между кодом и реальными ресурсами.',
          example: 'terraform.tfstate или remote state в backend.'
        },
        {
          term: 'Backend',
          meaning: 'Место хранения state.',
          example: 'S3 + DynamoDB lock, Terraform Cloud, GitLab state, local backend.'
        },
        {
          term: 'Module',
          meaning: 'Переиспользуемый набор Terraform-конфигурации.',
          example: 'module network, module vm, module k8s, module database.'
        },
        {
          term: 'Variable',
          meaning: 'Входной параметр конфигурации.',
          example: 'environment, region, cidr, instance_type, replicas.'
        },
        {
          term: 'Output',
          meaning: 'Значение, которое Terraform выводит после apply.',
          example: 'load_balancer_ip, bucket_name, database_host.'
        },
        {
          term: 'Plan',
          meaning: 'Предпросмотр изменений.',
          example: 'Plan: 3 to add, 1 to change, 0 to destroy.'
        },
        {
          term: 'Apply',
          meaning: 'Применение изменений к реальной инфраструктуре.',
          example: 'Создание VPC, subnet, VM и security group через API облака.'
        }
      ]
    ),

    dataTable(
      'Главные файлы Terraform-проекта',
      [
        { key: 'file', label: 'Файл' },
        { key: 'purpose', label: 'Зачем нужен' },
        { key: 'note', label: 'Важно' }
      ],
      [
        {
          file: 'providers.tf',
          purpose: 'required_version, required_providers, provider configuration и backend.',
          note: 'Версии Terraform и providers фиксируются, чтобы обновления не ломали apply.'
        },
        {
          file: 'main.tf',
          purpose: 'Основные resources, data sources и modules.',
          note: 'Логику можно разделять на network.tf, compute.tf, database.tf, но хаос из файлов не помогает.'
        },
        {
          file: 'variables.tf',
          purpose: 'Описание input variables, types, validation и defaults.',
          note: 'Пароли и токены не добавляются в defaults.'
        },
        {
          file: 'outputs.tf',
          purpose: 'Вывод важных значений для людей, CI/CD и других stacks.',
          note: 'Секретные outputs помечаются sensitive = true.'
        },
        {
          file: 'terraform.tfvars',
          purpose: 'Значения variables для конкретного окружения.',
          note: 'Файл с секретами не хранится в Git.'
        },
        {
          file: '.terraform.lock.hcl',
          purpose: 'Фиксация версий provider packages.',
          note: 'Коммитится в Git, чтобы команда использовала одинаковые provider builds.'
        },
        {
          file: 'README.md',
          purpose: 'Описание назначения stack, backend, variables, outputs и процесса apply.',
          note: 'Хороший README снижает шанс опасного apply.'
        }
      ]
    ),

    dataTable(
      'State и backend',
      [
        { key: 'topic', label: 'Пункт' },
        { key: 'correct', label: 'Правильно' },
        { key: 'danger', label: 'Опасно' }
      ],
      [
        {
          topic: 'Хранение state',
          correct: 'Remote backend с versioning, encryption, ограниченными правами и backup.',
          danger: 'Локальный terraform.tfstate на ноутбуке или state в Git.'
        },
        {
          topic: 'Locking',
          correct: 'Один apply на один state в один момент времени.',
          danger: 'Два инженера или два pipeline-а одновременно применяют изменения.'
        },
        {
          topic: 'Доступы',
          correct: 'Минимальные права к backend и provider API.',
          danger: 'Один общий admin key у всех людей и pipeline-ов.'
        },
        {
          topic: 'Секреты',
          correct: 'Secret manager, CI variables, Vault, external data без записи секрета в код.',
          danger: 'Пароли в tfvars, outputs или resource arguments, которые попадут в state.'
        },
        {
          topic: 'Миграция',
          correct: 'terraform init -migrate-state после резервной копии.',
          danger: 'Ручное копирование state без понимания backend и lock.'
        },
        {
          topic: 'Разделение окружений',
          correct: 'Отдельный state для dev/stage/prod.',
          danger: 'Один state на все окружения и случайное удаление production из dev-apply.'
        }
      ]
    ),

    dataTable(
      'Terraform vs Ansible',
      [
        { key: 'point', label: 'Пункт' },
        { key: 'terraform', label: 'Terraform' },
        { key: 'ansible', label: 'Ansible' }
      ],
      [
        {
          point: 'Основная задача',
          terraform: 'Создание и изменение инфраструктурных ресурсов через API.',
          ansible: 'Настройка ОС, пакетов, конфигов и приложений на уже доступных хостах.'
        },
        {
          point: 'Подход',
          terraform: 'Декларативный desired state плюс state-файл.',
          ansible: 'Декларативные модули и пошаговые playbooks без общего state-файла.'
        },
        {
          point: 'Пример',
          terraform: 'VPC, subnet, VM, load balancer, managed database, Kubernetes cluster.',
          ansible: 'Установка nginx, настройка systemd unit, users, packages, config templates.'
        },
        {
          point: 'Риск',
          terraform: 'Неверный plan может удалить или пересоздать ресурс.',
          ansible: 'Неверный playbook может сломать конфиг или сервис на группе хостов.'
        },
        {
          point: 'Как вместе',
          terraform: 'Создает VM и outputs с адресами.',
          ansible: 'Берет адреса из inventory и настраивает ПО.'
        }
      ]
    ),

    list('Что знать глубже базы', [
      {
        title: 'count и for_each',
        text: 'count создает несколько экземпляров по числу и обращается к ним по индексу. for_each создает экземпляры по ключам map или set. Для реальных ресурсов чаще безопаснее for_each, потому что ключи стабильнее индексов.'
      },
      {
        title: 'depends_on',
        text: 'Terraform строит dependency graph автоматически по ссылкам между ресурсами. depends_on нужен только для явной зависимости, которую Terraform не может вывести сам.'
      },
      {
        title: 'Provider aliases',
        text: 'Alias позволяет использовать несколько конфигураций одного provider-а: разные регионы, accounts, clusters или permissions. Это часто нужно для multi-region и cross-account инфраструктуры.'
      },
      {
        title: 'moved block',
        text: 'moved block используется при рефакторинге адресов ресурсов, чтобы Terraform понял: ресурс не новый, а переехал с одного адреса на другой. Это снижает риск удаления и повторного создания.'
      },
      {
        title: 'import block',
        text: 'Современный import можно описывать кодом через import block. Это удобнее ручного terraform import в повторяемых миграциях, потому что import становится частью review.'
      },
      {
        title: 'Dynamic blocks',
        text: 'Dynamic blocks помогают генерировать вложенные блоки по коллекции. Они полезны для security rules, listeners и policies, но при чрезмерном использовании ухудшают читаемость.'
      },
      {
        title: 'Remote state',
        text: 'terraform_remote_state позволяет читать outputs другого stack-а. Это удобно для связи network и app stack, но создает зависимость между state и требует аккуратных прав.'
      },
      {
        title: 'Policy as Code',
        text: 'В зрелых командах Terraform проверяется политиками: запрет публичных баз, обязательные tags, запрет 0.0.0.0/0 на SSH, требование backup и encryption.'
      },
      {
        title: 'OpenTofu',
        text: 'OpenTofu - open-source fork Terraform. В вакансиях чаще пишут Terraform, но полезно понимать, что экосистема IaC может встречаться в обоих вариантах.'
      }
    ]),

    table('Команды Terraform', [
      {
        command: 'terraform init',
        meaning: 'Инициализирует backend, modules и providers.',
        example: 'После клонирования infra-репозитория, изменения backend или provider-а.',
        note: 'Init',
        result: 'Initializing the backend...\nInitializing provider plugins...\nTerraform has been successfully initialized!'
      },
      {
        command: 'terraform fmt -recursive',
        meaning: 'Форматирует Terraform-код.',
        example: 'Перед commit, review и запуском pipeline.',
        note: 'Format',
        result: 'main.tf\nmodules/network/main.tf'
      },
      {
        command: 'terraform validate',
        meaning: 'Проверяет синтаксис и базовую корректность конфигурации.',
        example: 'До plan в CI/CD и локально.',
        note: 'Validate',
        result: 'Success! The configuration is valid.'
      },
      {
        command: 'terraform plan',
        meaning: 'Показывает будущие изменения.',
        example: 'Перед каждым apply.',
        note: 'Plan',
        result: 'Terraform will perform the following actions:\n  + create aws_instance.web\nPlan: 1 to add, 0 to change, 0 to destroy.'
      },
      {
        command: 'terraform plan -out=tfplan',
        meaning: 'Сохраняет plan в файл для последующего apply.',
        example: 'CI/CD pipeline: один job строит plan, другой применяет именно его после approval.',
        note: 'Saved plan',
        result: 'Saved the plan to: tfplan'
      },
      {
        command: 'terraform apply tfplan',
        meaning: 'Применяет заранее сохраненный plan.',
        example: 'После review и manual approval.',
        note: 'Apply plan',
        result: 'Apply complete! Resources: 1 added, 0 changed, 0 destroyed.'
      },
      {
        command: 'terraform output',
        meaning: 'Показывает outputs stack-а.',
        example: 'Получение адреса load balancer, имени bucket или endpoint базы.',
        note: 'Outputs',
        result: 'load_balancer_ip = "203.0.113.10"\nbucket_name = "app-dev-artifacts"'
      },
      {
        command: 'terraform state list',
        meaning: 'Показывает ресурсы, которыми управляет state.',
        example: 'Проверка, находится ли ресурс под управлением Terraform.',
        note: 'State list',
        result: 'module.network.aws_vpc.main\nmodule.app.aws_instance.web[0]\nmodule.db.aws_db_instance.postgres'
      },
      {
        command: 'terraform state show module.app.aws_instance.web[0]',
        meaning: 'Показывает подробности ресурса из state.',
        example: 'Диагностика attributes и фактических значений.',
        note: 'State show',
        result: '# module.app.aws_instance.web[0]:\nid = "i-0123456789abcdef0"\ninstance_type = "t3.micro"\nprivate_ip = "10.10.1.25"'
      },
      {
        command: 'terraform import aws_s3_bucket.logs company-logs',
        meaning: 'Привязывает существующий ресурс к Terraform state.',
        example: 'Перенос ручного cloud-ресурса под управление Terraform.',
        note: 'Import',
        result: 'aws_s3_bucket.logs: Import prepared!\nImport successful!'
      },
      {
        command: 'terraform plan -refresh-only',
        meaning: 'Показывает изменения state относительно фактической инфраструктуры без изменения resources.',
        example: 'Диагностика drift и аккуратная проверка ручных изменений.',
        note: 'Refresh-only',
        result: 'Note: Objects have changed outside of Terraform\nPlan: 0 to add, 1 to change, 0 to destroy.'
      },
      {
        command: 'terraform providers',
        meaning: 'Показывает providers, используемые конфигурацией и state.',
        example: 'Проверка provider dependencies перед обновлением.',
        note: 'Providers',
        result: 'Providers required by configuration:\n.\n├── provider registry.terraform.io/hashicorp/aws\n└── module.network'
      },
      {
        command: 'terraform workspace list',
        meaning: 'Показывает workspaces.',
        example: 'Проверка активного workspace перед plan/apply.',
        note: 'Workspaces',
        result: '  default\n* dev\n  stage'
      },
      {
        command: 'terraform destroy',
        meaning: 'Удаляет управляемую инфраструктуру.',
        example: 'Только для временных стендов или после отдельного approval.',
        note: 'Destroy',
        result: 'Plan: 0 to add, 0 to change, 12 to destroy.'
      }
    ]),

    code(
      'Минимальная структура проекта',
      `infra/
  envs/
    dev/
      providers.tf
      backend.tf
      variables.tf
      main.tf
      outputs.tf
      terraform.tfvars
    prod/
      providers.tf
      backend.tf
      variables.tf
      main.tf
      outputs.tf
      terraform.tfvars
  modules/
    network/
      main.tf
      variables.tf
      outputs.tf
    vm/
      main.tf
      variables.tf
      outputs.tf`
    ),

    code(
      'providers.tf',
      `terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      project     = var.project
      environment = var.environment
      managed_by  = "terraform"
    }
  }
}`
    ),

    code(
      'backend.tf: пример remote state',
      `terraform {
  backend "s3" {
    bucket         = "company-terraform-state"
    key            = "dev/app/terraform.tfstate"
    region         = "eu-central-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}`
    ),

    code(
      'variables.tf',
      `variable "project" {
  type        = string
  description = "Project name used in tags and resource names."
}

variable "environment" {
  type        = string
  description = "Environment name: dev, stage or prod."

  validation {
    condition     = contains(["dev", "stage", "prod"], var.environment)
    error_message = "Environment must be dev, stage or prod."
  }
}

variable "region" {
  type        = string
  description = "Cloud region."
  default     = "eu-central-1"
}

variable "allowed_ssh_cidr" {
  type        = string
  description = "CIDR allowed to connect via SSH."
}`
    ),

    code(
      'main.tf: пример VM и security group',
      `locals {
  name = format("%s-%s", var.project, var.environment)
}

resource "aws_security_group" "web" {
  name        = format("%s-web", local.name)
  description = "Allow HTTP and restricted SSH"
  vpc_id      = data.aws_vpc.default.id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.allowed_ssh_cidr]
  }
}

resource "aws_instance" "web" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"

  vpc_security_group_ids = [aws_security_group.web.id]

  tags = {
    Name = format("%s-web", local.name)
  }
}`
    ),

    code(
      'outputs.tf',
      `output "web_public_ip" {
  description = "Public IP of the web VM."
  value       = aws_instance.web.public_ip
}

output "security_group_id" {
  description = "Security group id."
  value       = aws_security_group.web.id
}`
    ),

    code(
      'module usage',
      `module "network" {
  source = "../../modules/network"

  project     = var.project
  environment = var.environment
  cidr         = "10.20.0.0/16"
}

module "app_vm" {
  source = "../../modules/vm"

  project            = var.project
  environment        = var.environment
  subnet_id          = module.network.public_subnet_id
  allowed_ssh_cidr   = var.allowed_ssh_cidr
}`
    ),

    code(
      'GitLab CI: Terraform pipeline',
      `stages:
  - validate
  - plan
  - apply

variables:
  TF_IN_AUTOMATION: "true"

terraform:validate:
  stage: validate
  script:
    - terraform init -backend=false
    - terraform fmt -recursive -check
    - terraform validate

terraform:plan:
  stage: plan
  script:
    - terraform init
    - terraform plan -out=tfplan
  artifacts:
    paths:
      - tfplan

terraform:apply:
  stage: apply
  when: manual
  script:
    - terraform init
    - terraform apply -auto-approve tfplan`
    ),

    practiceGuide('Практика Terraform от А до Я', [
      {
        title: 'Создать первый Terraform stack',
        goal: 'Полный цикл: структура проекта, provider, resource, variables, outputs, init, plan и apply.',
        steps: [
          {
            title: 'Структура',
            text: 'Создать директорию envs/dev и файлы providers.tf, variables.tf, main.tf, outputs.tf, terraform.tfvars. Такая структура сразу отделяет окружение от переиспользуемых modules.',
            commands: ['mkdir -p infra/envs/dev', 'cd infra/envs/dev']
          },
          {
            title: 'Provider',
            text: 'В providers.tf указать required_version, required_providers и provider configuration. Авторизацию держать в переменных окружения, профиле CLI или secret manager, а не в коде.',
            commands: ['terraform init']
          },
          {
            title: 'Variables',
            text: 'В variables.tf описать environment, region, project, network CIDR и allowed_ssh_cidr. Для production variables должны иметь types, descriptions и validation.',
          },
          {
            title: 'Resources',
            text: 'В main.tf описать минимальную инфраструктуру: сеть, subnet, security group и VM. Security group открывает только нужные порты и только нужные источники.',
          },
          {
            title: 'Outputs',
            text: 'В outputs.tf вывести IP, DNS или resource ids, которые нужны для проверки и следующего шага деплоя.',
          },
          {
            title: 'Проверка кода',
            text: 'Перед созданием инфраструктуры выполнить форматирование, validate и plan. Plan должен быть прочитан до apply.',
            commands: ['terraform fmt -recursive', 'terraform validate', 'terraform plan']
          },
          {
            title: 'Применение',
            text: 'После review выполнить apply. Затем проверить, что ресурсы реально появились в облаке, IP доступен, firewall не открыт шире нужного.',
            commands: ['terraform apply', 'terraform output']
          }
        ],
        check: 'Итог: повторный terraform plan показывает No changes, инфраструктура создана кодом и проверена через outputs.'
      },
      {
        title: 'Настроить remote backend и locking',
        goal: 'State хранится безопасно и не ломается из-за одновременных apply.',
        steps: [
          {
            title: 'Подготовка хранилища',
            text: 'Создать bucket или managed state с versioning и encryption. Для S3-подобного backend добавить lock table, если provider и backend это поддерживают.',
          },
          {
            title: 'Backend block',
            text: 'Добавить backend.tf. Не смешивать dev/stage/prod в одном key: у каждого окружения должен быть отдельный state path.',
          },
          {
            title: 'Миграция',
            text: 'Перед миграцией сохранить резервную копию локального terraform.tfstate. Затем выполнить init -migrate-state и подтвердить перенос state.',
            commands: ['terraform init -migrate-state']
          },
          {
            title: 'Locking test',
            text: 'Проверить, что второй apply не стартует, пока первый держит lock. Это защищает state от гонок.',
          },
          {
            title: 'Права',
            text: 'Доступ к backend должен быть минимальным. State может содержать чувствительные значения, поэтому чтение state не должно быть доступно всем.',
            result: 'State хранится удаленно, versioning включен, lock срабатывает, локальный state не используется.'
          }
        ],
        check: 'Итог: инфраструктура готова для командной работы без ручного обмена state-файлами.'
      },
      {
        title: 'Собрать переиспользуемый module',
        goal: 'Уменьшить копипасту и стандартизировать создание одинаковых ресурсов.',
        steps: [
          {
            title: 'Граница module',
            text: 'Выбрать устойчивую область: network, VM, bucket, database или Kubernetes cluster. Module не должен делать сразу весь мир, иначе его сложно переиспользовать.',
          },
          {
            title: 'Inputs',
            text: 'Описать variables с types, descriptions, defaults и validation. Inputs должны быть понятными: cidr, subnet_count, environment, tags, instance_type.',
          },
          {
            title: 'Resources',
            text: 'Внутри module описать resources и locals. Naming и tags сделать едиными. Нежелательно зашивать конкретные prod/dev значения внутрь module.',
          },
          {
            title: 'Outputs',
            text: 'Вывести только то, что нужно внешнему stack: ids, names, endpoints. Не превращать outputs в дамп всех attributes.',
          },
          {
            title: 'Версионирование',
            text: 'Для shared module использовать git tag или registry version. Обновление module version сначала проверяется через plan.',
            result: 'Один module можно подключить в dev/stage/prod с разными input values.'
          }
        ],
        check: 'Итог: module имеет README, inputs, outputs и используется из envs без копипасты resources.'
      },
      {
        title: 'Разделить dev, stage и prod',
        goal: 'Окружения не мешают друг другу и не используют один state.',
        steps: [
          {
            title: 'Отдельные директории',
            text: 'Создать envs/dev, envs/stage, envs/prod. В каждой директории свой backend key и terraform.tfvars. Это простой и понятный вариант для старта.',
          },
          {
            title: 'Общие modules',
            text: 'Общую логику вынести в modules. Окружения передают разные variables: размер VM, число replicas, CIDR, retention, backup policy.',
          },
          {
            title: 'Разные права',
            text: 'Для prod применений использовать отдельный CI job, отдельный approval и более строгие IAM permissions.',
          },
          {
            title: 'Review plan',
            text: 'Plan для каждого окружения хранить отдельно. Нельзя применять plan, собранный для другого state или другой директории.',
            result: 'Dev изменения не затрагивают prod, потому что state и backend path разные.'
          }
        ],
        check: 'Итог: окружения изолированы, а shared code живет в modules.'
      },
      {
        title: 'Перенести ручной ресурс под Terraform',
        goal: 'Import существующего ресурса без случайного удаления.',
        steps: [
          {
            title: 'Инвентаризация',
            text: 'Найти resource id, параметры, tags, network, security rules и зависимости. Перед import нужно понять, каким Terraform resource type этот объект описывается.',
          },
          {
            title: 'Описание resource',
            text: 'Добавить resource block в main.tf с максимально близкими параметрами. Лучше сначала описать безопасно и внимательно посмотреть plan.',
          },
          {
            title: 'Import',
            text: 'Выполнить terraform import с адресом resource в конфигурации и id реального объекта.',
            commands: ['terraform import aws_s3_bucket.logs company-logs']
          },
          {
            title: 'Сведение plan к нулю',
            text: 'После import выполнить plan и поправить код, пока Terraform не перестанет предлагать неожиданные изменения. Особенно опасны force replacement и destroy.',
            commands: ['terraform plan']
          },
          {
            title: 'Фиксация',
            text: 'После чистого plan закоммитить код. Теперь ресурс управляется Terraform, а ручные изменения должны проходить через IaC.',
            result: 'Ручной bucket находится в state, plan не предлагает пересоздание.'
          }
        ],
        check: 'Итог: существующий ресурс управляется Terraform без удаления и пересоздания.'
      },
      {
        title: 'Разобрать drift',
        goal: 'Найти и безопасно исправить расхождение между кодом и реальной инфраструктурой.',
        steps: [
          {
            title: 'Обнаружение',
            text: 'Выполнить terraform plan. Если реальные параметры отличаются от кода, plan покажет change или replace.',
            commands: ['terraform plan']
          },
          {
            title: 'Причина',
            text: 'Понять источник drift: ручное изменение в консоли, автоматический provider change, изменение default value, внешний controller или устаревший module.',
          },
          {
            title: 'Решение',
            text: 'Если ручное изменение правильное, обновить Terraform-код. Если неправильное, вернуть инфраструктуру к коду через apply. Нельзя слепо применять plan без понимания причины.',
          },
          {
            title: 'Профилактика',
            text: 'Ограничить ручные права в cloud console, добавить policy/checks, запускать регулярный drift detection и делать review plan.',
            result: 'Plan объяснен, drift устранен или зафиксирован в коде.'
          }
        ],
        check: 'Итог: инфраструктура снова соответствует коду и state.'
      },
      {
        title: 'Добавить Terraform в CI/CD',
        goal: 'Безопасный pipeline: validate, plan, manual apply.',
        steps: [
          {
            title: 'Validate stage',
            text: 'На merge request запускать terraform fmt -check и terraform validate. Это быстрый фильтр синтаксиса и форматирования.',
            commands: ['terraform fmt -recursive -check', 'terraform validate']
          },
          {
            title: 'Plan stage',
            text: 'Собирать terraform plan и прикладывать его к review. Для чувствительных окружений plan должен быть виден ревьюерам до merge/apply.',
            commands: ['terraform plan -out=tfplan']
          },
          {
            title: 'Approval',
            text: 'Для stage/prod apply должен быть manual. Перед apply проверяются destroy, replace, provider changes, module version changes и backend path.',
          },
          {
            title: 'Apply stage',
            text: 'Apply должен использовать тот же backend и желательно сохраненный plan. Credentials выдаются через CI variables или workload identity, не через файлы в Git.',
            commands: ['terraform apply -auto-approve tfplan']
          },
          {
            title: 'Audit',
            text: 'Логи pipeline, plan и apply сохраняются. Это помогает расследовать, кто и когда изменил инфраструктуру.',
            result: 'Merge request показывает план изменений, production apply запускается только после approval.'
          }
        ],
        check: 'Итог: Terraform изменения проходят через review, а не выполняются вручную с ноутбука.'
      },
      {
        title: 'Безопасно удалить временный стенд',
        goal: 'Destroy выполняется осознанно и не задевает production.',
        steps: [
          {
            title: 'Проверка окружения',
            text: 'Проверить директорию, workspace, backend key и current account. Ошибка окружения перед destroy - один из самых дорогих сценариев.',
            commands: ['terraform workspace show', 'terraform state list']
          },
          {
            title: 'Plan destroy',
            text: 'Перед destroy посмотреть список ресурсов. Если в списке есть база, production bucket или общий network, процесс останавливается до выяснения.',
            commands: ['terraform plan -destroy']
          },
          {
            title: 'Approval',
            text: 'Для любого неучебного destroy нужен ручной approval и понятная причина удаления.',
          },
          {
            title: 'Destroy',
            text: 'После подтверждения выполнить destroy. Затем проверить, что временные ресурсы удалены, а shared resources не затронуты.',
            commands: ['terraform destroy']
          }
        ],
        check: 'Итог: удален только временный stack, state и cloud console показывают ожидаемое состояние.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Что такое Terraform?',
        text: 'Terraform - инструмент Infrastructure as Code. Он описывает инфраструктуру декларативно, хранит соответствие ресурсов в state, строит plan и применяет изменения через provider API. Его используют для облаков, сетей, VM, Kubernetes, DNS, managed services и других платформ.'
      },
      {
        title: 'Чем Terraform отличается от Ansible?',
        text: 'Terraform обычно создает инфраструктурные ресурсы: сети, VM, базы, Kubernetes clusters, buckets. Ansible чаще настраивает уже существующие серверы: пакеты, конфиги, users, systemd, приложения. Terraform имеет state, Ansible обычно не хранит общий state инфраструктуры.'
      },
      {
        title: 'Что такое provider?',
        text: 'Provider - плагин для работы с конкретной платформой. Он знает API, resources, data sources и авторизацию. Примеры: aws, google, azurerm, yandex, kubernetes, helm, github, cloudflare.'
      },
      {
        title: 'Что такое resource?',
        text: 'Resource - объект инфраструктуры, которым Terraform управляет. В коде описывается желаемое состояние, например VM, subnet, security group или bucket. Terraform сравнивает это описание со state и реальностью, а затем создает, меняет или удаляет ресурс.'
      },
      {
        title: 'Что такое data source?',
        text: 'Data source читает существующую информацию у provider-а, но не управляет ей как resource. Например, можно получить id существующей VPC, AMI image, account id или DNS zone.'
      },
      {
        title: 'Что такое Terraform state?',
        text: 'State - файл или удаленное хранилище, где Terraform хранит соответствие между адресами resources в коде и реальными объектами. State нужен для планирования изменений. Его нельзя терять, коммитить в Git и открывать всем подряд, потому что он может содержать чувствительные данные.'
      },
      {
        title: 'Почему remote backend важен?',
        text: 'Remote backend позволяет команде работать с одним state, хранить историю версий, включить locking и защитить state правами. Без remote backend каждый человек может иметь свой локальный state, что быстро ломает командную работу.'
      },
      {
        title: 'Что такое state locking?',
        text: 'State locking запрещает нескольким apply одновременно менять один state. Это защищает от гонок, повреждения state и непредсказуемых изменений инфраструктуры.'
      },
      {
        title: 'Что делает terraform init?',
        text: 'terraform init инициализирует рабочую директорию: настраивает backend, скачивает providers, скачивает modules и готовит каталог .terraform. Init выполняется после клонирования, изменения backend, providers или modules.'
      },
      {
        title: 'Что делает terraform plan?',
        text: 'Plan показывает, что Terraform собирается сделать: создать, изменить, заменить или удалить resources. Это основной документ для review. Важно искать destroy, replace, изменения security groups, databases, IAM и provider/module upgrades.'
      },
      {
        title: 'Что делает terraform apply?',
        text: 'Apply применяет изменения из plan к реальной инфраструктуре через provider API. В production apply должен выполняться после review и approval, желательно из CI/CD и с remote backend.'
      },
      {
        title: 'Что такое module?',
        text: 'Module - переиспользуемый набор Terraform-кода с variables и outputs. Root module - текущая директория, child module подключается через module block. Модули нужны для стандартизации и уменьшения копипасты.'
      },
      {
        title: 'Как версионировать modules?',
        text: 'Shared modules лучше хранить в отдельном репозитории или registry и подключать по версии, например git tag. Изменение версии module всегда проверяется через plan, потому что оно может затронуть много ресурсов.'
      },
      {
        title: 'Что такое variables и outputs?',
        text: 'Variables - входные параметры конфигурации. Outputs - значения, которые Terraform выводит после apply или передает другим stacks. Variables должны иметь типы и descriptions, outputs не должны случайно раскрывать secrets.'
      },
      {
        title: 'Что такое locals?',
        text: 'Locals - локальные вычисляемые значения внутри module. Они полезны для единых имен, tags, maps и повторяющихся выражений. Locals не задаются извне, в отличие от variables.'
      },
      {
        title: 'Что такое drift?',
        text: 'Drift - отличие реальной инфраструктуры от Terraform-кода и state. Обычно возникает из-за ручных изменений в консоли или внешних систем. Plan показывает drift, после чего либо код обновляется под правильную реальность, либо apply возвращает инфраструктуру к коду.'
      },
      {
        title: 'Что такое terraform import?',
        text: 'Import добавляет существующий ресурс в state. Он не решает всю задачу автоматически: resource должен быть описан в коде, а plan после import должен быть безопасным и понятным.'
      },
      {
        title: 'Что такое count и for_each?',
        text: 'count создает несколько одинаковых ресурсов по индексу. for_each создает ресурсы по ключам map/set и обычно безопаснее для стабильных коллекций. При удалении элемента из середины списка count может сдвинуть индексы, а for_each сохраняет адреса по ключам.'
      },
      {
        title: 'Что такое depends_on?',
        text: 'Terraform обычно сам строит dependency graph по ссылкам между ресурсами. depends_on нужен для явной зависимости, когда Terraform не может вывести ее из кода. Чрезмерное depends_on усложняет graph и скрывает плохую структуру.'
      },
      {
        title: 'Что такое lifecycle prevent_destroy?',
        text: 'prevent_destroy запрещает удаление ресурса через Terraform. Это полезно для production database или важных buckets, но не заменяет review plan и правильные права. При необходимости удаления защиту придется осознанно снять.'
      },
      {
        title: 'Что такое ignore_changes?',
        text: 'ignore_changes говорит Terraform не реагировать на изменение конкретных attributes. Это полезно, когда attribute меняет внешняя система, но опасно, если настройка начинает скрывать настоящий drift.'
      },
      {
        title: 'Что такое create_before_destroy?',
        text: 'create_before_destroy просит Terraform сначала создать новый ресурс, а потом удалить старый. Это помогает уменьшить downtime, но требует, чтобы платформа позволяла держать две копии ресурса одновременно.'
      },
      {
        title: 'Почему secrets опасны в Terraform?',
        text: 'Secrets могут попасть в tfvars, plan logs, outputs и state. Даже sensitive часто только скрывает вывод в CLI, но значение может остаться в state. Лучше хранить secrets во внешнем secret manager и выдавать приложениям ссылки или права доступа.'
      },
      {
        title: 'Что такое workspace?',
        text: 'Workspace позволяет иметь несколько state для одной конфигурации. Это удобно для простых сценариев, но для dev/stage/prod часто понятнее использовать отдельные директории и отдельные backend keys.'
      },
      {
        title: 'Что такое remote state data source?',
        text: 'Remote state data source позволяет читать outputs другого Terraform stack-а. Это удобно для связи network stack и app stack, но создает зависимость между state и требует аккуратного контроля доступа.'
      },
      {
        title: 'Почему provisioners лучше избегать?',
        text: 'Provisioners делают Terraform похожим на скриптовый инструмент и плохо вписываются в desired state. При ошибках они могут оставлять частично настроенные ресурсы. Для настройки серверов лучше images, cloud-init, Ansible или отдельный deployment.'
      },
      {
        title: 'Как безопасно выполнять Terraform в CI/CD?',
        text: 'В pipeline должны быть fmt, validate, plan, review, manual approval и apply. Credentials хранятся в CI variables или выдаются через workload identity. State хранится в remote backend с locking. Production apply не должен запускаться автоматически из любого branch.'
      },
      {
        title: 'Как читать plan?',
        text: 'Сначала проверить summary: add/change/destroy. Затем пройти resource-by-resource, особенно destroy, forces replacement, IAM, security groups, databases, disks, network и module/provider version changes. Если причина изменения не ясна, apply откладывается.'
      },
      {
        title: 'Какие ошибки Terraform чаще всего встречаются?',
        text: 'Локальный state, state в Git, отсутствие locking, apply без review, secrets в tfvars/state, один state на все окружения, ручные изменения в console, слишком большие modules, непроверенные module upgrades и использование admin credentials в CI.'
      }
    ])
  ]
}
