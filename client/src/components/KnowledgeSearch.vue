<script setup>
import { computed, nextTick, ref } from 'vue'

const props = defineProps({
  sections: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['select'])

const isOpen = ref(false)
const query = ref('')
const inputElement = ref(null)

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .trim()
}

function makeExcerpt(parts) {
  return parts
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .slice(0, 180)
}

function pushResult(items, section, node, title, parts, kind = 'Заметка') {
  const searchableText = normalizeText([
    section.title,
    node.title,
    title,
    ...parts
  ].join(' '))

  items.push({
    id: `${section.id}-${node.id}-${items.length}`,
    sectionId: section.id,
    sectionTitle: section.title,
    node,
    nodeTitle: node.title,
    title,
    kind,
    excerpt: makeExcerpt(parts),
    searchableText
  })
}

function collectPracticeStepText(step) {
  if (typeof step === 'string') {
    return [step]
  }

  return [
    step.title,
    step.text,
    step.result,
    step.verify,
    step.warning,
    ...(step.commands || [])
  ]
}

const searchIndex = computed(() => {
  const items = []

  props.sections.forEach((section) => {
    section.nodes?.forEach((node) => {
      node.blocks?.forEach((block) => {
        if (block.type === 'paragraph') {
          pushResult(items, section, node, block.title, [block.text], 'Текст')
        }

        if (block.type === 'list') {
          block.items?.forEach((item) => {
            const title = typeof item === 'string' ? item : item.title
            const text = typeof item === 'string' ? '' : item.text

            pushResult(items, section, node, title, [text], block.title?.includes('Вопрос') ? 'Вопрос' : 'Оглавление')
          })
        }

        if (block.type === 'table') {
          block.rows?.forEach((row) => {
            pushResult(
              items,
              section,
              node,
              row.command || row.name || row.term || row.metric || row.signal || row.state || block.title,
              Object.values(row),
              row.command ? 'Команда' : 'Таблица'
            )
          })
        }

        if (block.type === 'practiceGuide') {
          block.items?.forEach((item) => {
            pushResult(
              items,
              section,
              node,
              item.title,
              [
                item.goal,
                item.check,
                ...(item.steps || []).flatMap(collectPracticeStepText)
              ],
              'Практика'
            )
          })
        }

        if (block.type === 'callout' || block.type === 'code') {
          pushResult(items, section, node, block.title, [block.text || block.code], block.type === 'code' ? 'Код' : 'Пометка')
        }
      })
    })
  })

  return items
})

const results = computed(() => {
  const searchQuery = normalizeText(query.value)

  if (searchQuery.length < 2) {
    return []
  }

  const words = searchQuery.split(/\s+/).filter(Boolean)

  return searchIndex.value
    .map((item) => {
      const score = words.reduce((total, word) => {
        if (!item.searchableText.includes(word)) {
          return total - 100
        }

        if (normalizeText(item.title).includes(word)) {
          return total + 8
        }

        if (normalizeText(item.nodeTitle).includes(word)) {
          return total + 4
        }

        return total + 1
      }, 0)

      return {
        ...item,
        score
      }
    })
    .filter((item) => item.score >= 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 8)
})

async function openSearch() {
  isOpen.value = true
  await nextTick()
  inputElement.value?.focus()
}

function toggleSearch() {
  if (isOpen.value) {
    query.value = ''
    isOpen.value = false
    return
  }

  openSearch()
}

function selectResult(result) {
  emit('select', result)
  query.value = ''
  isOpen.value = false
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    query.value = ''
    isOpen.value = false
  }
}
</script>

<template>
  <div
    class="knowledge-search"
    :class="{ 'knowledge-search--open': isOpen }"
  >
    <div class="knowledge-search__bar">
      <input
        ref="inputElement"
        v-model="query"
        class="knowledge-search__input"
        type="search"
        placeholder="Найти вопрос, команду, тему"
        aria-label="Поиск по конспекту"
        @keydown="handleKeydown"
      >

      <button
        class="knowledge-search__button"
        type="button"
        :aria-expanded="isOpen"
        aria-label="Поиск по конспекту"
        @click="toggleSearch"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="m15.5 15.5 4 4" />
          <circle
            cx="10.5"
            cy="10.5"
            r="5.5"
          />
        </svg>
      </button>
    </div>

    <transition name="search-results">
      <div
        v-if="isOpen && query.length >= 2"
        class="knowledge-search__results"
      >
        <button
          v-for="result in results"
          :key="result.id"
          class="knowledge-search__result"
          type="button"
          @click="selectResult(result)"
        >
          <span class="knowledge-search__result-meta">
            {{ result.kind }} · {{ result.sectionTitle }} / {{ result.nodeTitle }}
          </span>

          <span class="knowledge-search__result-title">
            {{ result.title }}
          </span>

          <span
            v-if="result.excerpt"
            class="knowledge-search__result-text"
          >
            {{ result.excerpt }}
          </span>
        </button>

        <p
          v-if="results.length === 0"
          class="knowledge-search__empty"
        >
          Ничего не нашлось
        </p>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.knowledge-search {
  position: relative;
  width: var(--knowledge-tool-height, 54px);
  max-width: min(360px, calc(100vw - 28px));
  transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1);
}

.knowledge-search--open {
  width: min(360px, calc(100vw - 28px));
}

.knowledge-search__bar {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  width: 100%;
}

.knowledge-search__input {
  width: 0;
  min-width: 0;
  height: var(--knowledge-tool-height, 54px);
  padding: 0;
  border: 1px solid transparent;
  border-right: 0;
  border-radius: 12px 0 0 12px;
  color: #f7f8fb;
  opacity: 0;
  background: rgba(21, 24, 29, 0.95);
  outline: 0;
  transition:
    width 300ms cubic-bezier(0.22, 1, 0.36, 1),
    padding 300ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 180ms ease,
    border-color 180ms ease;
}

.knowledge-search--open .knowledge-search__input {
  width: calc(100% - var(--knowledge-tool-height, 54px));
  padding: 0 12px;
  border-color: rgba(255, 255, 255, 0.08);
  opacity: 1;
}

.knowledge-search__input::placeholder {
  color: #747c87;
}

.knowledge-search__button {
  display: grid;
  place-items: center;
  width: var(--knowledge-tool-height, 54px);
  height: var(--knowledge-tool-height, 54px);
  flex: 0 0 var(--knowledge-tool-height, 54px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  color: #a4abb5;
  cursor: pointer;
  background: #15181d;
  transition:
    color 180ms ease,
    border-color 180ms ease,
    background-color 180ms ease,
    transform 180ms ease;
}

.knowledge-search--open .knowledge-search__button {
  border-radius: 0 12px 12px 0;
  color: #84d9ff;
  border-color: rgba(132, 217, 255, 0.32);
  background: rgba(132, 217, 255, 0.09);
}

.knowledge-search__button:hover {
  color: #ffffff;
  border-color: rgba(132, 217, 255, 0.42);
  transform: translateY(-1px);
}

.knowledge-search__button svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}

.knowledge-search__results {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 8;
  display: grid;
  gap: 6px;
  width: min(420px, calc(100vw - 28px));
  max-height: min(520px, calc(100vh - 160px));
  overflow-y: auto;
  padding: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  background: rgba(16, 19, 24, 0.98);
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.38);
  scrollbar-width: none;
}

.knowledge-search__results::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.knowledge-search__result {
  display: grid;
  gap: 4px;
  width: 100%;
  padding: 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  color: inherit;
  cursor: pointer;
  background: transparent;
  text-align: left;
}

.knowledge-search__result:hover,
.knowledge-search__result:focus-visible {
  border-color: rgba(132, 217, 255, 0.24);
  background: rgba(132, 217, 255, 0.08);
  outline: 0;
}

.knowledge-search__result-meta {
  color: #7c8cff;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.knowledge-search__result-title {
  color: #f7f8fb;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.35;
}

.knowledge-search__result-text,
.knowledge-search__empty {
  margin: 0;
  color: #a4abb5;
  font-size: 12px;
  line-height: 1.55;
}

.knowledge-search__empty {
  padding: 12px;
}

.search-results-enter-active,
.search-results-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.search-results-enter-from,
.search-results-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (max-width: 560px) {
  .knowledge-search,
  .knowledge-search--open {
    width: 100%;
    max-width: 100%;
  }

  .knowledge-search:not(.knowledge-search--open) {
    width: var(--knowledge-tool-height, 54px);
    margin-left: auto;
  }

  .knowledge-search__results {
    width: 100%;
    max-height: min(440px, calc(100vh - 140px));
  }
}

@media (prefers-reduced-motion: reduce) {
  .knowledge-search,
  .knowledge-search__input,
  .knowledge-search__button,
  .search-results-enter-active,
  .search-results-leave-active {
    transition: none;
  }
}
</style>
