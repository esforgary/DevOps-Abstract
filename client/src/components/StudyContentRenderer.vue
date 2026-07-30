<script setup>
import { computed, ref, watch } from 'vue'
import CodeBlock from './CodeBlock.vue'
import CommandTerminal from './CommandTerminal.vue'
import MarkedList from './MarkedList.vue'
import StudyCallout from './StudyCallout.vue'
import StudyParagraph from './StudyParagraph.vue'
import StudyPracticeGuide from './StudyPracticeGuide.vue'
import StudyTable from './StudyTable.vue'

const props = defineProps({
  blocks: {
    type: Array,
    default: () => []
  }
})

const selectedTerminalEntries = ref({})

function getListKind(block) {
  return block.title?.toLowerCase().includes('вопрос') ? 'questions' : 'outline'
}

const renderedBlocks = computed(() => {
  const mergedBlocks = []

  for (let index = 0; index < props.blocks.length; index += 1) {
    const block = props.blocks[index]

    if (block.type !== 'list') {
      mergedBlocks.push(block)
      continue
    }

    const listGroup = []
    const listKind = getListKind(block)

    while (props.blocks[index]?.type === 'list' && getListKind(props.blocks[index]) === listKind) {
      listGroup.push(props.blocks[index])
      index += 1
    }

    index -= 1

    if (listGroup.length === 1) {
      mergedBlocks.push(block)
      continue
    }

    const seenItems = new Set()
    const items = []

    listGroup.forEach((listBlock) => {
      listBlock.items.forEach((item) => {
        const title = typeof item === 'string' ? item : item.title || item.text || ''
        const normalizedTitle = title
          .toLowerCase()
          .replace(/\([^)]*\)/g, '')
          .replace(/[^\p{L}\p{N}]+/gu, '')

        if (seenItems.has(normalizedTitle)) {
          return
        }

        seenItems.add(normalizedTitle)
        items.push(item)
      })
    })

    mergedBlocks.push({
      type: 'list',
      title: listKind === 'questions' ? 'Вопросы для самопроверки' : 'Оглавление темы',
      items
    })
  }

  return mergedBlocks
})

function createTerminalEntryFromRow(row) {
  const hasResult = Object.prototype.hasOwnProperty.call(row, 'result')
  const hasOutput = Object.prototype.hasOwnProperty.call(row, 'output')

  return {
    note: row.note || 'Команда из таблицы',
    command: row.command,
    result: hasResult
      ? row.result
      : hasOutput
        ? row.output
        : 'Результат для этой команды еще не добавлен.'
  }
}

function selectCommand(index, row) {
  if (!row.command) {
    return
  }

  selectedTerminalEntries.value = {
    ...selectedTerminalEntries.value,
    [index]: createTerminalEntryFromRow(row)
  }
}

function getSelectedCommand(index, block) {
  return selectedTerminalEntries.value[index]?.command || block.rows?.[0]?.command || ''
}

function getTerminalEntry(index, block) {
  return selectedTerminalEntries.value[index] || createTerminalEntryFromRow(block.rows[0])
}

function isCommandTable(block) {
  return block.type === 'table' &&
    block.columns?.some((column) => column.key === 'command') &&
    block.rows?.some((row) => row.command)
}

function shouldRenderAutoTerminal(index) {
  const block = renderedBlocks.value[index]
  const nextBlock = renderedBlocks.value[index + 1]

  return isCommandTable(block) && nextBlock?.type !== 'terminal'
}

watch(
  () => renderedBlocks.value,
  () => {
    selectedTerminalEntries.value = {}
  }
)
</script>

<template>
  <div class="study-content">
    <template
      v-for="(block, index) in renderedBlocks"
      :key="`${block.type}-${index}`"
    >
      <StudyParagraph
        v-if="block.type === 'paragraph'"
        :accent="block.accent"
        :title="block.title"
      >
        {{ block.text }}
      </StudyParagraph>

      <MarkedList
        v-else-if="block.type === 'list'"
        :title="block.title"
        :items="block.items"
      />

      <StudyPracticeGuide
        v-else-if="block.type === 'practiceGuide'"
        :title="block.title"
        :items="block.items"
      />

      <StudyTable
        v-else-if="block.type === 'table'"
        :title="block.title"
        :columns="block.columns"
        :rows="block.rows"
        :selected-command="getSelectedCommand(index, block)"
        @command-select="(row) => selectCommand(index, row)"
      />

      <CommandTerminal
        v-if="shouldRenderAutoTerminal(index)"
        title="student@devops:~"
        :entry="getTerminalEntry(index, block)"
      />

      <CommandTerminal
        v-else-if="block.type === 'terminal'"
        :title="block.title"
        :entry="block.entry"
      />

      <CodeBlock
        v-else-if="block.type === 'code'"
        :title="block.title"
        :code="block.code"
      />

      <StudyCallout
        v-else-if="block.type === 'callout'"
        :title="block.title"
        :tone="block.tone"
      >
        {{ block.text }}
      </StudyCallout>
    </template>
  </div>
</template>

<style scoped>
.study-content {
  display: grid;
  gap: 2px;
}
</style>
