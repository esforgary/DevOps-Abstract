<script setup>
const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },

  completedIds: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['select', 'toggleComplete'])

function isItemCompleted(item) {
  return props.completedIds.includes(item.id)
}

function getNodeCategory(item) {
  const id = item.id?.toLowerCase() || ''
  const title = item.title?.toLowerCase() || ''

  if (id.includes('interviews') || title.includes('собес') || title.includes('вопрос')) {
    return 'interviews'
  }

  if (id.includes('commands')) {
    return 'commands'
  }

  if (id.includes('practice')) {
    return 'practice'
  }

  if (
    id.includes('theory') ||
    id.includes('basics') ||
    id.includes('concepts') ||
    id.includes('objects')
  ) {
    return 'theory'
  }

  if (id.includes('gitlab')) {
    return 'platform'
  }

  if (
    id.includes('diagnostics') ||
    id.includes('troubleshooting') ||
    id.includes('production-errors') ||
    id.includes('runbooks') ||
    title.includes('диагност')
  ) {
    return 'diagnostics'
  }

  if (
    id.includes('navigation') ||
    id.includes('files') ||
    id.includes('processes') ||
    id.includes('monitoring') ||
    id.includes('storage') ||
    id.includes('shell')
  ) {
    return 'commands'
  }

  if (
    id.includes('logs') ||
    id.includes('monitoring') ||
    id.includes('security') ||
    id.includes('release-incident') ||
    id.includes('reliability') ||
    id.includes('balancers')
  ) {
    return 'ops'
  }

  if (
    id.includes('clouds') ||
    id.includes('databases') ||
    id.includes('queues') ||
    id.includes('terraform') ||
    id.includes('vault') ||
    id.includes('gitops')
  ) {
    return 'extra'
  }

  return 'practice'
}

function getNodeTypeLabel(item) {
  const category = getNodeCategory(item)

  if (category === 'commands') return 'Команды'
  if (category === 'theory') return 'Теория'
  if (category === 'practice') return 'Практика'
  if (category === 'interviews') return 'Вопросы'
  if (category === 'diagnostics') return 'Диагностика'
  if (category === 'ops') return 'Эксплуатация'
  if (category === 'platform') return 'Платформа'

  return 'Дополнительно'
}
</script>

<template>
  <ul class="roadmap-branch">
    <li
      v-for="item in items"
      :key="item.id"
      class="roadmap-branch__item"
      :class="{ 'roadmap-branch__item--completed': isItemCompleted(item) }"
    >
      <label
        class="roadmap-branch__complete"
        :title="isItemCompleted(item) ? 'Изучено' : 'Не изучено'"
      >
        <input
          class="roadmap-branch__complete-input"
          type="checkbox"
          :checked="isItemCompleted(item)"
          :aria-label="`Изучено: ${item.title}`"
          @click.stop
          @change.stop="emit('toggleComplete', item)"
        >

        <span class="roadmap-branch__complete-box" aria-hidden="true">
          <span />
        </span>
      </label>

      <button
        class="roadmap-branch__node"
        type="button"
        @click="emit('select', item)"
      >
        <span class="roadmap-branch__node-meta">
          <svg
            class="roadmap-branch__icon"
            :class="`roadmap-branch__icon--${getNodeCategory(item)}`"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <g
              v-if="getNodeCategory(item) === 'commands'"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            >
              <path d="m8 9 3 3-3 3" />
              <path d="M13 15h3" />
              <path d="M4 5h16v14H4z" />
            </g>

            <g
              v-else-if="getNodeCategory(item) === 'theory'"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            >
              <path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3-3z" />
              <path d="M17 7h2v13h-2" />
              <path d="M8 8h5" />
              <path d="M8 12h5" />
            </g>

            <g
              v-else-if="getNodeCategory(item) === 'practice'"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            >
              <path d="M8 12l2.5 2.5L16 9" />
              <path d="M5 5h14v14H5z" />
            </g>

            <g
              v-else-if="getNodeCategory(item) === 'interviews'"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            >
              <path d="M5 6h14v9H9l-4 3z" />
              <path d="M9 10h6" />
              <path d="M9 13h3" />
            </g>

            <g
              v-else-if="getNodeCategory(item) === 'platform'"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            >
              <path d="M4 6h16v12H4z" />
              <path d="M8 10h8" />
              <path d="M8 14h5" />
              <path d="M7 21h10" />
              <path d="M12 18v3" />
            </g>

            <g
              v-else
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            >
              <path d="M12 3v18" />
              <path d="M3 12h18" />
              <path d="M5 5l14 14" />
            </g>
          </svg>

          <span>{{ getNodeTypeLabel(item) }}</span>
        </span>

        <span class="roadmap-branch__node-title">
          {{ item.title }}
        </span>

        <span
          v-if="item.summary"
          class="roadmap-branch__node-summary"
        >
          {{ item.summary }}
        </span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.roadmap-branch {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  align-items: stretch;
  gap: 18px;
  margin: 0;
  padding: 0;
  list-style: none;
  animation: branch-enter 260ms ease both;
}

.roadmap-branch__item {
  position: relative;
  min-width: 0;
}

.roadmap-branch__complete {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  cursor: pointer;
}

.roadmap-branch__complete-input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.roadmap-branch__complete-box {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1px solid rgba(164, 171, 181, 0.42);
  border-radius: 7px;
  background: rgba(13, 17, 23, 0.86);
  color: #0f1716;
  transition:
    border-color 160ms ease,
    background-color 160ms ease,
    transform 160ms ease;
}

.roadmap-branch__complete-box span {
  width: 10px;
  height: 6px;
  margin-top: -2px;
  border-bottom: 2px solid currentColor;
  border-left: 2px solid currentColor;
  opacity: 0;
  transform: rotate(-45deg) scale(0.7);
  transition:
    opacity 140ms ease,
    transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.roadmap-branch__complete:hover .roadmap-branch__complete-box,
.roadmap-branch__complete-input:focus-visible + .roadmap-branch__complete-box {
  border-color: rgba(95, 232, 176, 0.78);
}

.roadmap-branch__complete-input:focus-visible + .roadmap-branch__complete-box {
  outline: 2px solid rgba(95, 232, 176, 0.25);
  outline-offset: 3px;
}

.roadmap-branch__complete-input:checked + .roadmap-branch__complete-box {
  border-color: rgba(95, 232, 176, 0.9);
  background: #5fe8b0;
}

.roadmap-branch__complete-input:checked + .roadmap-branch__complete-box span {
  opacity: 1;
  transform: rotate(-45deg) scale(1);
}

.roadmap-branch__node {
  display: grid;
  align-content: start;
  width: 100%;
  height: 100%;
  min-height: 66px;
  padding: 14px 52px 14px 16px;
  border: 1px solid rgba(132, 180, 255, 0.55);
  border-radius: 6px;
  color: #f7f8fb;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.035);
  text-align: left;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    transform 180ms ease;
}

.roadmap-branch__node:hover {
  border-color: #84d9ff;
  background: rgba(132, 217, 255, 0.08);
  transform: translateY(-1px);
}

.roadmap-branch__item--completed .roadmap-branch__node {
  border-color: rgba(95, 232, 176, 0.45);
  background: rgba(95, 232, 176, 0.055);
}

.roadmap-branch__item--completed .roadmap-branch__node-title {
  color: #aef4d3;
}

.roadmap-branch__node-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  margin-bottom: 10px;
  color: #84d9ff;
  font-size: 10px;
  font-weight: 850;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.roadmap-branch__icon {
  width: 19px;
  height: 19px;
  color: #84d9ff;
}

.roadmap-branch__icon--theory {
  color: #7aa3ff;
}

.roadmap-branch__icon--commands {
  color: #61d394;
}

.roadmap-branch__icon--practice {
  color: #f2c96d;
}

.roadmap-branch__icon--interviews {
  color: #c690ff;
}

.roadmap-branch__icon--platform {
  color: #69b7ff;
}

.roadmap-branch__node-title {
  font-size: 16px;
  font-weight: 750;
}

.roadmap-branch__node-summary {
  display: -webkit-box;
  margin-top: 6px;
  overflow: hidden;
  color: #aeb6c2;
  font-size: 12px;
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

@media (max-width: 760px) {
  .roadmap-branch {
    grid-template-columns: 1fr;
  }
}

@keyframes branch-enter {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .roadmap-branch {
    animation: none;
  }

  .roadmap-branch__complete-box,
  .roadmap-branch__complete-box span,
  .roadmap-branch__node {
    transition: none;
  }
}
</style>
