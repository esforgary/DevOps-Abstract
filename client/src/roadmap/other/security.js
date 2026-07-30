import { callout, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-security',
  title: 'Безопасность и доступы',
  summary: 'IAM/RBAC, SSH, sudo, секреты, TLS, firewall, audit, CVE, hardening и least privilege.',
  blocks: [
    paragraph(
      'Базовый подход',
      'Junior+ DevOps должен думать о безопасности как о повседневной гигиене: минимальные права, отдельные роли для людей и сервисов, секреты вне репозитория, обновления, аудит доступа, защищенные сети и понятные правила работы с production.'
    ),

    callout(
      'Правило',
      'Пароли, токены и приватные ключи не должны храниться в репозитории, логах, Docker images, Terraform state без защиты и общих чатах.',
      'warning'
    ),

    list('Оглавление безопасности', [
      {
        title: 'IAM и RBAC',
        text: 'IAM описывает доступы в облаках и платформах: users, groups, roles, policies, service accounts. RBAC чаще встречается в Kubernetes и приложениях: role задает действия, binding привязывает role к пользователю или service account. Главная идея одна - выдавать права по роли и задаче, а не “admin на всякий случай”.'
      },
      {
        title: 'Жизненный цикл доступа',
        text: 'Доступ должен иметь владельца, причину, срок жизни и процесс отзыва. При смене роли, увольнении, окончании проекта или утечке credential доступы нужно отзывать. В production полезны временные elevated-доступы через approval, а не постоянный широкий admin.'
      },
      {
        title: 'SSH-ключи',
        text: 'SSH-ключи лучше паролей, потому что приватный ключ остается у пользователя, а на сервер кладется только публичный. Приватный ключ защищается passphrase, не пересылается другим людям и отзывается при смене роли. Для production полезны bastion host, audit и запрет прямого root-login.'
      },
      {
        title: 'sudo',
        text: 'sudo дает временное выполнение команд с повышенными правами. Важно не выдавать NOPASSWD: ALL без необходимости, разделять группы доступа и логировать административные действия. Для повторяемых операций лучше отдельные команды/roles, чем полный root.'
      },
      {
        title: 'Least privilege',
        text: 'Least privilege означает, что пользователь, сервис или CI job получают только те права, которые нужны для задачи. Pipeline для деплоя не должен иметь права удалять всю инфраструктуру, если ему нужно только обновить image tag.'
      },
      {
        title: 'Secret management',
        text: 'Secret management - процесс хранения, выдачи, ротации и отзыва секретов. Секреты держат в Vault, cloud secret manager, защищенных CI variables или Kubernetes Secret, а доступ ограничивают по роли, окружению и сроку жизни. Подробный инструментальный разбор вынесен в отдельный раздел Vault.'
      },
      {
        title: 'TLS и сертификаты',
        text: 'TLS защищает трафик между клиентом и сервисом или между сервисами. DevOps должен следить за сроком сертификатов, цепочкой доверия, SNI, private key permissions, автоматическим renewal и тем, где именно завершается TLS: load balancer, Nginx, Ingress или приложение.'
      },
      {
        title: 'Обновления и CVE',
        text: 'Обновления закрывают известные уязвимости в base images, пакетах ОС и зависимостях приложения. Важно понимать CVE, severity, security scan, регулярное обновление образов и тестирование после апдейтов.'
      },
      {
        title: 'Audit trail',
        text: 'Audit trail - история действий: кто изменил инфраструктуру, секрет, доступ, pipeline или production-настройку. Эту роль выполняют Git history, pull requests, cloud audit logs, CI logs, Kubernetes audit и записи secret manager.'
      },
      {
        title: 'Network hardening',
        text: 'Сеть должна быть закрыта по умолчанию. Наружу открываются только нужные endpoints, SSH доступен через bastion/VPN, базы находятся в private network, firewall/security groups используют точные источники и порты.'
      },
      {
        title: 'Container security',
        text: 'Контейнеры лучше запускать не от root, с read-only filesystem при возможности, минимальным base image, без лишних capabilities и с регулярным image scanning. Секреты не должны попадать в image layers.'
      },
      {
        title: 'Supply chain security',
        text: 'Supply chain security касается зависимостей, CI/CD, container images, registry, подписей и provenance. Важно фиксировать версии, проверять зависимости, ограничивать права pipeline и не запускать непроверенные скрипты в production pipeline.'
      }
    ]),

    dataTable(
      'Базовые угрозы и защита',
      [
        { key: 'risk', label: 'Риск' },
        { key: 'example', label: 'Пример' },
        { key: 'control', label: 'Контроль' }
      ],
      [
        {
          risk: 'Утечка секрета',
          example: 'Token попал в Git или логи.',
          control: 'Secret manager, scanning, rotation, masked logs, least privilege.'
        },
        {
          risk: 'Широкий доступ',
          example: 'CI token может удалить production.',
          control: 'RBAC/IAM least privilege, отдельные service accounts, approval.'
        },
        {
          risk: 'Неотозванный доступ',
          example: 'Бывший участник команды сохраняет SSH/VPN/cloud доступ.',
          control: 'Access review, expiry, offboarding checklist, centralized identity.'
        },
        {
          risk: 'Открытая сеть',
          example: 'PostgreSQL или Redis доступен из интернета.',
          control: 'Private network, firewall/security group, auth, audit.'
        },
        {
          risk: 'Уязвимый image',
          example: 'Старый base image с critical CVE.',
          control: 'Image scan, обновления, pinning, rebuild cadence.'
        },
        {
          risk: 'Нет audit',
          example: 'Непонятно, кто изменил доступы.',
          control: 'Git PR, cloud audit logs, Kubernetes audit, Vault audit.'
        }
      ]
    ),

    table('Команды базовой security-проверки', [
      {
        command: 'ssh -o PasswordAuthentication=no ops@server',
        meaning: 'Проверяет SSH-доступ по ключу без пароля.',
        example: 'Контроль отключения password login.',
        note: 'SSH key auth',
        result: 'Welcome to Ubuntu 24.04 LTS\nops@server:~$'
      },
      {
        command: 'sudo -l',
        meaning: 'Показывает, какие sudo-права есть у текущего пользователя.',
        example: 'Проверка выдачи административных прав.',
        note: 'Sudo rights',
        result: 'User ops may run the following commands on server:\n    (root) /bin/systemctl restart app'
      },
      {
        command: 'sudo ss -tulpn',
        meaning: 'Показывает слушающие порты на сервере.',
        example: 'Проверка лишних открытых сервисов.',
        note: 'Open ports',
        result: 'tcp LISTEN 0 4096 0.0.0.0:443 nginx\ntcp LISTEN 0 128 127.0.0.1:5432 postgres'
      },
      {
        command: 'docker scout cves my-app:latest',
        meaning: 'Показывает CVE в container image.',
        example: 'Проверка image перед релизом.',
        note: 'Image CVE',
        result: 'Critical: 0\nHigh: 2\nMedium: 8'
      },
      {
        command: 'kubectl auth can-i get secrets -n prod',
        meaning: 'Проверяет права текущего Kubernetes identity.',
        example: 'Контроль RBAC перед выдачей доступа.',
        note: 'RBAC check',
        result: 'no'
      },
      {
        command: 'openssl x509 -in fullchain.pem -noout -dates',
        meaning: 'Показывает срок действия TLS certificate.',
        example: 'Проверка перед истечением сертификата.',
        note: 'TLS expiry',
        result: 'notBefore=Jul 26 00:00:00 2026 GMT\nnotAfter=Oct 24 23:59:59 2026 GMT'
      },
      {
        command: 'git log --oneline -- .github/workflows/deploy.yml',
        meaning: 'Показывает историю изменений pipeline.',
        example: 'Audit изменений CI/CD.',
        note: 'Audit trail',
        result: 'a81c20f tighten deploy permissions\n9c12db1 add production approval'
      }
    ]),

    practiceGuide('Практика безопасности', [
      {
        title: 'Провести access review',
        goal: 'Удалить лишние права и подтвердить владельцев доступов.',
        steps: [
          {
            title: 'Инвентаризация',
            text: 'Собрать users, groups, service accounts, SSH keys, cloud roles, GitLab roles, Kubernetes RoleBindings и CI tokens.'
          },
          {
            title: 'Владельцы',
            text: 'Для каждого доступа указать владельца, цель, окружение, срок жизни и уровень риска.'
          },
          {
            title: 'Лишнее',
            text: 'Отозвать неиспользуемые ключи, старые tokens, доступы бывших участников и admin-права без причины.'
          },
          {
            title: 'Проверка',
            text: 'Проверить, что рабочие процессы продолжают работать с минимальными правами.',
            commands: ['sudo -l', 'kubectl auth can-i get secrets -n prod']
          }
        ],
        check: 'Итоговая проверка: доступы соответствуют ролям и задачам, лишние credentials отозваны.'
      },
      {
        title: 'Проверить секреты в проекте',
        goal: 'Секреты не попадают в Git, логи и image layers.',
        steps: [
          {
            title: 'Поиск явных секретов',
            text: 'Проверить репозиторий на tokens, passwords, private keys, .env, kubeconfig и cloud credentials.',
            commands: ['rg -n "password|token|secret|BEGIN.*PRIVATE KEY|DATABASE_URL" .']
          },
          {
            title: 'Проверка .gitignore',
            text: 'Файлы .env, локальные kubeconfig, tfvars с секретами и private keys должны быть исключены из commit.'
          },
          {
            title: 'Ротация найденного',
            text: 'Если секрет уже был в Git, простого удаления commit недостаточно. Нужна ротация секрета в системе-источнике и проверка доступа.'
          },
          {
            title: 'Перенос в secret manager',
            text: 'Секреты перенести в Vault, cloud secret manager, CI variables или Kubernetes Secret с ограниченным RBAC.'
          }
        ],
        check: 'Итоговая проверка: в репозитории нет живых секретов, найденные секреты отозваны или заменены.'
      },
      {
        title: 'Ограничить доступ production pipeline',
        goal: 'CI/CD имеет только нужные права для деплоя.',
        steps: [
          {
            title: 'Отдельная identity',
            text: 'Создать отдельный service account или IAM role для deployment pipeline, не использовать личные ключи разработчиков.'
          },
          {
            title: 'Минимальные права',
            text: 'Выдать только нужные действия: чтение registry, обновление deployment, чтение нужных secrets, доступ к конкретному namespace или project.'
          },
          {
            title: 'Approval',
            text: 'Для production добавить protected branches, required reviews и manual approval, если это соответствует процессу команды.'
          },
          {
            title: 'Audit',
            text: 'Проверить, что каждый production deploy связан с commit, pipeline run, автором и временем.'
          }
        ],
        check: 'Итоговая проверка: pipeline деплоит приложение, но не имеет широких admin-прав.'
      },
      {
        title: 'Закрыть лишние сетевые входы',
        goal: 'Наружу открыты только нужные порты.',
        steps: [
          {
            title: 'Инвентаризация портов',
            text: 'Проверить listening sockets на серверах, security groups, firewall rules, Kubernetes Services и Ingress.'
          },
          {
            title: 'Принцип default deny',
            text: 'Оставить только необходимые входы: 443 пользователям, SSH через bastion/VPN, базы только из private subnet приложения.'
          },
          {
            title: 'Проверка извне',
            text: 'Проверить доступность портов с внешней точки и из private network.',
            commands: ['sudo ss -tulpn', 'nc -vz db.internal 5432']
          },
          {
            title: 'Документация',
            text: 'Зафиксировать, какой порт зачем открыт, кто владелец сервиса и как проверяется доступ.'
          }
        ],
        check: 'Итоговая проверка: публично доступен только ожидаемый вход, внутренние сервисы не торчат наружу.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Что такое least privilege?',
        text: 'Это принцип минимально необходимых прав. Пользователь, сервис или pipeline получает только те действия и ресурсы, которые нужны для задачи. Это снижает ущерб при ошибке или утечке credentials.'
      },
      {
        title: 'Почему секреты нельзя хранить в Git?',
        text: 'Git хранит историю, репозитории копируются на рабочие станции и CI, а удаление файла не удаляет его из старых commit-ов. Попавший в Git секрет нужно считать скомпрометированным и ротировать.'
      },
      {
        title: 'Что такое CVE?',
        text: 'CVE - публичный идентификатор известной уязвимости. По CVE оценивают affected versions, severity, exploitability и план обновления. Не все CVE одинаково критичны, но critical/high требуют быстрого triage.'
      },
      {
        title: 'Что такое defense in depth?',
        text: 'Defense in depth - несколько слоев защиты. Например, база в private subnet, firewall разрешает только приложение, база требует auth, секрет лежит в Vault, доступ логируется. Если один слой сломан, остальные уменьшают ущерб.'
      },
      {
        title: 'Что такое audit trail?',
        text: 'Audit trail - запись действий: кто, что, где и когда изменил. Для DevOps это Git history, PR, CI logs, cloud audit logs, Kubernetes audit, Vault audit и issue/ticket context.'
      },
      {
        title: 'Что проверять в container image?',
        text: 'Base image, известные CVE, запуск не от root, лишние пакеты, секреты в layers, pinned versions, размер image и регулярность rebuild. Минимальный image обычно уменьшает поверхность атаки.'
      }
    ])
  ]
}
