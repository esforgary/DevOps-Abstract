export default {
  id: 'cicd-yaml',
  title: 'YAML',
  summary: 'Описание пайплайна как код.',
  blocks: [
    {
      type: 'code',
      title: 'Пример GitHub Actions',
      code: 'name: ci\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm test'
    }
  ]
}
