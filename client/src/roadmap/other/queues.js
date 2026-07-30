import { callout, code, dataTable, list, paragraph, practiceGuide, table } from '../helpers'

export default {
  id: 'other-queues',
  title: 'Очереди сообщений',
  summary: 'Асинхронная обработка, Kafka, RabbitMQ, Redis Streams, retry, DLQ, lag и идемпотентность.',
  blocks: [
    paragraph(
      'Зачем DevOps-у очереди сообщений',
      'Очереди сообщений особенно важны в микросервисных системах. Они развязывают сервисы во времени: один сервис публикует событие или задачу, другой обрабатывает позже. Это помогает переживать пики нагрузки, временную недоступность зависимостей, долгие фоновые операции, интеграции с внешними API и повторные попытки без потери данных.'
    ),

    callout(
      'Главная идея',
      'Очередь не делает систему автоматически надежной. Надежность появляется только вместе с retry, DLQ, идемпотентностью, мониторингом lag/backlog, лимитами, понятной схемой сообщений и регулярной проверкой, что сообщения действительно доходят до обработчиков.',
      'warning'
    ),

    list('Оглавление очередей', [
      {
        title: 'Producer',
        text: 'Producer создает сообщение и публикует его в broker. Обычно producer не должен знать, какой именно consumer обработает сообщение. Важно задавать message id, correlation id, timestamp, schema version и полезную бизнес-нагрузку без лишних персональных данных.'
      },
      {
        title: 'Broker',
        text: 'Broker принимает, хранит и доставляет сообщения. В RabbitMQ broker управляет exchanges, queues и routing. В Kafka broker хранит partitions топиков как распределенный commit log. Для DevOps важны ресурсы брокера, диск, сеть, репликация, retention, мониторинг и backup метаданных.'
      },
      {
        title: 'Consumer',
        text: 'Consumer читает сообщение и выполняет работу: отправка письма, обработка платежа, генерация отчета, синхронизация данных, вызов внешнего API. Consumer обязан корректно переживать повторную доставку, частичную ошибку и рестарт процесса.'
      },
      {
        title: 'Queue',
        text: 'Queue обычно означает очередь задач, где одно сообщение обрабатывает один consumer из группы. Подходит для фоновых задач, email, webhooks, обработки файлов, resize изображений, интеграций и любого сценария work queue.'
      },
      {
        title: 'Topic',
        text: 'Topic чаще используется для publish/subscribe и event streaming. Одно событие может независимо прочитать несколько consumer groups: billing, analytics, notifications, audit. В Kafka topic разделяется на partitions.'
      },
      {
        title: 'Exchange и routing key',
        text: 'В RabbitMQ producer обычно отправляет сообщение в exchange, а exchange по routing key и bindings решает, в какую queue положить сообщение. Основные типы exchange: direct, topic, fanout и headers.'
      },
      {
        title: 'Partition',
        text: 'В Kafka partition - это упорядоченная часть topic. Порядок гарантируется внутри одной partition, но не между разными partitions. Key сообщения определяет, в какую partition оно попадет, поэтому key влияет на ordering и распределение нагрузки.'
      },
      {
        title: 'Offset',
        text: 'Offset - позиция сообщения внутри Kafka partition. Consumer group хранит, до какого offset она дошла. По offset можно понять lag, переобработать старые события или восстановить consumer после сбоя.'
      },
      {
        title: 'Acknowledgement',
        text: 'Ack подтверждает успешную обработку. Если ack не отправлен, broker может доставить сообщение повторно. Поэтому сообщение считается обработанным только после успешного бизнес-действия и фиксации состояния.'
      },
      {
        title: 'Retry',
        text: 'Retry нужен для временных ошибок: timeout, сетевой сбой, недоступный API, временная блокировка базы. У retry должен быть лимит попыток, backoff, jitter и понятная метрика. Бесконечный retry превращает временную ошибку в постоянный шум.'
      },
      {
        title: 'Dead Letter Queue',
        text: 'DLQ хранит сообщения, которые не получилось обработать после лимита попыток или из-за неправильного формата. Это диагностическое место: по DLQ видно, какие payload ломают consumer, какой exception возник и нужна ли ручная переобработка.'
      },
      {
        title: 'Consumer group',
        text: 'Consumer group позволяет нескольким consumer-ам совместно читать поток. В Kafka одна partition назначается только одному consumer-у внутри одной group, поэтому количество partitions ограничивает максимальный параллелизм этой group.'
      },
      {
        title: 'Идемпотентность',
        text: 'Идемпотентный consumer безопасно обрабатывает повторную доставку. Повтор сообщения не должен создать второй платеж, второе письмо или дубль записи. Для этого используются message id, unique constraints, проверка состояния, outbox/inbox и транзакции.'
      },
      {
        title: 'Backpressure',
        text: 'Backpressure возникает, когда producers публикуют быстрее, чем consumers обрабатывают. Очередь растет, latency увеличивается, broker упирается в диск/RAM. Нужны метрики publish rate, consume rate, queue depth, lag и processing time.'
      },
      {
        title: 'Retention',
        text: 'Retention определяет, сколько времени или сколько данных broker хранит. В Kafka retention - нормальная часть модели: события можно перечитать. В RabbitMQ сообщения обычно удаляются после ack, а хранение backlog должно быть контролируемым.'
      },
      {
        title: 'Schema',
        text: 'Сообщения должны иметь стабильную структуру. Для JSON важны version и backward compatibility. В больших системах используют Avro/Protobuf и schema registry, чтобы producer и consumer не ломали друг друга при изменениях.'
      }
    ]),

    dataTable(
      'RabbitMQ и Kafka',
      [
        { key: 'topic', label: 'Пункт' },
        { key: 'rabbit', label: 'RabbitMQ' },
        { key: 'kafka', label: 'Kafka' }
      ],
      [
        {
          topic: 'Основная модель',
          rabbit: 'Message broker: exchange принимает сообщение, routing key направляет его в queue, consumer подтверждает ack.',
          kafka: 'Distributed commit log: producer пишет в topic, topic делится на partitions, consumer group читает offsets.'
        },
        {
          topic: 'Когда подходит',
          rabbit: 'Фоновые задачи, очереди работ, сложный routing, delayed jobs, RPC-like сценарии, простая асинхронная обработка.',
          kafka: 'Event streaming, analytics, audit trail, интеграция микросервисов через события, высокая пропускная способность.'
        },
        {
          topic: 'Что происходит после обработки',
          rabbit: 'После ack сообщение обычно удаляется из queue. Повторное чтение истории не является основной моделью.',
          kafka: 'Сообщение остается в log до retention. Разные consumer groups могут читать один и тот же topic независимо.'
        },
        {
          topic: 'Порядок',
          rabbit: 'Проще сохранить порядок в одной queue с одним consumer. Retry и параллелизм могут изменить фактический порядок обработки.',
          kafka: 'Порядок гарантируется внутри одной partition. Для порядка по пользователю или заказу нужен стабильный message key.'
        },
        {
          topic: 'Масштабирование',
          rabbit: 'Добавление consumers увеличивает обработку queue, но надо учитывать prefetch, ack, нагрузку downstream и размер сообщений.',
          kafka: 'Параллелизм consumer group ограничен количеством partitions. Больше partitions - больше параллелизм, но сложнее эксплуатация.'
        },
        {
          topic: 'Доставка',
          rabbit: 'Ack/nack, requeue, TTL, DLX/DLQ. Частая модель - at-least-once.',
          kafka: 'Commit offsets, retries producer-а, idempotent producer, transactions. Частая модель - at-least-once, exactly-once требует дисциплины.'
        },
        {
          topic: 'Операционные риски',
          rabbit: 'Переполнение queue, нехватка disk/RAM, unacked messages, неправильный prefetch, DLQ без алерта.',
          kafka: 'Consumer lag, under-replicated partitions, offline partitions, ISR shrinking, disk pressure, неверный retention.'
        },
        {
          topic: 'Вопросы',
          rabbit: 'Exchange types, queue, binding, routing key, ack/nack, durable queue, persistent message, DLQ, prefetch.',
          kafka: 'Topic, partition, offset, broker, producer, consumer group, replication factor, retention, lag, rebalance.'
        }
      ]
    ),

    dataTable(
      'Основные инструменты',
      [
        { key: 'tool', label: 'Инструмент' },
        { key: 'role', label: 'Роль' },
        { key: 'notes', label: 'Что знать DevOps-у' }
      ],
      [
        {
          tool: 'RabbitMQ',
          role: 'Классический message broker для очередей задач и routing.',
          notes: 'Exchanges, queues, bindings, routing keys, ack/nack, durable queues, persistent messages, TTL, DLQ, shovel/federation, management UI.'
        },
        {
          tool: 'Kafka',
          role: 'Распределенная платформа потоковой обработки данных.',
          notes: 'Brokers, topics, partitions, offsets, producers, consumers, consumer groups, replication, retention, ISR, rebalance, consumer lag.'
        },
        {
          tool: 'Redis Streams',
          role: 'Потоки сообщений внутри Redis с consumer groups.',
          notes: 'XADD, XREADGROUP, XACK, XPENDING, XCLAIM. Удобно для небольших потоков рядом с Redis, но не замена Kafka для тяжелого event streaming.'
        },
        {
          tool: 'NATS',
          role: 'Легкий broker/pubsub, часто используется для service-to-service событий.',
          notes: 'Subjects, queue groups, JetStream, retention, durable consumers. Полезен там, где нужна простая и быстрая messaging-система.'
        },
        {
          tool: 'Cloud queues',
          role: 'Managed SQS/PubSub/Message Queue/EventBridge-подобные сервисы.',
          notes: 'Меньше ручной эксплуатации, но важны IAM, visibility timeout, DLQ, лимиты, стоимость, observability и vendor lock-in.'
        }
      ]
    ),

    dataTable(
      'Ключевые понятия',
      [
        { key: 'concept', label: 'Понятие' },
        { key: 'meaning', label: 'Смысл' },
        { key: 'risk', label: 'Риск' }
      ],
      [
        {
          concept: 'At-most-once',
          meaning: 'Сообщение может быть доставлено ноль или один раз. Потеря допустима, дублей почти нет.',
          risk: 'Опасно для платежей, заказов и важных бизнес-событий.'
        },
        {
          concept: 'At-least-once',
          meaning: 'Сообщение доставляется минимум один раз. Потери меньше, но возможны дубли.',
          risk: 'Нужна идемпотентность consumer-а.'
        },
        {
          concept: 'Exactly-once',
          meaning: 'Логический результат получается один раз при правильной настройке broker-а, producer-а, consumer-а и storage.',
          risk: 'Нельзя обещать без понимания транзакций, offset commit и внешних side effects.'
        },
        {
          concept: 'Visibility timeout',
          meaning: 'В cloud queues сообщение скрывается на время обработки, затем возвращается, если не было ack/delete.',
          risk: 'Слишком маленький timeout приводит к дублям, слишком большой замедляет retry.'
        },
        {
          concept: 'Prefetch',
          meaning: 'RabbitMQ может выдать consumer-у несколько сообщений до ack.',
          risk: 'Большой prefetch создает перекос нагрузки и много unacked messages.'
        },
        {
          concept: 'Rebalance',
          meaning: 'Kafka перераспределяет partitions между consumers group-ы.',
          risk: 'Во время rebalance обработка может кратко остановиться, а плохие настройки вызывают частые пересборки group.'
        },
        {
          concept: 'Poison message',
          meaning: 'Сообщение, которое стабильно ломает consumer.',
          risk: 'Без DLQ оно может бесконечно возвращаться и блокировать поток.'
        },
        {
          concept: 'Transactional outbox',
          meaning: 'Паттерн, где изменение базы и запись события фиксируются в одной транзакции, а отдельный процесс публикует событие в broker.',
          risk: 'Без outbox можно сохранить заказ, но потерять событие о заказе.'
        }
      ]
    ),

    list('Kafka: что обязательно понимать', [
      {
        title: 'Broker',
        text: 'Kafka broker хранит partitions и обслуживает producer/consumer запросы. Кластер состоит из нескольких brokers. Если broker падает, partitions должны иметь replicas на других brokers.'
      },
      {
        title: 'Topic',
        text: 'Topic - логическая категория событий: orders, payments, user-events. Producer пишет в topic, consumers читают topic. Названия topics лучше делать предсказуемыми и не смешивать разные типы событий в один поток.'
      },
      {
        title: 'Partition',
        text: 'Partition дает параллелизм и порядок внутри себя. Если нужен порядок событий по order_id, именно order_id должен быть key. Тогда все события одного заказа попадают в одну partition.'
      },
      {
        title: 'Offset',
        text: 'Offset - номер позиции сообщения. Consumer group коммитит offset после обработки. Ранний commit может потерять работу, поздний commit может привести к повторной обработке.'
      },
      {
        title: 'Producer',
        text: 'Producer выбирает topic, key, payload и headers. Важные настройки: acks, retries, delivery.timeout.ms, linger.ms, batch.size, compression.type и idempotence.'
      },
      {
        title: 'Consumer',
        text: 'Consumer читает partitions, обрабатывает сообщения и коммитит offset. Важные настройки: group.id, auto.offset.reset, enable.auto.commit, max.poll.records, max.poll.interval.ms и session.timeout.ms.'
      },
      {
        title: 'Consumer group',
        text: 'Consumer group позволяет масштабировать обработку. Если в topic 6 partitions, эффективно работать могут до 6 consumers в одной group. Лишние consumers будут простаивать.'
      },
      {
        title: 'Replication',
        text: 'Replication factor определяет количество копий partition. Leader принимает чтение/запись, followers догоняют leader. Важно следить за under-replicated partitions и ISR.'
      },
      {
        title: 'Retention',
        text: 'Kafka хранит события по времени или размеру, даже если они уже прочитаны. Retention позволяет перечитывать историю, восстанавливать consumers и строить новые обработчики по старым событиям.'
      },
      {
        title: 'Lag',
        text: 'Lag - разница между последним offset в partition и offset, который обработала consumer group. Это один из главных сигналов здоровья Kafka-потребителей.'
      }
    ]),

    list('RabbitMQ: что обязательно понимать', [
      {
        title: 'Exchange',
        text: 'Exchange принимает сообщения от producer-а и маршрутизирует в queues. Direct отправляет по точному routing key, topic - по шаблону, fanout - во все связанные queues, headers - по headers.'
      },
      {
        title: 'Queue',
        text: 'Queue хранит сообщения до обработки. Для важных задач queue должна быть durable, а сообщения persistent. Для отказоустойчивости часто используют quorum queues.'
      },
      {
        title: 'Binding',
        text: 'Binding связывает exchange и queue. Через binding задается routing key или правило, по которому сообщение попадет в конкретную очередь.'
      },
      {
        title: 'Ack и nack',
        text: 'Ack удаляет сообщение после успешной обработки. Nack/reject позволяет вернуть сообщение в queue или отправить в DLQ через dead-letter exchange.'
      },
      {
        title: 'Prefetch',
        text: 'Prefetch ограничивает количество unacked messages у consumer-а. Маленький prefetch дает честное распределение, большой повышает throughput, но может ухудшить балансировку.'
      },
      {
        title: 'TTL',
        text: 'TTL задает срок жизни сообщения или очереди. Часто используется для delayed retry: сообщение попадает в retry queue, ждет TTL и возвращается в основную очередь.'
      },
      {
        title: 'DLX и DLQ',
        text: 'Dead-letter exchange перенаправляет непринятые, просроченные или rejected сообщения в dead-letter queue. DLQ должна мониториться и иметь процедуру разбора.'
      },
      {
        title: 'Management UI',
        text: 'RabbitMQ Management UI показывает queues, rates, consumers, unacked messages, connections, channels и exchanges. Это первое место для ручной диагностики.'
      }
    ]),

    dataTable(
      'Паттерны использования',
      [
        { key: 'pattern', label: 'Паттерн' },
        { key: 'how', label: 'Как работает' },
        { key: 'example', label: 'Пример' }
      ],
      [
        {
          pattern: 'Work queue',
          how: 'Несколько workers забирают задачи из одной queue.',
          example: 'Отправка писем, генерация PDF, обработка изображений, импорт CSV.'
        },
        {
          pattern: 'Publish/Subscribe',
          how: 'Одно событие получают несколько независимых подписчиков.',
          example: 'Заказ создан: billing списывает деньги, analytics пишет событие, notifications отправляет письмо.'
        },
        {
          pattern: 'Event sourcing',
          how: 'Истина хранится как последовательность событий, состояние восстанавливается проигрыванием log.',
          example: 'История изменений счета, audit trail, финансовые операции.'
        },
        {
          pattern: 'Transactional outbox',
          how: 'Приложение пишет бизнес-данные и событие в outbox table одной транзакцией, затем publisher отправляет событие в broker.',
          example: 'Заказ сохранен в PostgreSQL, событие order.created гарантированно будет опубликовано.'
        },
        {
          pattern: 'Saga',
          how: 'Долгий бизнес-процесс разбивается на шаги с компенсирующими действиями.',
          example: 'Бронирование, оплата, выдача товара; при ошибке оплаты бронь отменяется.'
        },
        {
          pattern: 'Delayed retry',
          how: 'Сообщение после ошибки ждет паузу и возвращается в обработку.',
          example: 'Внешний API временно вернул 503, повтор через 1, 5 и 15 минут.'
        },
        {
          pattern: 'Fanout',
          how: 'Одно сообщение рассылается всем очередям-подписчикам.',
          example: 'Событие deploy.finished получают audit, notification и metrics.'
        },
        {
          pattern: 'Request/reply',
          how: 'Producer отправляет запрос и ожидает ответ в reply queue с correlation id.',
          example: 'Асинхронная интеграция со старой системой, где HTTP-связь неудобна.'
        }
      ]
    ),

    dataTable(
      'Что мониторить',
      [
        { key: 'metric', label: 'Метрика' },
        { key: 'meaning', label: 'Что показывает' },
        { key: 'reaction', label: 'Реакция' }
      ],
      [
        {
          metric: 'Queue depth / backlog',
          meaning: 'Сколько сообщений ждет обработки.',
          reaction: 'Рост backlog требует проверки consumers, ошибок обработки и publish rate.'
        },
        {
          metric: 'Consumer lag',
          meaning: 'Насколько consumer group отстает от конца Kafka topic.',
          reaction: 'При росте lag анализировать скорость обработки, partitions, downstream и ресурсы.'
        },
        {
          metric: 'Publish rate',
          meaning: 'Сколько сообщений поступает в broker.',
          reaction: 'Резкий рост может быть нормальным пиком или ошибочным циклом producer-а.'
        },
        {
          metric: 'Consume rate',
          meaning: 'Сколько сообщений обрабатывается.',
          reaction: 'Если consume rate ниже publish rate, backlog будет расти.'
        },
        {
          metric: 'Processing time',
          meaning: 'Сколько времени consumer тратит на одно сообщение.',
          reaction: 'Рост времени часто связан с базой, внешним API, CPU/RAM или блокировками.'
        },
        {
          metric: 'Retry count',
          meaning: 'Сколько повторных попыток происходит.',
          reaction: 'Рост retry сигнализирует о проблеме downstream, данных или релиза consumer-а.'
        },
        {
          metric: 'DLQ size',
          meaning: 'Сколько сообщений ушло в dead letter queue.',
          reaction: 'Любой устойчивый рост DLQ требует разбора payload и причины ошибки.'
        },
        {
          metric: 'Broker disk/RAM',
          meaning: 'Ресурсы брокера.',
          reaction: 'Disk pressure опасен для Kafka и RabbitMQ: возможны остановка записи и потеря доступности.'
        },
        {
          metric: 'Connections / channels',
          meaning: 'Количество подключений и каналов к broker.',
          reaction: 'Аномальный рост может указывать на утечки соединений или циклические reconnect-ы.'
        },
        {
          metric: 'Under-replicated partitions',
          meaning: 'Kafka partitions без полного количества replicas.',
          reaction: 'Проверка brokers, дисков, сети, ISR и восстановления replicas.'
        }
      ]
    ),

    table('Команды и проверки очередей', [
      {
        command: 'rabbitmqctl list_queues name messages consumers',
        meaning: 'Список очередей, backlog и количество consumers.',
        example: 'Диагностика роста очереди и отсутствующих обработчиков.',
        note: 'RabbitMQ queues',
        result: 'name        messages consumers\nemails      128      2\npayments    0        4\nwebhooks    42       1'
      },
      {
        command: 'rabbitmqctl list_queues name messages_ready messages_unacknowledged',
        meaning: 'Разделение сообщений на ожидающие и выданные consumer-ам без ack.',
        example: 'Поиск зависших consumers и слишком большого prefetch.',
        note: 'RabbitMQ unacked',
        result: 'name        messages_ready messages_unacknowledged\nemails      20             108\npayments    0              0'
      },
      {
        command: 'rabbitmqctl list_exchanges name type durable',
        meaning: 'Список exchanges и их типы.',
        example: 'Проверка routing-схемы RabbitMQ.',
        note: 'RabbitMQ exchanges',
        result: 'name                type   durable\namq.direct          direct true\norders.exchange     topic  true\nlogs.fanout         fanout true'
      },
      {
        command: 'rabbitmqctl list_bindings source_name destination_name routing_key',
        meaning: 'Показывает связи exchange -> queue.',
        example: 'Проверка, почему сообщение не попадает в нужную queue.',
        note: 'RabbitMQ bindings',
        result: 'source_name       destination_name routing_key\norders.exchange   payments.queue   order.created\norders.exchange   email.queue      order.*'
      },
      {
        command: 'kafka-topics --bootstrap-server kafka:9092 --list',
        meaning: 'Список Kafka topics.',
        example: 'Первичная проверка доступности Kafka и names topics.',
        note: 'Kafka topics',
        result: 'orders\npayments\nnotifications\naudit-events'
      },
      {
        command: 'kafka-topics --bootstrap-server kafka:9092 --describe --topic orders',
        meaning: 'Описание partitions, leader и replicas topic.',
        example: 'Проверка replication factor, ISR и распределения partitions.',
        note: 'Kafka topic describe',
        result: 'Topic: orders  PartitionCount: 3  ReplicationFactor: 3\nPartition: 0 Leader: 1 Replicas: 1,2,3 Isr: 1,2,3\nPartition: 1 Leader: 2 Replicas: 2,3,1 Isr: 2,3,1'
      },
      {
        command: 'kafka-consumer-groups --bootstrap-server kafka:9092 --describe --group payments',
        meaning: 'Offsets и lag consumer group.',
        example: 'Диагностика отставания consumers.',
        note: 'Kafka lag',
        result: 'TOPIC     PARTITION CURRENT-OFFSET LOG-END-OFFSET LAG\npayments  0         12002          12110          108\npayments  1         9440           9441           1'
      },
      {
        command: 'kafka-console-producer --bootstrap-server kafka:9092 --topic orders',
        meaning: 'Ручная отправка тестового сообщения в topic.',
        example: 'Быстрая проверка producer path.',
        note: 'Kafka produce',
        result: '> {"order_id":"42","event":"order.created"}\n[message written to topic orders]'
      },
      {
        command: 'kafka-console-consumer --bootstrap-server kafka:9092 --topic orders --from-beginning --max-messages 1',
        meaning: 'Ручное чтение сообщения из topic.',
        example: 'Быстрая проверка consumer path.',
        note: 'Kafka consume',
        result: '{"order_id":"42","event":"order.created"}\nProcessed a total of 1 messages'
      },
      {
        command: 'redis-cli XINFO GROUPS events',
        meaning: 'Consumer groups в Redis Streams.',
        example: 'Проверка pending и last-delivered id.',
        note: 'Redis Streams groups',
        result: 'name workers\nconsumers 3\npending 17\nlast-delivered-id 1722010000000-0'
      },
      {
        command: 'redis-cli XPENDING events workers',
        meaning: 'Pending messages в Redis Streams group.',
        example: 'Поиск сообщений, выданных consumer-у, но не подтвержденных через XACK.',
        note: 'Redis Streams pending',
        result: '17\n1722010000000-0\n1722010123000-0\nconsumer-a\n9'
      },
      {
        command: 'kubectl logs deployment/orders-worker -n app --tail=100',
        meaning: 'Логи worker-а, который читает очередь.',
        example: 'Проверка ошибок обработки, retry, timeout и падений consumer-а.',
        note: 'Worker logs',
        result: 'INFO consumed order.created id=42\nINFO payment reserved order_id=42\nINFO ack message id=42'
      }
    ]),

    code(
      'docker-compose: RabbitMQ для локальной практики',
      `services:
  rabbitmq:
    image: rabbitmq:3-management
    container_name: rabbitmq
    ports:
      - "5672:5672"
      - "15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: devops
      RABBITMQ_DEFAULT_PASS: devops
    volumes:
      - rabbitmq-data:/var/lib/rabbitmq

volumes:
  rabbitmq-data:`
    ),

    code(
      'docker-compose: Kafka для локальной практики',
      `services:
  kafka:
    image: bitnami/kafka:latest
    container_name: kafka
    ports:
      - "9092:9092"
    environment:
      KAFKA_CFG_NODE_ID: 1
      KAFKA_CFG_PROCESS_ROLES: broker,controller
      KAFKA_CFG_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      KAFKA_CFG_LISTENERS: PLAINTEXT://:9092,CONTROLLER://:9093
      KAFKA_CFG_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_CFG_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_CFG_AUTO_CREATE_TOPICS_ENABLE: "false"
    volumes:
      - kafka-data:/bitnami/kafka

volumes:
  kafka-data:`
    ),

    code(
      'Пример сообщения с версионированием',
      `{
  "event_id": "b3b1b8c5-7f9d-4e1b-9d3a-2f1a2b3c4d5e",
  "event_type": "order.created",
  "schema_version": 1,
  "occurred_at": "2026-07-26T12:00:00Z",
  "correlation_id": "req-7aa1",
  "payload": {
    "order_id": "42",
    "user_id": "1001",
    "amount": 1590
  }
}`
    ),

    code(
      'Псевдокод идемпотентного consumer-а',
      `begin transaction
  if processed_messages contains event_id:
    commit
    ack message
    return

  apply business action
  insert event_id into processed_messages
commit

ack message`
    ),

    practiceGuide('Практика по очередям сообщений', [
      {
        title: 'Поднять RabbitMQ и отправить задачу',
        goal: 'Полный цикл: broker, queue, producer, consumer, ack и проверка результата.',
        steps: [
          {
            title: 'Локальный broker',
            text: 'Поднять RabbitMQ через docker compose с management UI на 15672 и AMQP портом 5672. Данные хранить в volume, чтобы перезапуск контейнера не удалял очередь.',
            commands: ['docker compose up -d rabbitmq', 'docker ps']
          },
          {
            title: 'Queue и exchange',
            text: 'Создать durable queue для задач, direct или topic exchange и binding. Для учебного сценария достаточно queue emails и routing key email.send.',
            commands: ['rabbitmqctl list_queues name durable', 'rabbitmqctl list_exchanges name type']
          },
          {
            title: 'Producer path',
            text: 'Опубликовать сообщение с event_id, correlation_id и payload. В реальном приложении producer пишет событие после успешного изменения бизнес-состояния.',
            commands: ['rabbitmqadmin publish exchange=amq.default routing_key=emails payload=\'{"event_id":"1","email":"test@example.com"}\'']
          },
          {
            title: 'Consumer path',
            text: 'Запустить worker, прочитать сообщение, выполнить действие и отправить ack только после успешной обработки. При ошибке использовать nack/retry/DLQ, а не молча терять сообщение.',
            commands: ['rabbitmqctl list_queues name messages messages_unacknowledged consumers']
          },
          {
            title: 'Проверка результата',
            text: 'Очередь должна уменьшиться, messages_unacknowledged вернуться к нулю, в логах worker-а должна быть запись об обработке и ack.',
            result: 'messages=0, unacked=0, consumer log содержит ack message id=1.'
          }
        ],
        check: 'Итог: сообщение опубликовано, обработано одним consumer-ом и удалено из queue после ack.'
      },
      {
        title: 'Настроить retry и DLQ в RabbitMQ',
        goal: 'Плохие сообщения не блокируют основную очередь, а попадают в DLQ после понятного числа попыток.',
        steps: [
          {
            title: 'Основная очередь',
            text: 'Для основной queue задать dead-letter exchange. При rejected/nack сообщениях broker сможет перенаправить их в retry или DLQ маршрут.',
            commands: ['rabbitmqctl list_queues name arguments']
          },
          {
            title: 'Retry queue',
            text: 'Создать retry queue с TTL. После истечения TTL сообщение возвращается в основной exchange. Так получается пауза между попытками без sleep внутри worker-а.',
            commands: ['rabbitmqctl list_bindings source_name destination_name routing_key']
          },
          {
            title: 'Лимит попыток',
            text: 'В payload/header хранить retry count или использовать возможности библиотеки. После лимита попыток отправлять сообщение в DLQ с причиной ошибки.',
          },
          {
            title: 'DLQ alert',
            text: 'Добавить алерт на рост DLQ. DLQ без алерта бесполезна: ошибки будут копиться незаметно.',
            result: 'Плохое сообщение после лимита retry оказывается в emails.dlq, хорошее сообщение проходит обработку.'
          }
        ],
        check: 'Итог: временная ошибка повторяется с backoff, постоянная ошибка уходит в DLQ, основная queue продолжает работать.'
      },
      {
        title: 'Поднять Kafka и проверить consumer group',
        goal: 'Понять topic, partition, offset, producer, consumer group и lag на практике.',
        steps: [
          {
            title: 'Локальный Kafka broker',
            text: 'Поднять Kafka через docker compose. Для учебной практики достаточно одного broker-а, но в проде нужен кластер и replication factor больше одного.',
            commands: ['docker compose up -d kafka', 'docker ps']
          },
          {
            title: 'Topic',
            text: 'Создать topic orders с несколькими partitions. Partitions сразу выбираются с запасом под параллелизм consumers.',
            commands: ['kafka-topics --bootstrap-server localhost:9092 --create --topic orders --partitions 3 --replication-factor 1']
          },
          {
            title: 'Producer',
            text: 'Отправить несколько сообщений с ключом order_id. Стабильный key нужен, чтобы события одного заказа попадали в одну partition и сохраняли порядок.',
            commands: ['kafka-console-producer --bootstrap-server localhost:9092 --topic orders --property parse.key=true --property key.separator=:']
          },
          {
            title: 'Consumer group',
            text: 'Запустить consumer с group.id orders-worker. После чтения сообщений посмотреть committed offset и lag.',
            commands: ['kafka-console-consumer --bootstrap-server localhost:9092 --topic orders --group orders-worker --from-beginning', 'kafka-consumer-groups --bootstrap-server localhost:9092 --describe --group orders-worker']
          },
          {
            title: 'Проверка результата',
            text: 'Lag должен уменьшаться при работающем consumer-е. Если producer пишет быстрее, чем consumer читает, lag растет.',
            result: 'CURRENT-OFFSET догоняет LOG-END-OFFSET, LAG стремится к 0.'
          }
        ],
        check: 'Итог: topic создан, сообщения записаны, consumer group прочитала их, lag можно увидеть через CLI.'
      },
      {
        title: 'Разобрать растущий backlog или lag',
        goal: 'Пошаговая диагностика ситуации, когда очередь растет и обработка не успевает.',
        steps: [
          {
            title: 'Размер очереди',
            text: 'Сначала зафиксировать факт: queue depth в RabbitMQ или consumer lag в Kafka. Важно смотреть динамику, а не одно значение.',
            commands: ['rabbitmqctl list_queues name messages consumers', 'kafka-consumer-groups --bootstrap-server kafka:9092 --describe --group app-workers']
          },
          {
            title: 'Consumers',
            text: 'Проверить, что consumers живы, не падают в CrashLoop, подключены к broker, имеют правильные credentials и действительно читают нужную queue/topic.',
            commands: ['kubectl get pods -n app', 'kubectl logs deployment/app-worker -n app --tail=100']
          },
          {
            title: 'Ошибки обработки',
            text: 'Найти, нет ли постоянной ошибки на одном типе payload, timeout во внешнем API, блокировки базы, лимита rate limit или нехватки ресурсов.',
          },
          {
            title: 'Скорость обработки',
            text: 'Сравнить publish rate и consume rate. Если downstream выдерживает, увеличить replicas workers. Если downstream не выдерживает, масштабирование workers только усилит проблему.',
          },
          {
            title: 'DLQ и retry',
            text: 'Проверить, не закрутились ли сообщения в бесконечном retry и не растет ли DLQ. Retry должен быть ограниченным, наблюдаемым и с backoff.',
            result: 'Backlog перестает расти после восстановления consumers или устранения bottleneck.'
          }
        ],
        check: 'Итог: понятна причина роста очереди, восстановлен consume rate и настроен алерт на повторение проблемы.'
      },
      {
        title: 'Спроектировать transactional outbox',
        goal: 'Не терять события между базой приложения и broker-ом.',
        steps: [
          {
            title: 'Outbox table',
            text: 'В базе приложения создать таблицу outbox_events: id, event_type, payload, status, created_at, published_at, attempts, last_error.',
          },
          {
            title: 'Одна транзакция',
            text: 'При бизнес-действии записывать основную сущность и outbox event в одной database transaction. Например, заказ и событие order.created фиксируются вместе.',
          },
          {
            title: 'Publisher worker',
            text: 'Отдельный worker читает новые outbox_events, публикует в broker и помечает событие published. При ошибке увеличивает attempts и пишет last_error.',
          },
          {
            title: 'Идемпотентный consumer',
            text: 'На стороне consumer-а хранить processed event_id или использовать unique constraints. Повторная доставка не должна создавать дубль бизнес-операции.',
          },
          {
            title: 'Мониторинг',
            text: 'Добавить метрики: количество pending outbox events, возраст самого старого pending event, publish errors, DLQ size.',
            result: 'При сбое broker-а бизнес-данные сохраняются, события остаются в outbox и публикуются после восстановления.'
          }
        ],
        check: 'Итог: база и broker больше не расходятся из-за падения приложения между commit и publish.'
      },
      {
        title: 'Подготовить очередь к production',
        goal: 'Проверочный список перед запуском очередей в реальной среде.',
        steps: [
          {
            title: 'Надежность',
            text: 'Включить durable queues/topics, persistent messages, replication, backup конфигурации, мониторинг disk/RAM и понятную политику retention.',
          },
          {
            title: 'Безопасность',
            text: 'Разделить users/service accounts, выдать минимальные права, включить TLS там, где broker доступен по сети, не хранить пароли в коде.',
          },
          {
            title: 'Наблюдаемость',
            text: 'Добавить dashboards и alerts для backlog/lag, error rate, retry count, DLQ, broker availability, disk/RAM, connection count.',
          },
          {
            title: 'Runbook',
            text: 'Описать действия при росте lag, падении broker-а, переполнении диска, росте DLQ, ошибке schema и необходимости replay.',
          },
          {
            title: 'Нагрузочная проверка',
            text: 'Проверить publish rate, consume rate, размер сообщений, задержку обработки, поведение при рестарте broker-а и consumer-а.',
            result: 'Очередь имеет лимиты, алерты, retry/DLQ, понятные права и инструкцию восстановления.'
          }
        ],
        check: 'Итог: очередь готова к эксплуатации, а не просто работает на локальной машине.'
      }
    ]),

    list('Вопросы для самопроверки', [
      {
        title: 'Зачем нужны очереди сообщений?',
        text: 'Очереди нужны для асинхронной обработки, сглаживания пиков нагрузки, развязки микросервисов, retry, фоновых задач и устойчивости к временным сбоям зависимостей. Вместо синхронного ожидания сервис публикует задачу или событие, а consumer обрабатывает его с собственной скоростью.'
      },
      {
        title: 'Чем RabbitMQ отличается от Kafka?',
        text: 'RabbitMQ - message broker с exchanges, queues, routing keys и ack. Сообщение обычно удаляется после обработки. Kafka - распределенный commit log: события пишутся в topics, хранятся до retention и читаются consumer groups по offsets. RabbitMQ удобен для task queues и routing, Kafka - для event streaming, аналитики, audit и высокой пропускной способности.'
      },
      {
        title: 'Что такое broker?',
        text: 'Broker - сервис, который принимает сообщения от producers, хранит их и доставляет consumers. Он отвечает за очереди или топики, routing, хранение, подтверждения, репликацию, retention, ограничения и метрики.'
      },
      {
        title: 'Что такое producer и consumer?',
        text: 'Producer публикует сообщения. Consumer читает и обрабатывает сообщения. Важная граница ответственности: producer должен отправить корректное событие с id и версией схемы, consumer должен обработать его идемпотентно и подтвердить обработку только после успешного результата.'
      },
      {
        title: 'Что такое topic и partition в Kafka?',
        text: 'Topic - логический поток событий. Partition - часть topic, внутри которой сообщения упорядочены. Partitions дают параллелизм и масштабирование. Сообщения с одинаковым key попадают в одну partition, поэтому порядок гарантируется только внутри нее.'
      },
      {
        title: 'Что такое offset?',
        text: 'Offset - позиция сообщения в Kafka partition. Consumer group хранит committed offset, чтобы знать, какие сообщения уже обработаны. Если offset коммитится слишком рано, можно потерять обработку. Если слишком поздно, возможна повторная обработка.'
      },
      {
        title: 'Что такое consumer group?',
        text: 'Consumer group - группа consumers, которые совместно читают topic. Kafka распределяет partitions между consumers внутри group. Один partition в одной group одновременно читает один consumer, поэтому количество partitions ограничивает параллелизм group.'
      },
      {
        title: 'Что такое consumer lag?',
        text: 'Consumer lag - отставание consumer group от конца topic или очереди. В Kafka это разница между LOG-END-OFFSET и CURRENT-OFFSET. Рост lag означает, что обработка не успевает за поступлением сообщений.'
      },
      {
        title: 'Что такое ack и nack?',
        text: 'Ack подтверждает успешную обработку сообщения. Nack или reject сообщает broker-у, что сообщение не обработано: его можно вернуть в очередь, повторить позже или отправить в DLQ. Ack должен выполняться после бизнес-действия, а не до него.'
      },
      {
        title: 'Что такое DLQ?',
        text: 'Dead letter queue - отдельная очередь для сообщений, которые не удалось обработать после лимита попыток, TTL или reject. DLQ нужна для диагностики, ручного разбора, replay после исправления ошибки и защиты основной очереди от poison messages.'
      },
      {
        title: 'Что такое идемпотентность consumer-а?',
        text: 'Идемпотентность означает, что повторная доставка одного сообщения не меняет результат повторно. Например, платеж не списывается два раза, письмо не отправляется два раза, запись не дублируется. Обычно используются event_id, unique constraints, таблица processed_messages и проверка состояния.'
      },
      {
        title: 'Какие гарантии доставки бывают?',
        text: 'At-most-once допускает потерю, но почти исключает дубли. At-least-once снижает риск потери, но допускает повторную доставку. Exactly-once на практике означает не магию broker-а, а аккуратную связку producer-а, consumer-а, offset commit, транзакций и идемпотентности.'
      },
      {
        title: 'Почему exactly-once сложно?',
        text: 'Broker может гарантировать часть поведения внутри своей системы, но consumer часто делает внешние side effects: пишет в базу, вызывает API, отправляет письмо. Если приложение упало между side effect и offset commit, сообщение может быть доставлено повторно. Поэтому нужна идемпотентность и транзакционная фиксация состояния.'
      },
      {
        title: 'Что такое transactional outbox?',
        text: 'Transactional outbox решает проблему потери события между базой и broker-ом. Приложение в одной транзакции сохраняет бизнес-данные и запись события в outbox table. Отдельный publisher читает outbox и отправляет события в broker. Если broker недоступен, события остаются в базе и публикуются позже.'
      },
      {
        title: 'Что такое poison message?',
        text: 'Poison message - сообщение, которое стабильно ломает consumer: неверная схема, неожиданные данные, баг логики. Без DLQ такое сообщение может бесконечно повторяться и блокировать обработку. Правильное поведение - ограниченный retry и уход в DLQ.'
      },
      {
        title: 'Что такое backpressure?',
        text: 'Backpressure - ситуация, когда входящий поток сообщений выше скорости обработки. Очередь растет, задержка увеличивается, broker может упереться в ресурсы. Решение зависит от причины: масштабировать consumers, оптимизировать обработку, ограничить producer, починить downstream или изменить архитектуру.'
      },
      {
        title: 'Что мониторить в RabbitMQ?',
        text: 'Messages ready, messages unacknowledged, consumers, publish/ack rates, queue depth, DLQ size, connections, channels, memory, disk, node health. Особенно важны unacked messages, потому что они показывают сообщения, выданные consumer-ам, но не подтвержденные.'
      },
      {
        title: 'Что мониторить в Kafka?',
        text: 'Consumer lag, under-replicated partitions, offline partitions, ISR, broker disk, network, request latency, produce/consume rate, controller status, partition distribution, rebalance rate и ошибки producers/consumers.'
      },
      {
        title: 'Что такое exchange в RabbitMQ?',
        text: 'Exchange принимает сообщения и маршрутизирует их в queues по bindings. Direct использует точный routing key, topic - шаблоны, fanout - отправку всем очередям, headers - правила по headers. Producer часто не пишет напрямую в queue, а публикует в exchange.'
      },
      {
        title: 'Что такое prefetch в RabbitMQ?',
        text: 'Prefetch ограничивает количество сообщений, которые broker может выдать consumer-у без ack. Слишком большой prefetch может привести к перекосу нагрузки и долгим unacked messages. Слишком маленький снижает throughput.'
      },
      {
        title: 'Что такое retention в Kafka?',
        text: 'Retention определяет, сколько Kafka хранит сообщения по времени или размеру. Сообщения не удаляются сразу после чтения. Это позволяет нескольким consumer groups читать один topic независимо и перечитывать историю при необходимости.'
      },
      {
        title: 'Почему schema version важна в сообщениях?',
        text: 'Producer и consumer могут обновляться независимо. Если схема сообщения меняется без совместимости, consumer может сломаться. Поэтому добавляют schema_version, придерживаются backward compatibility и в крупных системах используют schema registry.'
      },
      {
        title: 'Как диагностировать рост очереди?',
        text: 'Сначала смотреть backlog/lag и динамику. Затем проверить, живы ли consumers, есть ли ошибки в логах, хватает ли ресурсов, нет ли проблем с downstream, не растет ли retry/DLQ, не изменился ли publish rate. После этого принимать решение: исправление ошибки, масштабирование или ограничение producers.'
      },
      {
        title: 'Когда не нужна очередь?',
        text: 'Очередь не нужна, если операция должна быть строго синхронной, результат нужен прямо сейчас, нагрузка маленькая, а добавление broker-а только усложнит систему. Очередь добавляет eventual consistency, retry, мониторинг, эксплуатацию и новые сценарии отказов.'
      },
      {
        title: 'Какие частые ошибки при внедрении очередей?',
        text: 'Отсутствие идемпотентности, бесконечный retry, DLQ без алерта, слишком большие сообщения, отсутствие schema version, ack до фактической обработки, хранение секретов в payload, отсутствие мониторинга lag/backlog и непонимание порядка доставки.'
      }
    ])
  ]
}
