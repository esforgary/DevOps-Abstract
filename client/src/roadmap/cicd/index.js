import concepts from './concepts'
import deploy from './deploy'
import interviews from './interviews'
import pipelines from './pipelines'
import practice from './practice'
import yaml from './yaml'

export default {
  id: 'cicd',
  title: 'CI/CD',
  icon: '⚙️',
  shortDescription: 'Методология, пайплайны, тесты, сборка, деплой и вопросы.',
  description: 'CI/CD автоматизирует проверку, сборку и доставку изменений. GitLab как конкретная платформа вынесен следующим отдельным разделом.',
  spentSeconds: 0,
  nodes: [concepts, practice, pipelines, yaml, deploy, interviews]
}
