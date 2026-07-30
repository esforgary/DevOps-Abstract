import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-vault',
  title: 'Vault',
  summary: 'Секреты, KV, auth methods, policies, tokens, dynamic secrets, rotation, audit и Kubernetes-интеграция.',
  blocks: [
    paragraph(
      'Зачем DevOps-у Vault',
      'На любом зрелом проекте есть секреты: пароли, токены, SSH-ключи, API keys, TLS-сертификаты, database credentials, cloud credentials и временные учетные данные. Vault нужен для централизованного хранения, выдачи, ротации, аудита и отзыва секретов. Он не просто хранит строки, а управляет доступом к секретам по policies, TTL, auth methods и audit logs.'
    ),

    callout(
      'Главная мысль',
      'Секрет должен жить отдельно от кода, образа контейнера, Helm values и открытых Kubernetes manifests. У секрета должен быть владелец, минимальные права, срок жизни, история доступа, процесс ротации и понятный способ отзыва.',
      'warning'
    ),

    list('Оглавление Vault', [
      {
        title: 'Secret',
        text: 'Secret - чувствительное значение, которое дает доступ к системе или данным: пароль, token, private key, сертификат, connection string, cloud key, webhook secret. Base64 в Kubernetes Secret не является шифрованием, это только кодирование.'
      },
      {
        title: 'Vault server',
        text: 'Vault server принимает API-запросы, проверяет identity, применяет policies, обращается к storage backend, выдает secrets и пишет audit logs. В production Vault обычно запускается в HA-режиме.'
      },
      {
        title: 'Storage backend',
        text: 'Storage backend хранит зашифрованные данные Vault. Частые варианты: integrated storage Raft, Consul, cloud storage или managed offering. Storage сам по себе не должен видеть секреты в открытом виде.'
      },
      {
        title: 'Seal и unseal',
        text: 'После старта Vault sealed: он не может расшифровать данные. Unseal открывает доступ к master key через unseal keys или auto-unseal. Потеря unseal keys может сделать данные недоступными.'
      },
      {
        title: 'Root token',
        text: 'Root token имеет почти полный доступ и нужен только для bootstrap и аварийных операций. В нормальной работе используются ограниченные tokens, roles и policies.'
      },
      {
        title: 'Auth method',
        text: 'Auth method определяет, как клиент доказывает identity: token, userpass, AppRole, Kubernetes, LDAP, OIDC, JWT, cloud IAM. Для приложений почти всегда лучше machine auth, а не ручной token.'
      },
      {
        title: 'Policy',
        text: 'Policy описывает capabilities на paths: create, read, update, delete, list, sudo. Через policies реализуется least privilege: приложение читает только свои секреты и не видит чужие пути.'
      },
      {
        title: 'Token',
        text: 'Token - результат аутентификации. У token есть policies, TTL, renewable flag, metadata и accessor. Token можно продлить, отозвать или ограничить по сроку жизни.'
      },
      {
        title: 'Lease',
        text: 'Lease - аренда секрета на время. Dynamic secrets и tokens имеют TTL. Пока lease жив, secret действителен; после revoke или истечения TTL доступ закрывается.'
      },
      {
        title: 'Secret engine',
        text: 'Secret engine - механизм Vault для хранения или генерации секретов. KV хранит статические значения, database engine создает временных пользователей БД, PKI выпускает сертификаты, transit шифрует данные без выдачи ключа наружу.'
      },
      {
        title: 'KV v1 и KV v2',
        text: 'KV v1 хранит простые key-value записи. KV v2 добавляет versioning, metadata, soft delete и destroy версий. Для большинства статических секретов удобнее KV v2.'
      },
      {
        title: 'Dynamic secrets',
        text: 'Dynamic secrets создаются по запросу и живут ограниченное время. Например, Vault создает временного PostgreSQL user с TTL 1 час и затем отзывает его. Это безопаснее постоянного пароля.'
      },
      {
        title: 'Rotation',
        text: 'Rotation - регулярная смена secrets. Vault помогает менять static secrets, database credentials, cloud keys и certificates без хаоса и без ручного распространения паролей.'
      },
      {
        title: 'Audit logs',
        text: 'Audit logs фиксируют обращения к Vault: кто, к какому path, с каким auth method, каким результатом. В production audit device должен быть включен, иначе расследование доступа к secrets почти слепое.'
      },
      {
        title: 'Transit engine',
        text: 'Transit engine выполняет cryptographic operations через Vault API: encrypt, decrypt, sign, verify. Приложение не получает encryption key на руки, а просит Vault выполнить операцию.'
      },
      {
        title: 'PKI engine',
        text: 'PKI engine выпускает и отзывает сертификаты. Он полезен для внутреннего mTLS, short-lived certificates, service certificates и автоматической ротации TLS.'
      },
      {
        title: 'Database engine',
        text: 'Database engine подключается к базе privileged user-ом и создает временные credentials по ролям. Для PostgreSQL, MySQL и других БД можно задавать SQL создания и отзыва пользователя.'
      },
      {
        title: 'Kubernetes integration',
        text: 'В Kubernetes Vault обычно подключается через Kubernetes auth, Vault Agent Injector, CSI driver или External Secrets Operator. Pod получает секрет на основе ServiceAccount и policy.'
      },
      {
        title: 'Vault Agent',
        text: 'Vault Agent может выполнять auto-auth, получать token, рендерить templates с secrets на диск и обновлять их. Это удобный способ дать приложению secret без прямой работы с Vault API.'
      },
      {
        title: 'Namespaces',
        text: 'Vault namespaces используются для изоляции команд или environments в Enterprise-сценариях. В обычной практике похожую изоляцию часто делают через paths, policies и отдельные instances.'
      }
    ]),

    dataTable(
      'Что считается секретом',
      [
        { key: 'type', label: 'Тип' },
        { key: 'examples', label: 'Примеры' },
        { key: 'risk', label: 'Риск утечки' }
      ],
      [
        {
          type: 'Пароли',
          examples: 'DB password, admin password, SMTP password, LDAP bind password.',
          risk: 'Доступ к данным, privilege escalation, lateral movement.'
        },
        {
          type: 'Tokens',
          examples: 'GitLab token, GitHub token, API token, OAuth client secret, webhook secret.',
          risk: 'Доступ к repositories, CI/CD, cloud APIs и внешним сервисам.'
        },
        {
          type: 'Keys',
          examples: 'SSH private key, cloud access key, JWT signing key, encryption key.',
          risk: 'Долгоживущий доступ, подмена подписи, расшифровка данных.'
        },
        {
          type: 'Certificates',
          examples: 'TLS certificate, client certificate, mTLS certificate.',
          risk: 'MITM, подмена сервиса, доступ к внутренним API.'
        },
        {
          type: 'Connection strings',
          examples: 'DATABASE_URL, REDIS_URL, Kafka SASL config.',
          risk: 'Часто содержат host, user, password и параметры доступа.'
        },
        {
          type: 'Recovery material',
          examples: 'Unseal keys, recovery keys, backup encryption keys.',
          risk: 'Потеря контроля над Vault или невозможность восстановления.'
        }
      ]
    ),

    dataTable(
      'Vault secret engines',
      [
        { key: 'engine', label: 'Engine' },
        { key: 'purpose', label: 'Зачем нужен' },
        { key: 'devops', label: 'Что знать DevOps-у' }
      ],
      [
        {
          engine: 'KV v2',
          purpose: 'Версионированное хранение статических key-value secrets.',
          devops: 'Paths, metadata, versions, soft delete, destroy, policies на secret/data и secret/metadata.'
        },
        {
          engine: 'Database',
          purpose: 'Выдача временных database credentials.',
          devops: 'Connection config, roles, creation statements, revocation statements, TTL, lease revoke.'
        },
        {
          engine: 'PKI',
          purpose: 'Выпуск CA и certificates.',
          devops: 'Root/intermediate CA, roles, TTL, CRL, certificate rotation, mTLS.'
        },
        {
          engine: 'Transit',
          purpose: 'Encryption/signing as a service.',
          devops: 'Keys не покидают Vault, приложения вызывают encrypt/decrypt/sign/verify через API.'
        },
        {
          engine: 'SSH',
          purpose: 'One-time SSH passwords или signed SSH certificates.',
          devops: 'Уменьшение долгоживущих SSH keys, audit доступа к серверам.'
        },
        {
          engine: 'Cloud',
          purpose: 'Динамические cloud credentials.',
          devops: 'Short-lived IAM credentials, ограничение прав, rotation, audit cloud access.'
        },
        {
          engine: 'RabbitMQ',
          purpose: 'Динамические credentials для RabbitMQ.',
          devops: 'Временные users/tags/permissions для приложений.'
        },
        {
          engine: 'Consul',
          purpose: 'Динамические Consul ACL tokens.',
          devops: 'Короткоживущие service tokens вместо ручных постоянных ACL.'
        }
      ]
    ),

    dataTable(
      'Auth methods',
      [
        { key: 'method', label: 'Auth method' },
        { key: 'use', label: 'Где применяется' },
        { key: 'note', label: 'Важно' }
      ],
      [
        {
          method: 'Token',
          use: 'Bootstrap, automation, ручная диагностика.',
          note: 'Root token не используется для обычной работы.'
        },
        {
          method: 'Userpass',
          use: 'Учебные стенды и простая ручная проверка.',
          note: 'Для production людей лучше OIDC/LDAP.'
        },
        {
          method: 'OIDC / LDAP',
          use: 'Люди, команды, SSO, централизованный доступ.',
          note: 'Policies назначаются по groups/claims.'
        },
        {
          method: 'AppRole',
          use: 'Machine-to-machine доступ вне Kubernetes.',
          note: 'RoleID и SecretID должны доставляться безопасно, SecretID имеет TTL/uses.'
        },
        {
          method: 'Kubernetes',
          use: 'Pod-ы внутри Kubernetes cluster.',
          note: 'Vault проверяет ServiceAccount JWT и выдает token с policies.'
        },
        {
          method: 'JWT',
          use: 'CI/CD systems и workloads с OIDC/JWT identity.',
          note: 'Полезно для GitLab/GitHub pipelines без статического Vault token.'
        },
        {
          method: 'Cloud IAM',
          use: 'VM, functions, workloads в облаке.',
          note: 'Привязка доступа к cloud identity вместо ручного секрета.'
        },
        {
          method: 'TLS cert',
          use: 'Клиенты с client certificates.',
          note: 'Подходит для строгого mTLS-доступа.'
        }
      ]
    ),

    dataTable(
      'Policy capabilities',
      [
        { key: 'capability', label: 'Capability' },
        { key: 'meaning', label: 'Что разрешает' },
        { key: 'example', label: 'Пример' }
      ],
      [
        {
          capability: 'read',
          meaning: 'Чтение секрета или данных path.',
          example: 'Приложение читает secret/data/app/prod/api.'
        },
        {
          capability: 'list',
          meaning: 'Просмотр списка ключей на path.',
          example: 'Оператор видит список secret/metadata/app.'
        },
        {
          capability: 'create',
          meaning: 'Создание нового значения.',
          example: 'Automation впервые записывает secret.'
        },
        {
          capability: 'update',
          meaning: 'Изменение существующего значения.',
          example: 'Pipeline обновляет API token.'
        },
        {
          capability: 'delete',
          meaning: 'Удаление или soft delete.',
          example: 'Оператор помечает версию KV v2 как удаленную.'
        },
        {
          capability: 'destroy',
          meaning: 'Безвозвратное удаление версии KV v2.',
          example: 'Очистка утекшей версии секрета.'
        },
        {
          capability: 'sudo',
          meaning: 'Доступ к privileged operations.',
          example: 'Административные endpoints Vault.'
        },
        {
          capability: 'deny',
          meaning: 'Явный запрет.',
          example: 'Блокировка опасного path даже при широкой policy.'
        }
      ]
    ),

    dataTable(
      'KV v1 и KV v2',
      [
        { key: 'point', label: 'Пункт' },
        { key: 'kv1', label: 'KV v1' },
        { key: 'kv2', label: 'KV v2' }
      ],
      [
        {
          point: 'Версии',
          kv1: 'Версионирования нет.',
          kv2: 'Есть версии, metadata, soft delete и destroy.'
        },
        {
          point: 'Пути API',
          kv1: 'Путь проще: secret/app/api.',
          kv2: 'Для policy важны secret/data/... и secret/metadata/....'
        },
        {
          point: 'Откат',
          kv1: 'Откат случайного изменения сложнее.',
          kv2: 'Можно читать старую версию и восстанавливать значение.'
        },
        {
          point: 'Где использовать',
          kv1: 'Простые временные стенды.',
          kv2: 'Большинство обычных production-секретов.'
        },
        {
          point: 'Риск',
          kv1: 'Перезапись без истории.',
          kv2: 'Непонимание data/metadata paths часто ломает policies.'
        }
      ]
    ),

    dataTable(
      'Vault в Kubernetes',
      [
        { key: 'approach', label: 'Подход' },
        { key: 'how', label: 'Как работает' },
        { key: 'note', label: 'Важно' }
      ],
      [
        {
          approach: 'Vault Agent Injector',
          how: 'Mutating webhook добавляет sidecar/init container, который получает secret и рендерит файл в Pod.',
          note: 'Приложение читает secret как файл; нужен annotations и Kubernetes auth.'
        },
        {
          approach: 'Vault CSI Provider',
          how: 'Secret монтируется в Pod через CSI volume.',
          note: 'Удобно для file-based secrets и rotation.'
        },
        {
          approach: 'External Secrets Operator',
          how: 'Operator читает Vault и создает Kubernetes Secret.',
          note: 'Приложение использует обычный Secret, но значение все равно появляется в cluster secret storage.'
        },
        {
          approach: 'App calls Vault API',
          how: 'Приложение само проходит auth и читает secrets через API.',
          note: 'Больше контроля, но код приложения должен понимать Vault и token renewal.'
        },
        {
          approach: 'Init container',
          how: 'Init получает secret перед стартом приложения.',
          note: 'Просто, но runtime rotation сложнее.'
        }
      ]
    ),

    dataTable(
      'Production checklist Vault',
      [
        { key: 'area', label: 'Область' },
        { key: 'required', label: 'Что должно быть' },
        { key: 'risk', label: 'Что будет без этого' }
      ],
      [
        {
          area: 'HA',
          required: 'Несколько Vault nodes, health checks, понятный active/standby режим.',
          risk: 'Падение одного node ломает выдачу secrets.'
        },
        {
          area: 'Storage',
          required: 'Надежный backend, backup, restore test, encryption, versioning где применимо.',
          risk: 'Потеря state Vault или невозможность восстановления.'
        },
        {
          area: 'Unseal',
          required: 'Безопасное хранение unseal/recovery keys или auto-unseal.',
          risk: 'Vault не получится открыть после рестарта.'
        },
        {
          area: 'Audit',
          required: 'Включенный audit device и доставка logs в централизованное хранилище.',
          risk: 'Невозможно понять, кто читал секрет.'
        },
        {
          area: 'Policies',
          required: 'Least privilege, отдельные policies по сервисам и окружениям.',
          risk: 'Утечка одного token дает доступ ко всем secrets.'
        },
        {
          area: 'Auth',
          required: 'OIDC/LDAP для людей, Kubernetes/AppRole/JWT для приложений.',
          risk: 'Долгоживущие ручные tokens расползаются по серверам и CI.'
        },
        {
          area: 'Rotation',
          required: 'Процесс смены secrets, короткие TTL, dynamic secrets где возможно.',
          risk: 'Утекший пароль живет годами.'
        },
        {
          area: 'Monitoring',
          required: 'Sealed status, request rate, errors, storage, leadership, token/lease anomalies.',
          risk: 'Проблема обнаруживается только после падения приложений.'
        },
        {
          area: 'Runbook',
          required: 'Инструкции для unseal, revoke, rotation, restore, incident response.',
          risk: 'В аварии команда импровизирует с root token.'
        }
      ]
    ),

    table('Команды Vault', [
      {
        command: 'vault status',
        meaning: 'Показывает initialized/sealed status, HA mode и версию Vault.',
        example: 'Первая проверка состояния Vault.',
        note: 'Vault status',
        result: 'Key             Value\n---             -----\nSeal Type       shamir\nInitialized     true\nSealed          false\nHA Enabled      true\nHA Mode         active'
      },
      {
        command: 'vault operator init',
        meaning: 'Инициализирует новый Vault и создает unseal keys/recovery keys.',
        example: 'Первичный bootstrap нового Vault cluster.',
        note: 'Init',
        result: 'Unseal Key 1: ***\nUnseal Key 2: ***\nUnseal Key 3: ***\nInitial Root Token: ***'
      },
      {
        command: 'vault operator unseal',
        meaning: 'Ввод unseal key для открытия Vault после старта.',
        example: 'Vault перезапущен и находится в sealed state.',
        note: 'Unseal',
        result: 'Sealed: false'
      },
      {
        command: 'vault secrets list',
        meaning: 'Список включенных secret engines.',
        example: 'Проверка, где хранятся или генерируются secrets.',
        note: 'Secret engines',
        result: 'Path          Type\n----          ----\nsecret/       kv\ndatabase/     database\npki/          pki\ntransit/      transit'
      },
      {
        command: 'vault secrets enable -path=secret kv-v2',
        meaning: 'Включает KV v2 secret engine на path secret.',
        example: 'Подготовка хранилища статических secrets.',
        note: 'Enable KV',
        result: 'Success! Enabled the kv-v2 secrets engine at: secret/'
      },
      {
        command: 'vault kv put secret/app/prod/api DB_USER=api DB_PASSWORD=secret',
        meaning: 'Записывает secret в KV v2.',
        example: 'Сохранение секрета приложения.',
        note: 'KV write',
        result: '====== Secret Path ======\nsecret/data/app/prod/api\n======= Metadata =======\nversion  1'
      },
      {
        command: 'vault kv get secret/app/prod/api',
        meaning: 'Читает secret из KV.',
        example: 'Проверка значения с нужной policy.',
        note: 'KV read',
        result: '====== Data ======\nDB_USER      api\nDB_PASSWORD  ***'
      },
      {
        command: 'vault kv metadata get secret/app/prod/api',
        meaning: 'Показывает metadata и версии KV v2 secret.',
        example: 'Проверка истории изменения секрета.',
        note: 'KV metadata',
        result: 'created_time     2026-07-26T13:20:00Z\ncurrent_version  3\noldest_version   1'
      },
      {
        command: 'vault policy read app-prod-api',
        meaning: 'Показывает policy.',
        example: 'Review прав приложения.',
        note: 'Policy read',
        result: 'path "secret/data/app/prod/api" {\n  capabilities = ["read"]\n}'
      },
      {
        command: 'vault policy write app-prod-api app-prod-api.hcl',
        meaning: 'Создает или обновляет policy из файла.',
        example: 'Выдача least privilege для сервиса.',
        note: 'Policy write',
        result: 'Success! Uploaded policy: app-prod-api'
      },
      {
        command: 'vault auth list',
        meaning: 'Список включенных auth methods.',
        example: 'Проверка доступных способов логина.',
        note: 'Auth list',
        result: 'Path            Type\n----            ----\ntoken/          token\nkubernetes/     kubernetes\napprole/        approle\noidc/           oidc'
      },
      {
        command: 'vault token lookup',
        meaning: 'TTL, policies и metadata текущего token.',
        example: 'Диагностика истекшего или неправильного token.',
        note: 'Token lookup',
        result: 'ttl          42m\nrenewable    true\npolicies     [default app-prod-api]'
      },
      {
        command: 'vault token renew',
        meaning: 'Продлевает renewable token.',
        example: 'Поддержание token для долгоживущего agent-а.',
        note: 'Token renew',
        result: 'Key                  Value\n---                  -----\ntoken_duration       1h\ntoken_renewable      true'
      },
      {
        command: 'vault token revoke s.XYZ',
        meaning: 'Отзывает token и связанные leases.',
        example: 'Инцидент, увольнение, утечка token или завершение временного доступа.',
        note: 'Token revoke',
        result: 'Success! Revoked token (if it existed)'
      },
      {
        command: 'vault lease list database/creds/readonly',
        meaning: 'Список активных leases для dynamic database credentials.',
        example: 'Проверка временных доступов к базе.',
        note: 'Leases',
        result: 'Keys\n----\n2f6a0d8e-4e7c-1b31-8a7f-2f661a0c1f36'
      },
      {
        command: 'vault lease revoke database/creds/readonly/2f6a0d8e',
        meaning: 'Отзывает конкретный dynamic secret lease.',
        example: 'Закрытие временного доступа до истечения TTL.',
        note: 'Lease revoke',
        result: 'All revocation operations queued successfully!'
      },
      {
        command: 'vault audit enable file file_path=/vault/logs/audit.log',
        meaning: 'Включает audit log в файл.',
        example: 'Production Vault должен писать audit events.',
        note: 'Audit',
        result: 'Success! Enabled the file audit device at: file/'
      },
      {
        command: 'vault auth enable kubernetes',
        meaning: 'Включает Kubernetes auth method.',
        example: 'Подключение Pod-ов к Vault по ServiceAccount.',
        note: 'Kubernetes auth',
        result: 'Success! Enabled kubernetes auth method at: kubernetes/'
      }
    ]),

    code(
      'Policy: чтение только своего KV path',
      `path "secret/data/app/prod/api" {
  capabilities = ["read"]
}

path "secret/metadata/app/prod/api" {
  capabilities = ["read", "list"]
}`
    ),

    code(
      'Policy: read/write для CI на dev path',
      `path "secret/data/app/dev/*" {
  capabilities = ["create", "read", "update", "delete"]
}

path "secret/metadata/app/dev/*" {
  capabilities = ["read", "list", "delete"]
}`
    ),

    code(
      'AppRole: пример настройки роли',
      `vault auth enable approle

vault write auth/approle/role/api-prod \\
  token_policies="app-prod-api" \\
  token_ttl="30m" \\
  token_max_ttl="2h" \\
  secret_id_ttl="10m" \\
  secret_id_num_uses=1

vault read auth/approle/role/api-prod/role-id
vault write -f auth/approle/role/api-prod/secret-id`
    ),

    code(
      'Kubernetes auth: role для ServiceAccount',
      `vault auth enable kubernetes

vault write auth/kubernetes/config \\
  kubernetes_host="https://kubernetes.default.svc"

vault write auth/kubernetes/role/api-prod \\
  bound_service_account_names=api \\
  bound_service_account_namespaces=app \\
  policies=app-prod-api \\
  ttl=1h`
    ),

    code(
      'Vault Agent Injector: annotations Pod-а',
      `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  template:
    metadata:
      annotations:
        vault.hashicorp.com/agent-inject: "true"
        vault.hashicorp.com/role: "api-prod"
        vault.hashicorp.com/agent-inject-secret-config.env: "secret/data/app/prod/api"
        vault.hashicorp.com/agent-inject-template-config.env: |
          {{- with secret "secret/data/app/prod/api" -}}
          DB_USER={{ .Data.data.DB_USER }}
          DB_PASSWORD={{ .Data.data.DB_PASSWORD }}
          {{- end }}
    spec:
      serviceAccountName: api
      containers:
        - name: api
          image: registry.example.com/api:1.4.1`
    ),

    code(
      'Database engine: PostgreSQL dynamic credentials',
      `vault secrets enable database

vault write database/config/postgres \\
  plugin_name=postgresql-database-plugin \\
  allowed_roles="readonly" \\
  connection_url="postgresql://{{username}}:{{password}}@postgres.internal:5432/app?sslmode=disable" \\
  username="vault_admin" \\
  password="admin-password"

vault write database/roles/readonly \\
  db_name=postgres \\
  creation_statements="CREATE ROLE \\"{{name}}\\" WITH LOGIN PASSWORD '{{password}}' VALID UNTIL '{{expiration}}'; GRANT SELECT ON ALL TABLES IN SCHEMA public TO \\"{{name}}\\";" \\
  default_ttl="1h" \\
  max_ttl="24h"

vault read database/creds/readonly`
    ),

    code(
      'Transit engine: encrypt/decrypt без выдачи ключа',
      `vault secrets enable transit
vault write -f transit/keys/payments

vault write transit/encrypt/payments plaintext=$(base64 <<< "card-token")
vault write transit/decrypt/payments ciphertext="vault:v1:..."`,
    ),

    code(
      'SOPS + Vault: идея использования',
      `# В Git хранится зашифрованный файл.
secrets.enc.yaml

# Расшифровка выполняется только у процесса с доступом к Vault transit key.
sops --decrypt secrets.enc.yaml`
    ),

    practiceGuide('Практика Vault от А до Я', [
      {
        title: 'Поднять учебный Vault и понять seal/unseal',
        goal: 'Понять базовый жизненный цикл Vault: init, unseal, login, status.',
        steps: [
          {
            title: 'Запуск dev или test instance',
            text: 'Для локального знакомства подходит dev mode, но production так не запускается. Dev mode хранит данные небезопасно и использует root token для удобства практики.',
            commands: ['vault server -dev']
          },
          {
            title: 'Переменные окружения',
            text: 'CLI должен знать адрес Vault и token. В учебном режиме используется dev root token, в реальной среде root token не применяется для обычных операций.',
            commands: ['vault status', 'vault token lookup']
          },
          {
            title: 'Init и unseal как концепция',
            text: 'На реальном Vault выполняется operator init, затем unseal несколькими ключами или auto-unseal. Unseal keys хранятся отдельно от сервера и не попадают в Git, ticket или общий чат.',
          },
          {
            title: 'Проверка состояния',
            text: 'vault status должен показывать Initialized=true и Sealed=false. Если Sealed=true, чтение secrets не будет работать.',
            commands: ['vault status']
          }
        ],
        check: 'Итог: понятна разница между dev mode, initialized, sealed, unsealed и root token.'
      },
      {
        title: 'Завести KV v2 секрет для приложения',
        goal: 'Статический секрет хранится централизованно и читается только нужной policy.',
        steps: [
          {
            title: 'Secret engine',
            text: 'Включить KV v2 на отдельном path. Для приложений удобно разделять paths по app/env/component: secret/app/prod/api.',
            commands: ['vault secrets enable -path=secret kv-v2']
          },
          {
            title: 'Запись секрета',
            text: 'Записать значения для приложения. В реальной работе значение приходит из secret generation/rotation процесса, а не копируется из старого README.',
            commands: ['vault kv put secret/app/prod/api DB_USER=api DB_PASSWORD=secret']
          },
          {
            title: 'Policy',
            text: 'Создать policy, которая разрешает read только на secret/data/app/prod/api и при необходимости list/read metadata.',
            commands: ['vault policy write app-prod-api app-prod-api.hcl']
          },
          {
            title: 'Проверка запрета',
            text: 'Проверить, что token приложения читает свой path и не читает соседние secret/app/prod/admin или secret/app/dev/api.',
            result: 'Свой path доступен, чужие paths получают permission denied.'
          }
        ],
        check: 'Итог: секрет не лежит в Git, доступ ограничен policy, чтение видно в audit log.'
      },
      {
        title: 'Настроить AppRole для сервиса вне Kubernetes',
        goal: 'Machine-to-machine доступ без ручного долгоживущего token.',
        steps: [
          {
            title: 'Auth method',
            text: 'Включить approle auth method. AppRole подходит для VM, systemd services, legacy deployments и automation вне Kubernetes.',
            commands: ['vault auth enable approle']
          },
          {
            title: 'Role',
            text: 'Создать role с policy приложения, коротким token_ttl, max_ttl, secret_id_ttl и ограниченным числом использований SecretID.',
          },
          {
            title: 'RoleID и SecretID',
            text: 'RoleID можно считать менее чувствительным, SecretID - чувствительный. SecretID доставляется через защищенный канал или bootstrap-процесс.',
            commands: ['vault read auth/approle/role/api-prod/role-id', 'vault write -f auth/approle/role/api-prod/secret-id']
          },
          {
            title: 'Login',
            text: 'Сервис отправляет RoleID и SecretID, получает client token и читает только разрешенные secrets.',
          },
          {
            title: 'Отзыв доступа',
            text: 'При компрометации отзывается SecretID, token или вся role. Audit log показывает использования.',
            result: 'Сервис получает короткоживущий token и не хранит root/admin token.'
          }
        ],
        check: 'Итог: приложение вне Kubernetes проходит auth через AppRole и получает минимальные права.'
      },
      {
        title: 'Подключить Kubernetes auth',
        goal: 'Pod получает Vault token по ServiceAccount и policy.',
        steps: [
          {
            title: 'ServiceAccount',
            text: 'Создать ServiceAccount для приложения. Не использовать default ServiceAccount для всех сервисов.',
            commands: ['kubectl create serviceaccount api -n app']
          },
          {
            title: 'Kubernetes auth config',
            text: 'Включить kubernetes auth и настроить доступ Vault к Kubernetes API для проверки ServiceAccount JWT.',
            commands: ['vault auth enable kubernetes']
          },
          {
            title: 'Vault role',
            text: 'Создать role, привязанную к конкретному ServiceAccount и namespace. Role выдает policy только для секретов этого приложения.',
          },
          {
            title: 'Pod integration',
            text: 'Выбрать способ доставки secret: Agent Injector, CSI driver, External Secrets Operator или прямой API. Для старта удобен Agent Injector.',
          },
          {
            title: 'Проверка',
            text: 'Pod должен получить secret, а Pod с другим ServiceAccount не должен получить этот доступ.',
            result: 'ServiceAccount api в namespace app читает secret/app/prod/api, остальные ServiceAccount получают permission denied.'
          }
        ],
        check: 'Итог: Kubernetes workload получает secret без открытого значения в manifest.'
      },
      {
        title: 'Выдать dynamic PostgreSQL credentials',
        goal: 'Временный database user вместо вечного пароля в конфиге.',
        steps: [
          {
            title: 'Database engine',
            text: 'Включить database secrets engine. Vault должен иметь admin-подключение, достаточное для создания и удаления временных users.',
            commands: ['vault secrets enable database']
          },
          {
            title: 'Connection config',
            text: 'Настроить database/config/postgres с connection_url и allowed_roles. Admin password хранится внутри Vault, доступ к config ограничивается.',
          },
          {
            title: 'Role',
            text: 'Создать role readonly или app-role с creation_statements и revocation_statements. SQL должен выдавать минимальные права.',
          },
          {
            title: 'TTL',
            text: 'Задать default_ttl и max_ttl. Чем короче TTL, тем меньше ущерб от утечки, но тем важнее renew или повторное получение credentials.',
          },
          {
            title: 'Проверка выдачи',
            text: 'Получить credentials через vault read database/creds/readonly и подключиться к PostgreSQL.',
            commands: ['vault read database/creds/readonly', 'psql postgresql://v-token-user:password@postgres.internal:5432/app']
          },
          {
            title: 'Проверка revoke',
            text: 'Отозвать lease и убедиться, что временный user больше не подключается.',
            result: 'После revoke подключение временным user-ом завершается ошибкой authentication failed.'
          }
        ],
        check: 'Итог: база использует временные credentials, которые Vault может отозвать.'
      },
      {
        title: 'Настроить Transit encryption',
        goal: 'Ключ шифрования не покидает Vault, приложение вызывает encrypt/decrypt через API.',
        steps: [
          {
            title: 'Engine',
            text: 'Включить transit engine и создать key для конкретного домена, например payments или documents.',
            commands: ['vault secrets enable transit', 'vault write -f transit/keys/payments']
          },
          {
            title: 'Policy',
            text: 'Приложению выдать только encrypt/decrypt на конкретный key. Администрирование keys остается у ограниченной группы.',
          },
          {
            title: 'Encrypt',
            text: 'Передать base64 plaintext в transit/encrypt/key и получить ciphertext формата vault:v1:...',
          },
          {
            title: 'Decrypt',
            text: 'Передать ciphertext в transit/decrypt/key и получить plaintext. В логах приложения не должно быть открытого plaintext.',
          },
          {
            title: 'Rotation',
            text: 'Transit key можно ротировать. Старые ciphertext остаются расшифровываемыми, если key versions доступны.',
            result: 'Приложение шифрует данные, не получая key material.'
          }
        ],
        check: 'Итог: encryption key управляется Vault, а не хранится в приложении.'
      },
      {
        title: 'Включить audit logs и проверить доступ',
        goal: 'Понимать, кто и когда обращался к secrets.',
        steps: [
          {
            title: 'Audit device',
            text: 'Включить audit log. Для production logs отправляются в централизованное хранилище с ограниченным доступом.',
            commands: ['vault audit enable file file_path=/vault/logs/audit.log']
          },
          {
            title: 'Тестовый запрос',
            text: 'Прочитать secret обычным application token и убедиться, что событие попало в audit log.',
            commands: ['vault kv get secret/app/prod/api']
          },
          {
            title: 'Разбор события',
            text: 'В audit event важны auth method, entity, path, operation, error, request id и metadata. Значения secrets должны быть замаскированы.',
          },
          {
            title: 'Alerting',
            text: 'Добавить алерты на permission denied spike, root token usage, disable audit, unusual paths и массовые чтения secrets.',
            result: 'Любое чтение secret можно связать с identity и временем.'
          }
        ],
        check: 'Итог: доступ к secrets не остается невидимым.'
      },
      {
        title: 'Провести rotation статического секрета',
        goal: 'Смена пароля без хаотичного ручного обновления приложений.',
        steps: [
          {
            title: 'План зависимости',
            text: 'Определить, какие приложения используют secret, где он читается и можно ли обновить его без рестарта.',
          },
          {
            title: 'Новое значение',
            text: 'Создать новый пароль/API token на стороне целевой системы. Старое значение временно оставить действующим, если нужен плавный переход.',
          },
          {
            title: 'Обновление Vault',
            text: 'Записать новую версию KV v2 secret. Versioning позволит увидеть историю и откатить ошибку.',
            commands: ['vault kv put secret/app/prod/api DB_PASSWORD=new-secret']
          },
          {
            title: 'Rollout',
            text: 'Обновить приложения: restart deployment, reload config или дождаться agent/template refresh, в зависимости от способа доставки secrets.',
          },
          {
            title: 'Отключение старого секрета',
            text: 'После проверки приложения отозвать старый пароль/API token в целевой системе.',
            result: 'Приложение работает с новым secret, старое значение больше не действительно.'
          }
        ],
        check: 'Итог: secret сменен контролируемо, без раскрытия в Git и без неизвестных потребителей.'
      },
      {
        title: 'Разобрать ошибку permission denied',
        goal: 'Быстро найти, почему приложение не получает secret.',
        steps: [
          {
            title: 'Path',
            text: 'Проверить точный path. Для KV v2 в policies используется secret/data/..., а для list metadata используется secret/metadata/....'
          },
          {
            title: 'Token',
            text: 'Посмотреть token lookup: TTL, policies, entity, renewable. Token мог истечь или получить не ту policy.',
            commands: ['vault token lookup']
          },
          {
            title: 'Policy',
            text: 'Прочитать policy и проверить capabilities. Для чтения нужен read на точный path.',
            commands: ['vault policy read app-prod-api']
          },
          {
            title: 'Auth role',
            text: 'Для Kubernetes auth проверить bound_service_account_names и bound_service_account_namespaces. Для AppRole проверить role, SecretID TTL и uses.',
          },
          {
            title: 'Audit',
            text: 'По audit log найти request и увидеть, какой path и какая identity получили permission denied.',
            result: 'Причина найдена: неверный path, policy, token TTL, auth role или namespace/serviceAccount mismatch.'
          }
        ],
        check: 'Итог: доступ исправляется точечно, без выдачи широкой policy.'
      },
      {
        title: 'Подготовить Vault к production',
        goal: 'Минимальный checklist безопасной эксплуатации.',
        steps: [
          {
            title: 'HA и storage',
            text: 'Настроить HA, надежный storage backend, backup и restore test. Проверять не только backup, но и восстановление.'
          },
          {
            title: 'Unseal и recovery',
            text: 'Организовать безопасное хранение unseal/recovery keys или auto-unseal через KMS/HSM. Один человек не должен иметь весь контроль.'
          },
          {
            title: 'Auth и policies',
            text: 'Для людей - OIDC/LDAP и группы. Для workloads - Kubernetes/AppRole/JWT/cloud auth. Policies по сервисам и окружениям, без общего read all.'
          },
          {
            title: 'Audit и monitoring',
            text: 'Включить audit logs, метрики и алерты на sealed status, request errors, storage issues, root token usage, lease anomalies и audit disable.'
          },
          {
            title: 'Runbooks',
            text: 'Описать unseal, token revoke, secret rotation, DB dynamic credentials, restore, incident response и действия при недоступности Vault.',
            result: 'Vault имеет HA, audit, least privilege, backup/restore, monitoring и понятные аварийные процедуры.'
          }
        ],
        check: 'Итог: Vault готов к реальной эксплуатации, а не только хранит пару паролей.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Что такое Vault?',
        text: 'Vault - система управления secrets. Она хранит, выдает, ротирует и отзывает секреты, применяет policies, поддерживает auth methods, TTL, dynamic secrets и audit logs. Vault нужен, чтобы секреты не жили в коде, образах, открытых manifests и случайных файлах.'
      },
      {
        title: 'Чем Vault отличается от .env файла?',
        text: '.env файл обычно лежит рядом с приложением, плохо аудируется и часто копируется между людьми и серверами. Vault централизует доступ, задает policies, пишет audit logs, поддерживает TTL, rotation и dynamic secrets. Он снижает ущерб от утечки и упрощает отзыв доступа.'
      },
      {
        title: 'Что такое secret engine?',
        text: 'Secret engine - механизм Vault для работы с определенным типом secrets. KV хранит статические secrets, database генерирует временных пользователей БД, PKI выпускает сертификаты, transit шифрует данные без выдачи ключа наружу.'
      },
      {
        title: 'Что такое KV v2?',
        text: 'KV v2 - версионированное key-value хранилище. Оно поддерживает versions, metadata, soft delete и destroy. В policies для KV v2 важно различать пути secret/data/... для данных и secret/metadata/... для metadata/list.'
      },
      {
        title: 'Что такое policy?',
        text: 'Policy описывает доступ к paths через capabilities: read, list, create, update, delete, destroy, sudo. Это основа least privilege: приложение получает доступ только к своим secrets, а не ко всему Vault.'
      },
      {
        title: 'Что такое auth method?',
        text: 'Auth method определяет, как клиент доказывает identity. Люди обычно входят через OIDC/LDAP, приложения вне Kubernetes - через AppRole/JWT/cloud IAM, Pod-ы - через Kubernetes auth. После auth Vault выдает token с policies.'
      },
      {
        title: 'Что такое token в Vault?',
        text: 'Token - credential, который используется для запросов к Vault. У него есть TTL, policies, metadata, renewable flag и accessor. Token должен быть короткоживущим и ограниченным по правам.'
      },
      {
        title: 'Почему root token опасен?',
        text: 'Root token имеет почти неограниченные права. Его используют только для bootstrap или аварийных операций, затем хранят отдельно и не применяют в приложениях, CI/CD или повседневной работе.'
      },
      {
        title: 'Что значит Vault sealed?',
        text: 'Sealed означает, что Vault не может расшифровать storage и обслуживать secrets. После старта Vault нужно unseal через unseal keys или auto-unseal. Если Vault sealed, приложения не смогут получить secrets.'
      },
      {
        title: 'Что такое unseal keys?',
        text: 'Unseal keys используются для восстановления доступа к master key после старта Vault. Обычно используется разделение ключей: несколько частей у разных ответственных людей. Это защищает от единоличного контроля и потери доступа.'
      },
      {
        title: 'Что такое auto-unseal?',
        text: 'Auto-unseal использует внешний KMS/HSM/cloud key management для автоматического открытия Vault после рестарта. Это снижает ручную операционную нагрузку, но добавляет зависимость от внешнего key service.'
      },
      {
        title: 'Что такое dynamic secrets?',
        text: 'Dynamic secrets создаются на время и имеют lease/TTL. Например, Vault создает временного PostgreSQL user, выдает credentials приложению и позже отзывает их. Утекший dynamic secret живет меньше, чем статический пароль.'
      },
      {
        title: 'Что такое lease?',
        text: 'Lease - срок действия token или dynamic secret. Lease можно renew или revoke. Для database credentials revoke должен удалять или блокировать временного пользователя в базе.'
      },
      {
        title: 'Что такое rotation?',
        text: 'Rotation - смена секрета по расписанию или после инцидента. Хорошая rotation включает создание нового значения, обновление Vault, rollout потребителей, проверку работы и отзыв старого значения.'
      },
      {
        title: 'Что такое Transit engine?',
        text: 'Transit engine предоставляет encryption/signing через API. Ключ не покидает Vault, приложение отправляет plaintext/ciphertext и получает результат операции. Это удобно для централизованного управления encryption keys.'
      },
      {
        title: 'Что такое PKI engine?',
        text: 'PKI engine выпускает certificates и управляет CA/roles/TTL. Он полезен для mTLS, внутренних сервисных сертификатов и short-lived certificates вместо долгоживущих ручных certs.'
      },
      {
        title: 'Как Vault работает с Kubernetes?',
        text: 'Чаще всего через Kubernetes auth: Vault проверяет ServiceAccount JWT Pod-а и выдает token с policy. Дальше secret доставляется через Vault Agent Injector, CSI driver, External Secrets Operator или прямой API вызов из приложения.'
      },
      {
        title: 'Что такое Vault Agent?',
        text: 'Vault Agent выполняет auto-auth, renew token, получает secrets и рендерит templates на диск. Это позволяет приложению читать готовый файл с secrets, не реализуя Vault API внутри своего кода.'
      },
      {
        title: 'Что такое External Secrets Operator?',
        text: 'External Secrets Operator читает secrets из Vault или другого secret manager и создает Kubernetes Secret. Это удобно для совместимости с приложениями, но итоговое значение появляется в Kubernetes Secret storage, поэтому нужны encryption at rest и RBAC.'
      },
      {
        title: 'Почему Kubernetes Secret в base64 не безопасен?',
        text: 'Base64 легко декодируется и не является шифрованием. Kubernetes Secrets требуют RBAC, encryption at rest, ограничения доступа к etcd backups и осторожности с выводом через kubectl/logs.'
      },
      {
        title: 'Зачем нужны audit logs Vault?',
        text: 'Audit logs показывают, кто обращался к каким paths и с каким результатом. Они нужны для расследования, compliance, поиска лишних доступов и контроля root/admin операций.'
      },
      {
        title: 'Что мониторить в Vault?',
        text: 'Sealed status, leader/standby status, request rate, error rate, latency, storage health, audit device status, token/lease counts, failed auth, permission denied spike, root token usage и replication status, если используется.'
      },
      {
        title: 'Что делать при утечке token?',
        text: 'Найти token accessor или identity в audit logs, отозвать token и связанные leases, проверить, какие paths читались, провести rotation затронутых secrets, закрыть причину утечки и добавить detection, если его не было.'
      },
      {
        title: 'Какие ошибки чаще всего встречаются с Vault?',
        text: 'Root token в CI, слишком широкие policies, secrets в Git, отсутствие audit logs, долгоживущие tokens, отсутствие rotation, общий path для всех окружений, неверные KV v2 policy paths, отсутствие backup/restore test и непонятный процесс unseal.'
      },
      {
        title: 'Как объяснить Vault на собеседовании?',
        text: 'Vault - централизованный secret management. Он решает хранение, доступ, аудит, TTL, rotation и dynamic secrets. Для приложений важны auth method, policy и способ доставки secret. Для эксплуатации важны HA, seal/unseal, storage, audit, backup, monitoring и incident response.'
      }
    ])
  ]
}
