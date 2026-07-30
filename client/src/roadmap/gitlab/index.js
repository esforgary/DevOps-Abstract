import source from '../cicd/gitlab'
import { createStructuredSection } from '../structuredSection'

export default createStructuredSection({
  id: 'gitlab',
  title: 'GitLab',
  icon: '🦊',
  shortDescription: 'Projects, MR, Runner, Registry, Variables, protected branches, releases и self-managed basics.',
  description: 'GitLab логично изучать после общей CI/CD-методологии: сначала понять pipeline как идею, затем разобраться, как это устроено в конкретной платформе.',
  source
})
