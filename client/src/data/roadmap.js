import topicMetadata from 'virtual:topic-metadata'
import ansible from '../roadmap/ansible'
import cicd from '../roadmap/cicd'
import clouds from '../roadmap/clouds'
import databases from '../roadmap/databases'
import docker from '../roadmap/docker'
import git from '../roadmap/git'
import gitlab from '../roadmap/gitlab'
import httpApi from '../roadmap/httpApi'
import kubernetes from '../roadmap/kubernetes'
import linux from '../roadmap/linux'
import logs from '../roadmap/logs'
import monitoring from '../roadmap/monitoring'
import networks from '../roadmap/networks'
import nginx from '../roadmap/nginx'
import queues from '../roadmap/queues'
import releaseIncident from '../roadmap/releaseIncident'
import reliability from '../roadmap/reliability'
import runbooks from '../roadmap/runbooks'
import securityAccess from '../roadmap/securityAccess'
import terraform from '../roadmap/terraform'
import troubleshooting from '../roadmap/troubleshooting'
import gitops from '../roadmap/gitopsTopic'
import vault from '../roadmap/vaultTopic'

const MIN_NODE_ESTIMATE_SECONDS = 30 * 60
const READING_WORDS_PER_MINUTE = 85
const PRACTICE_GUIDE_ITEM_SECONDS = 90 * 60
const PRACTICE_GUIDE_STEP_SECONDS = 20 * 60
const TABLE_ROW_PRACTICE_SECONDS = 8 * 60
const CODE_EXERCISE_SECONDS = 18 * 60
const LIST_ITEM_REVIEW_SECONDS = 10 * 60
const TERMINAL_DEMO_SECONDS = 12 * 60
const CALLOUT_REVIEW_SECONDS = 8 * 60
const THEORY_BLOCK_REVIEW_SECONDS = 12 * 60

function roundToNearestMinutes(seconds, minutes) {
  const step = minutes * 60

  return Math.max(step, Math.ceil(seconds / step) * step)
}

function countWords(value) {
  if (typeof value === 'string') {
    return value
      .trim()
      .split(/\s+/)
      .filter(Boolean).length
  }

  if (Array.isArray(value)) {
    return value.reduce((total, item) => total + countWords(item), 0)
  }

  if (value && typeof value === 'object') {
    return Object.values(value).reduce((total, item) => total + countWords(item), 0)
  }

  return 0
}

function estimateBlockSeconds(block) {
  const readingSeconds = (countWords(block) / READING_WORDS_PER_MINUTE) * 60

  if (block.type === 'practiceGuide') {
    const items = block.items || []
    const stepsCount = items.reduce((total, item) => total + (item.steps?.length || 0), 0)

    return readingSeconds
      + items.length * PRACTICE_GUIDE_ITEM_SECONDS
      + stepsCount * PRACTICE_GUIDE_STEP_SECONDS
  }

  if (block.type === 'table') {
    return readingSeconds + (block.rows?.length || 0) * TABLE_ROW_PRACTICE_SECONDS
  }

  if (block.type === 'code') {
    return readingSeconds + CODE_EXERCISE_SECONDS
  }

  if (block.type === 'list') {
    return readingSeconds + (block.items?.length || 0) * LIST_ITEM_REVIEW_SECONDS
  }

  if (block.type === 'terminal') {
    return readingSeconds + TERMINAL_DEMO_SECONDS
  }

  if (block.type === 'callout') {
    return readingSeconds + CALLOUT_REVIEW_SECONDS
  }

  return readingSeconds + THEORY_BLOCK_REVIEW_SECONDS
}

function estimateNodeStudySeconds(node) {
  const blocks = node.blocks || []
  const estimatedSeconds = blocks.reduce(
    (total, block) => total + estimateBlockSeconds(block),
    0
  )

  return roundToNearestMinutes(
    Math.max(estimatedSeconds, MIN_NODE_ESTIMATE_SECONDS),
    15
  )
}

function withEstimatedNodes(section) {
  const nodes = section.nodes?.map((node) => ({
    ...node,
    estimatedSeconds: node.estimatedSeconds ?? estimateNodeStudySeconds(node)
  })) || []

  const estimatedSeconds = section.estimatedSeconds
    ?? roundToNearestMinutes(
      nodes.reduce((total, node) => total + node.estimatedSeconds, 0),
      30
    )

  return {
    ...section,
    nodes,
    estimatedSeconds
  }
}

function withUpdatedAt(section) {
  const sectionWithEstimate = withEstimatedNodes(section)

  return {
    ...sectionWithEstimate,
    updatedAt: topicMetadata[section.id]?.updatedAt
  }
}

export const coreRoadmapSections = [
  git,
  linux,
  networks,
  nginx,
  docker,
  cicd,
  gitlab,
  ansible,
  kubernetes
].map(withUpdatedAt)

export const additionalRoadmapSections = [
  httpApi,
  databases,
  monitoring,
  logs,
  troubleshooting,
  reliability,
  securityAccess,
  releaseIncident,
  runbooks,
  clouds,
  queues,
  terraform,
  gitops,
  vault
].map(withUpdatedAt)

export const roadmapSectionGroups = [
  {
    id: 'core',
    title: 'Основное',
    description: 'Базовый маршрут: Git, Linux, сети, Nginx, Docker, CI/CD, GitLab, Ansible и Kubernetes.',
    sections: coreRoadmapSections
  },
  {
    id: 'additional',
    title: 'Прочее',
    description: 'Дополнительные production-темы: HTTP/API, базы, наблюдаемость, диагностика, надежность, безопасность, релизы, runbooks, облака, очереди, Terraform, GitOps и Vault.',
    sections: additionalRoadmapSections
  }
]

export const roadmapSections = roadmapSectionGroups.flatMap((group) => group.sections)
