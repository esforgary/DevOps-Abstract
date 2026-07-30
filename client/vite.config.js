import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'

const topicFiles = {
  git: [
    'src/roadmap/git/index.js',
    'src/roadmap/git/theory.js',
    'src/roadmap/git/commands.js',
    'src/roadmap/git/practice.js',
    'src/roadmap/git/interviews.js'
  ],
  linux: [
    'src/roadmap/linux/index.js',
    'src/roadmap/linux/navigation.js',
    'src/roadmap/linux/files.js',
    'src/roadmap/linux/shell.js',
    'src/roadmap/linux/processes.js',
    'src/roadmap/linux/monitoring.js',
    'src/roadmap/linux/storage.js',
    'src/roadmap/linux/practice.js',
    'src/roadmap/linux/interviews.js'
  ],
  networks: [
    'src/roadmap/networks/index.js',
    'src/roadmap/networks/basics.js',
    'src/roadmap/networks/osi.js',
    'src/roadmap/networks/protocols.js',
    'src/roadmap/networks/dns.js',
    'src/roadmap/networks/balancers.js',
    'src/roadmap/networks/diagnostics.js',
    'src/roadmap/networks/equipment.js',
    'src/roadmap/networks/interviews.js'
  ],
  'http-api': [
    'src/roadmap/httpApi/index.js',
    'src/roadmap/networks/http.js',
    'src/roadmap/networks/httpStatuses.js',
    'src/roadmap/networks/productionErrors.js',
    'src/roadmap/structuredSection.js'
  ],
  nginx: [
    'src/roadmap/nginx/index.js',
    'src/roadmap/nginx/commands.js',
    'src/roadmap/nginx/practice.js',
    'src/roadmap/nginx/interviews.js'
  ],
  docker: [
    'src/roadmap/docker/index.js',
    'src/roadmap/docker/theory.js',
    'src/roadmap/docker/dockerfile.js',
    'src/roadmap/docker/compose.js',
    'src/roadmap/docker/practice.js',
    'src/roadmap/docker/interviews.js'
  ],
  cicd: [
    'src/roadmap/cicd/index.js',
    'src/roadmap/cicd/concepts.js',
    'src/roadmap/cicd/pipelines.js',
    'src/roadmap/cicd/yaml.js',
    'src/roadmap/cicd/deploy.js',
    'src/roadmap/cicd/interviews.js'
  ],
  gitlab: [
    'src/roadmap/gitlab/index.js',
    'src/roadmap/cicd/gitlab.js',
    'src/roadmap/structuredSection.js'
  ],
  ansible: [
    'src/roadmap/ansible/index.js',
    'src/roadmap/ansible/basics.js',
    'src/roadmap/ansible/inventory.js',
    'src/roadmap/ansible/playbooks.js',
    'src/roadmap/ansible/interviews.js'
  ],
  kubernetes: [
    'src/roadmap/kubernetes/index.js',
    'src/roadmap/kubernetes/objects.js',
    'src/roadmap/kubernetes/workloads.js',
    'src/roadmap/kubernetes/networking.js',
    'src/roadmap/kubernetes/troubleshooting.js',
    'src/roadmap/kubernetes/interviews.js'
  ],
  databases: [
    'src/roadmap/databases/index.js',
    'src/roadmap/other/databases.js',
    'src/roadmap/structuredSection.js'
  ],
  monitoring: [
    'src/roadmap/monitoring/index.js',
    'src/roadmap/other/monitoring.js',
    'src/roadmap/structuredSection.js'
  ],
  logs: [
    'src/roadmap/logs/index.js',
    'src/roadmap/other/logs.js',
    'src/roadmap/structuredSection.js'
  ],
  clouds: [
    'src/roadmap/clouds/index.js',
    'src/roadmap/other/clouds.js',
    'src/roadmap/structuredSection.js'
  ],
  queues: [
    'src/roadmap/queues/index.js',
    'src/roadmap/other/queues.js',
    'src/roadmap/structuredSection.js'
  ],
  terraform: [
    'src/roadmap/terraform/index.js',
    'src/roadmap/other/terraform.js',
    'src/roadmap/structuredSection.js'
  ],
  gitops: [
    'src/roadmap/gitopsTopic/index.js',
    'src/roadmap/other/gitops.js',
    'src/roadmap/structuredSection.js'
  ],
  vault: [
    'src/roadmap/vaultTopic/index.js',
    'src/roadmap/other/vault.js',
    'src/roadmap/structuredSection.js'
  ],
  troubleshooting: [
    'src/roadmap/troubleshooting/index.js',
    'src/roadmap/other/troubleshooting.js',
    'src/roadmap/structuredSection.js'
  ],
  reliability: [
    'src/roadmap/reliability/index.js',
    'src/roadmap/other/reliability.js',
    'src/roadmap/structuredSection.js'
  ],
  'security-access': [
    'src/roadmap/securityAccess/index.js',
    'src/roadmap/other/security.js',
    'src/roadmap/structuredSection.js'
  ],
  'release-incident': [
    'src/roadmap/releaseIncident/index.js',
    'src/roadmap/other/releaseIncident.js',
    'src/roadmap/structuredSection.js'
  ],
  runbooks: [
    'src/roadmap/runbooks/index.js',
    'src/roadmap/other/runbooks.js',
    'src/roadmap/structuredSection.js'
  ]
}

function topicMetadataPlugin() {
  const virtualModuleId = 'virtual:topic-metadata'
  const resolvedVirtualModuleId = `\0${virtualModuleId}`

  function getTopicMetadata(root) {
    return Object.fromEntries(
      Object.entries(topicFiles).map(([topicId, filePaths]) => {
        const files = Array.isArray(filePaths) ? filePaths : [filePaths]
        const latestFile = files
          .map((filePath) => {
            const absolutePath = path.resolve(root, filePath)
            const stats = fs.statSync(absolutePath)

            return {
              filePath,
              updatedAt: stats.mtime
            }
          })
          .sort((left, right) => right.updatedAt - left.updatedAt)[0]

        return [
          topicId,
          {
            filePath: latestFile.filePath,
            updatedAt: latestFile.updatedAt.toISOString()
          }
        ]
      })
    )
  }

  return {
    name: 'topic-metadata',

    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualModuleId
      }
    },

    load(id) {
      if (id === resolvedVirtualModuleId) {
        return `export default ${JSON.stringify(getTopicMetadata(process.cwd()), null, 2)}`
      }
    },

    handleHotUpdate({ file, server }) {
      const normalizedFile = file.split(path.sep).join('/')
      const isTopicFile = Object.values(topicFiles).some((topicFileOrFiles) => {
        const files = Array.isArray(topicFileOrFiles)
          ? topicFileOrFiles
          : [topicFileOrFiles]

        return files.some((topicFile) => normalizedFile.endsWith(topicFile))
      })

      if (!isTopicFile) {
        return
      }

      const module = server.moduleGraph.getModuleById(resolvedVirtualModuleId)

      if (module) {
        server.moduleGraph.invalidateModule(module)
      }

      server.ws.send({
        type: 'full-reload'
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/DevOps-Abstract/',
  plugins: [vue(), topicMetadataPlugin()],
})
