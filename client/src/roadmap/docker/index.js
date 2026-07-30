import build from './build'
import containers from './containers'
import compose from './compose'
import dockerfile from './dockerfile'
import images from './images'
import interviews from './interviews'
import networking from './networking'
import practice from './practice'
import theory from './theory'

export default {
  id: 'docker',
  title: 'Docker',
  icon: '🐳',
  shortDescription: 'Образы, контейнеры, Dockerfile, сети, volumes, Compose и команды.',
  description: 'Docker помогает одинаково запускать приложения локально, на сервере и в CI: образ собирается из Dockerfile, контейнер запускается из образа, сеть и volumes задают связь и хранение состояния.',
  spentSeconds: 98220,
  nodes: [theory, images, build, containers, dockerfile, networking, compose, practice, interviews]
}
