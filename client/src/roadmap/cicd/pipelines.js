import { list, paragraph, table } from '../helpers'

export default {
  id: 'cicd-pipelines',
  title: 'Пайплайны',
  summary: 'CI, CD, stages, jobs, artifacts и environments.',
  blocks: [
    paragraph(
      'Модель пайплайна',
      'Пайплайн — автоматическая цепочка действий после изменения кода: установить зависимости, проверить стиль, прогнать тесты, собрать артефакт, опубликовать образ и развернуть окружение.'
    ),
    list('Оглавление pipeline', [
      {
        title: 'CI',
        text: 'CI, Continuous Integration, — автоматическая проверка каждого изменения. Цель CI — быстро понять, что код собирается, тесты проходят, стиль не сломан, а базовые проверки безопасности не нашли явных проблем. Хороший ответ на собесе: CI снижает риск сломать main и дает команде быстрый feedback.'
      },
      {
        title: 'CD',
        text: 'CD может означать Continuous Delivery или Continuous Deployment. Delivery — артефакт готов к деплою, но production-запуск может требовать ручного подтверждения. Deployment — проверенное изменение автоматически доезжает до окружения. В обоих случаях важно деплоить один и тот же проверенный артефакт.'
      },
      {
        title: 'Artifact',
        text: 'Artifact — результат сборки, который передается между этапами: Docker image, бинарник, архив, coverage-отчет или frontend build. Для DevOps важно уметь ответить, где artifact хранится, как версионируется и как понять, какая версия сейчас развернута.'
      }
    ]),
    table('Команды локальной проверки перед CI', [
      {
        command: 'npm ci',
        meaning: 'Устанавливает зависимости строго по lock-файлу.',
        example: 'Повторить CI-установку локально.',
        result: 'added 214 packages, and audited 215 packages in 5s\nfound 0 vulnerabilities'
      },
      {
        command: 'npm run lint',
        meaning: 'Запускает проверку качества кода.',
        example: 'Перед commit или push.',
        result: '✔ No lint errors found'
      },
      {
        command: 'npm test',
        meaning: 'Запускает тесты проекта.',
        example: 'Перед созданием pull request.',
        result: 'Test Files  12 passed\nTests       87 passed'
      }
    ])
  ]
}
