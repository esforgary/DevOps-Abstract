import { table } from '../helpers'

export default {
  id: 'git-commands',
  title: 'Команды',
  summary: 'Основные команды Git с демонстрацией результата.',
  blocks: [
    table('5 главных команд из Figma', [
      {
        command: 'git init',
        meaning: 'Инициализировать репозиторий.',
        example: 'При создании нового проекта без Git.',
        result: 'Initialized empty Git repository in /home/student/devops-notes/.git/'
      },
      {
        command: 'git add .',
        meaning: 'Добавить файлы для следующего коммита.',
        example: 'После правок перед сохранением в историю.',
        result: ''
      },
      {
        command: 'git commit -m "message"',
        meaning: 'Зафиксировать изменения.',
        example: 'Когда закончен маленький логический шаг.',
        result: '[main 8f3c2ab] message\n 3 files changed, 42 insertions(+), 7 deletions(-)'
      },
      {
        command: 'git push',
        meaning: 'Отправить коммиты в удаленный репозиторий.',
        example: 'Когда локальные изменения нужно передать на GitHub/GitLab.',
        result: 'To github.com:student/devops-notes.git\n   8f3c2ab..4d9e12a  main -> main'
      },
      {
        command: 'git pull',
        meaning: 'Забрать изменения из удаленного репозитория.',
        example: 'Перед началом работы или перед push.',
        result: 'Updating 8f3c2ab..4d9e12a\nFast-forward\n README.md | 6 ++++++'
      }
    ]),
    table('Проверка состояния', [
      {
        command: 'git status',
        meaning: 'Показывает измененные и неотслеживаемые файлы.',
        example: 'Перед каждым коммитом.',
        result: 'On branch main\nChanges not staged for commit:\n  modified:   git/branches.md\n\nUntracked files:\n  docker/volumes.md'
      },
      {
        command: 'git log --oneline --graph --decorate',
        meaning: 'Показывает компактную историю веток и коммитов.',
        example: 'Когда нужно быстро увидеть историю проекта.',
        result: '* 4d9e12a (HEAD -> main, origin/main) add ci notes\n* 8f3c2ab add git basics\n* 51b7e44 initial commit'
      },
      {
        command: 'git diff',
        meaning: 'Показывает изменения, которые еще не добавлены в index.',
        example: 'Перед git add, чтобы проверить свои правки.',
        result: 'diff --git a/git/branches.md b/git/branches.md\n+## Branches\n+- git switch -c feature/name'
      }
    ]),
    table('Ветки и теги', [
      {
        command: 'git branch',
        meaning: 'Показать локальные ветки.',
        example: 'Когда нужно понять текущую рабочую директорию.',
        result: '* main\n  feature/linux-notes'
      },
      {
        command: 'git switch -c feature/docker-notes',
        meaning: 'Создать новую ветку и сразу переключиться в нее.',
        example: 'Перед отдельной задачей или темой конспекта.',
        result: 'Switched to a new branch \'feature/docker-notes\''
      },
      {
        command: 'git merge feature/docker-notes',
        meaning: 'Влить изменения из другой ветки в текущую.',
        example: 'Когда работа в feature-ветке проверена и готова попасть в main.',
        result: 'Updating 51b7e44..8f3c2ab\nFast-forward\n docker/volumes.md | 18 ++++++++++++++++++'
      },
      {
        command: 'git tag v1.0',
        meaning: 'Поставить метку версии на текущий коммит.',
        example: 'Когда нужно отметить стабильную точку или релиз.',
        result: ''
      },
      {
        command: 'git push origin v1.0',
        meaning: 'Отправить тег в удаленный репозиторий.',
        example: 'Когда по тегу будет собираться релиз или Docker-образ.',
        result: 'To github.com:student/devops-notes.git\n * [new tag]         v1.0 -> v1.0'
      }
    ]),
    table('Markdown для конспектов', [
      {
        command: 'mkdir git && touch git/branches.md',
        meaning: 'Создать папку темы и файл заметки.',
        example: 'При добавлении нового блока конспекта.',
        result: ''
      },
      {
        command: 'printf "## Branches\\n- git switch -c name\\n" > git/branches.md',
        meaning: 'Записать заголовок и пункт списка в Markdown-файл.',
        example: 'При быстрой фиксации заметки из урока.',
        result: ''
      },
      {
        command: 'git add git/branches.md && git commit -m "add branch notes"',
        meaning: 'Сохранить заметку в историю.',
        example: 'После завершения маленького фрагмента обучения.',
        result: '[main 31ac9d2] add branch notes\n 1 file changed, 2 insertions(+)\n create mode 100644 git/branches.md'
      }
    ])
  ]
}
