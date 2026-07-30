<script setup>
import { computed, ref } from 'vue'
import KnowledgeSearch from './KnowledgeSearch.vue'
import RoadmapTree from './RoadmapTree.vue'
import StudyDetailModal from './StudyDetailModal.vue'
import { roadmapSectionGroups, roadmapSections } from '../data/roadmap'

const COMPLETED_NODES_STORAGE_KEY = 'devops-roadmap-completed-nodes'
const LEGACY_COMPLETED_SECTIONS_STORAGE_KEY = 'devops-roadmap-completed-sections'
const STUDY_DAY_SECONDS = 8 * 60 * 60

const openedSectionId = ref(null)
const selectedNode = ref(null)
const completedNodeIds = ref(readCompletedNodeIds())

const studySummary = computed(() => {
  const completedIds = new Set(completedNodeIds.value)
  const groups = roadmapSectionGroups.map((group) => {
    const totalSeconds = group.sections.reduce(
      (total, section) => total + getSectionEstimate(section),
      0
    )
    const completedSeconds = group.sections.reduce(
      (total, section) => total + getSectionCompletedSeconds(section, completedIds),
      0
    )
    const completedCount = group.sections.filter((section) =>
      isSectionCompletedByIds(section, completedIds)
    ).length

    return {
      ...group,
      totalCount: group.sections.length,
      completedCount,
      totalSeconds,
      completedSeconds,
      remainingSeconds: Math.max(0, totalSeconds - completedSeconds)
    }
  })
  const totalSeconds = groups.reduce((total, group) => total + group.totalSeconds, 0)
  const completedSeconds = groups.reduce((total, group) => total + group.completedSeconds, 0)

  return {
    groups,
    totalSeconds,
    completedSeconds,
    remainingSeconds: Math.max(0, totalSeconds - completedSeconds),
    totalCount: roadmapSections.length,
    completedCount: roadmapSections.filter((section) =>
      isSectionCompletedByIds(section, completedIds)
    ).length
  }
})

function getAllNodeIds() {
  return roadmapSections.flatMap((section) => getSectionNodeIds(section))
}

function getSectionNodeIds(section) {
  return section.nodes?.map((node) => node.id).filter(Boolean) || []
}

function readStoredIds(key) {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const savedValue = window.localStorage.getItem(key)
    const parsedValue = JSON.parse(savedValue || '[]')

    return Array.isArray(parsedValue)
      ? parsedValue
      : []
  } catch {
    return []
  }
}

function readCompletedNodeIds() {
  const nodeIds = new Set(getAllNodeIds())
  const savedNodeIds = readStoredIds(COMPLETED_NODES_STORAGE_KEY)
  const legacySectionIds = readStoredIds(LEGACY_COMPLETED_SECTIONS_STORAGE_KEY)
  const migratedNodeIds = legacySectionIds.flatMap((sectionId) => {
    const section = roadmapSections.find((item) => item.id === sectionId)

    return section ? getSectionNodeIds(section) : []
  })

  return [...new Set([...savedNodeIds, ...migratedNodeIds])]
    .filter((nodeId) => nodeIds.has(nodeId))
}

function saveCompletedNodeIds(nodeIds) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      COMPLETED_NODES_STORAGE_KEY,
      JSON.stringify(nodeIds)
    )
  } catch {
    // localStorage can be disabled in private or hardened browser modes.
  }
}

function getSectionEstimate(section) {
  return Number.isFinite(section.estimatedSeconds)
    ? section.estimatedSeconds
    : 0
}

function getNodeEstimate(node) {
  return Number.isFinite(node.estimatedSeconds)
    ? node.estimatedSeconds
    : 0
}

function getSectionCompletedSeconds(section, completedIds) {
  return (section.nodes || []).reduce(
    (total, node) => completedIds.has(node.id)
      ? total + getNodeEstimate(node)
      : total,
    0
  )
}

function isSectionCompletedByIds(section, completedIds) {
  const nodeIds = getSectionNodeIds(section)

  return nodeIds.length > 0 && nodeIds.every((nodeId) => completedIds.has(nodeId))
}

function isSectionCompleted(section) {
  return isSectionCompletedByIds(section, new Set(completedNodeIds.value))
}

function isSectionPartiallyCompleted(section) {
  const completedIds = new Set(completedNodeIds.value)
  const nodeIds = getSectionNodeIds(section)

  return nodeIds.some((nodeId) => completedIds.has(nodeId))
    && !nodeIds.every((nodeId) => completedIds.has(nodeId))
}

function isNodeCompleted(node) {
  return completedNodeIds.value.includes(node.id)
}

function updateCompletedNodeIds(nextNodeIds) {
  completedNodeIds.value = [...new Set(nextNodeIds)]
  saveCompletedNodeIds(completedNodeIds.value)
}

function toggleSectionCompleted(section) {
  const completedIds = new Set(completedNodeIds.value)
  const sectionNodeIds = getSectionNodeIds(section)

  if (isSectionCompletedByIds(section, completedIds)) {
    sectionNodeIds.forEach((nodeId) => completedIds.delete(nodeId))
  } else {
    sectionNodeIds.forEach((nodeId) => completedIds.add(nodeId))
  }

  updateCompletedNodeIds([...completedIds])
}

function toggleNodeCompleted(node) {
  if (!node?.id) {
    return
  }

  const completedIds = new Set(completedNodeIds.value)

  if (completedIds.has(node.id)) {
    completedIds.delete(node.id)
  } else {
    completedIds.add(node.id)
  }

  updateCompletedNodeIds([...completedIds])
}

function toggleSection(id) {
  if (openedSectionId.value === id) {
    openedSectionId.value = null
  } else {
    openedSectionId.value = id
  }
}

function isSectionOpened(id) {
  return openedSectionId.value === id
}

function openNode(node) {
  selectedNode.value = node
}

function openSearchResult(result) {
  openedSectionId.value = result.sectionId
  selectedNode.value = result.node
}

function closeNode() {
  selectedNode.value = null
}

function formatStudyTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return 'Нет оценки'
  }

  if (totalSeconds === 0) {
    return '0 мин'
  }

  const totalMinutes = Math.ceil(totalSeconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) {
    return `≈ ${minutes} мин`
  }

  return minutes > 0
    ? `≈ ${hours} ч ${minutes} мин`
    : `≈ ${hours} ч`
}

function formatCourseTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return 'Нет оценки'
  }

  if (totalSeconds === 0) {
    return '0 ч'
  }

  const totalHours = Math.ceil(totalSeconds / (60 * 60))
  const studyDays = Math.ceil(totalSeconds / STUDY_DAY_SECONDS)

  return `≈ ${totalHours} ч / ${studyDays} уч. д.`
}

function formatDate(dateString) {
  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) {
    return 'Неизвестно'
  }

  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date)
}
</script>

<template>
  <main class="knowledge">
    <header class="knowledge__header">
      <div>
        <p class="knowledge__eyebrow">
          DevOps Roadmap
        </p>

        <h1 class="knowledge__title">
          Изученный материал
        </h1>

        <p class="knowledge__subtitle">
          Роадмап, памятки, примеры и пройденные темы
        </p>
      </div>

      <div class="knowledge__tools">
        <KnowledgeSearch
          :sections="roadmapSections"
          @select="openSearchResult"
        />

        <div class="knowledge__counter-shell">
          <div
            class="knowledge__counter"
            tabindex="0"
            aria-describedby="study-summary"
          >
            <strong>{{ roadmapSections.length }}</strong>
            <span>разделов</span>
          </div>

          <div
            id="study-summary"
            class="study-summary"
            role="tooltip"
          >
            <p class="study-summary__eyebrow">
              Время курса
            </p>

            <p class="study-summary__total">
              Осталось {{ formatCourseTime(studySummary.remainingSeconds) }}
            </p>

            <p class="study-summary__note">
              1 учебный день = 8 часов практики.
            </p>

            <ul class="study-summary__groups">
              <li
                v-for="group in studySummary.groups"
                :key="group.id"
              >
                <span>
                  {{ group.title }}
                </span>

                <strong>
                  {{ formatCourseTime(group.remainingSeconds) }}
                </strong>

                <small>
                  {{ group.completedCount }} / {{ group.totalCount }} изучено, полный объем {{ formatCourseTime(group.totalSeconds) }}, снято {{ formatCourseTime(group.completedSeconds) }}
                </small>
              </li>
            </ul>

            <div class="study-summary__footer">
              <span>Весь курс осталось</span>
              <strong>{{ formatCourseTime(studySummary.remainingSeconds) }}</strong>

              <small>
                Полный объем {{ formatCourseTime(studySummary.totalSeconds) }}, снято {{ formatCourseTime(studySummary.completedSeconds) }}
              </small>
            </div>
          </div>
        </div>
      </div>
    </header>

    <div class="section-groups">
      <section
        v-for="group in roadmapSectionGroups"
        :key="group.id"
        class="section-group"
      >
        <header class="section-group__header">
          <div>
            <p class="section-group__eyebrow">
              {{ group.id === 'core' ? 'Roadmap base' : 'Production add-ons' }}
            </p>

            <h2>
              {{ group.title }}
            </h2>

            <p>
              {{ group.description }}
            </p>
          </div>
        </header>

        <ul class="section-list">
          <li
            v-for="section in group.sections"
            :key="section.id"
          >
            <article
              class="section"
              :class="{
                'section--opened': isSectionOpened(section.id),
                'section--completed': isSectionCompleted(section),
                'section--partial': isSectionPartiallyCompleted(section)
              }"
            >
              <div class="section__header">
                <button
                  class="section__button"
                  type="button"
                  :aria-expanded="isSectionOpened(section.id)"
                  :aria-controls="`section-tree-${section.id}`"
                  @click="toggleSection(section.id)"
                >
                  <span class="section__logo" aria-hidden="true">
                    {{ section.icon }}
                  </span>

                  <span class="section__information">
                    <span class="section__title">
                      {{ section.title }}
                    </span>

                    <span class="section__preview">
                      {{ section.shortDescription }}
                    </span>

                    <span class="section__compact-estimate">
                      На изучение {{ formatStudyTime(section.estimatedSeconds) }}
                    </span>
                  </span>

                  <span class="section__metadata">
                    <span class="section__metadata-label">
                      На изучение
                    </span>

                    <span class="section__metadata-value">
                      {{ formatStudyTime(section.estimatedSeconds) }}
                    </span>
                  </span>

                  <span class="section__metadata">
                    <span class="section__metadata-label">
                      Последнее изменение
                    </span>

                    <time
                      class="section__metadata-value"
                      :datetime="section.updatedAt"
                    >
                      {{ formatDate(section.updatedAt) }}
                    </time>
                  </span>
                </button>

                <label
                  class="section__complete"
                  :title="isSectionCompleted(section) ? 'Изучено полностью' : isSectionPartiallyCompleted(section) ? 'Изучено частично' : 'Не изучено'"
                >
                  <input
                    class="section__complete-input"
                    type="checkbox"
                    :checked="isSectionCompleted(section)"
                    :aria-label="`Изучено: ${section.title}`"
                    @click.stop
                    @change.stop="toggleSectionCompleted(section)"
                  >

                  <span
                    class="section__complete-box"
                    :class="{ 'section__complete-box--partial': isSectionPartiallyCompleted(section) }"
                    aria-hidden="true"
                  >
                    <span />
                  </span>
                </label>

                <button
                  class="section__arrow-button"
                  type="button"
                  :aria-expanded="isSectionOpened(section.id)"
                  :aria-controls="`section-tree-${section.id}`"
                  :aria-label="isSectionOpened(section.id) ? `Свернуть ${section.title}` : `Развернуть ${section.title}`"
                  @click="toggleSection(section.id)"
                >
                  <span class="section__arrow" aria-hidden="true">
                    <span />
                  </span>
                </button>
              </div>

              <div
                :id="`section-tree-${section.id}`"
                class="section__tree-wrapper"
                :class="{
                  'section__tree-wrapper--opened': isSectionOpened(section.id)
                }"
              >
                <div class="section__tree-inner">
                  <div class="section__tree-intro">
                    <p>
                      {{ section.description }}
                    </p>
                  </div>

                  <RoadmapTree
                    :nodes="section.nodes"
                    :completed-ids="completedNodeIds"
                    @select="openNode"
                    @toggle-complete="toggleNodeCompleted"
                  />
                </div>
              </div>
            </article>
          </li>
        </ul>
      </section>
    </div>

    <StudyDetailModal
      :item="selectedNode"
      @close="closeNode"
    />
  </main>
</template>

<style scoped>
.knowledge {
  --surface: #15181d;
  --surface-hover: #191d23;
  --border: rgba(255, 255, 255, 0.08);
  --border-hover: rgba(255, 255, 255, 0.15);
  --text-primary: #f4f6f8;
  --text-secondary: #a4abb5;
  --text-muted: #747c87;
  --accent: #7c8cff;
  --accent-soft: rgba(124, 140, 255, 0.12);

  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 54px 0 100px;
  color: var(--text-primary);
}

.knowledge__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 26px;
}

.knowledge__tools {
  --knowledge-tool-height: 54px;

  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
}

.knowledge__counter-shell {
  position: relative;
  display: flex;
  flex: 0 0 auto;
}

.knowledge__eyebrow {
  margin: 0 0 8px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.knowledge__title {
  margin: 0;
  font-size: clamp(30px, 5vw, 44px);
  font-weight: 750;
}

.knowledge__subtitle {
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 15px;
}

.knowledge__counter {
  display: flex;
  align-items: center;
  gap: 7px;
  height: var(--knowledge-tool-height);
  padding: 11px 15px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  cursor: default;
  transition:
    border-color 220ms ease,
    background-color 220ms ease;
}

.knowledge__counter:hover,
.knowledge__counter:focus-visible {
  border-color: rgba(124, 140, 255, 0.42);
  background: var(--surface-hover);
}

.knowledge__counter:focus-visible {
  outline: 2px solid rgba(124, 140, 255, 0.28);
  outline-offset: 3px;
}

.knowledge__counter strong {
  font-size: 18px;
}

.knowledge__counter span {
  color: var(--text-muted);
  font-size: 13px;
}

.study-summary {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 30;
  width: min(390px, calc(100vw - 28px));
  padding: 16px;
  border: 1px solid rgba(124, 140, 255, 0.24);
  border-radius: 14px;
  background: rgba(18, 21, 27, 0.98);
  box-shadow: 0 22px 55px rgba(0, 0, 0, 0.36);
  opacity: 0;
  pointer-events: none;
  transform: translateY(-6px) scale(0.98);
  transform-origin: top right;
  visibility: hidden;
  transition:
    opacity 180ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    visibility 180ms ease;
}

.knowledge__counter-shell:hover .study-summary,
.knowledge__counter-shell:focus-within .study-summary {
  opacity: 1;
  transform: translateY(0) scale(1);
  visibility: visible;
}

.study-summary__eyebrow {
  margin: 0 0 7px;
  color: #84d9ff;
  font-size: 10px;
  font-weight: 850;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.study-summary__total {
  margin: 0;
  color: var(--text-primary);
  font-size: 20px;
  font-weight: 780;
}

.study-summary__note {
  margin: 6px 0 0;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.45;
}

.study-summary__groups {
  display: grid;
  gap: 10px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.study-summary__groups li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 4px 12px;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
}

.study-summary__groups span,
.study-summary__footer span {
  color: var(--text-secondary);
  font-size: 13px;
}

.study-summary__groups strong,
.study-summary__footer strong {
  color: var(--accent);
  font-size: 13px;
  white-space: nowrap;
}

.study-summary__groups small {
  grid-column: 1 / -1;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.35;
}

.study-summary__footer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 5px 12px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.study-summary__footer small {
  grid-column: 1 / -1;
  color: var(--text-muted);
  font-size: 11px;
  line-height: 1.35;
}

.section-groups {
  display: grid;
  gap: 38px;
}

.section-group {
  min-width: 0;
}

.section-group__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 14px;
}

.section-group__eyebrow {
  margin: 0 0 7px;
  color: #84d9ff;
  font-size: 10px;
  font-weight: 850;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.section-group__header h2 {
  margin: 0;
  color: var(--text-primary);
  font-size: clamp(22px, 3.4vw, 31px);
  font-weight: 800;
}

.section-group__header p {
  max-width: 780px;
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.section-list {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.section {
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--surface);
  transition:
    background-color 220ms ease,
    border-color 220ms ease,
    box-shadow 220ms ease,
    transform 220ms ease;
}

.section:hover {
  border-color: var(--border-hover);
  background: var(--surface-hover);
  transform: translateY(-1px);
}

.section--opened {
  border-color: rgba(124, 140, 255, 0.3);
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.22);
}

.section--completed {
  border-color: rgba(95, 232, 176, 0.22);
}

.section--partial {
  border-color: rgba(95, 232, 176, 0.18);
}

.section--completed .section__title {
  color: #aef4d3;
}

.section__header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 30px 36px;
  align-items: center;
  gap: 12px;
  min-height: 82px;
  padding: 16px 20px;
}

.section__complete {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  cursor: pointer;
}

.section__complete-input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.section__complete-box {
  position: relative;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1px solid rgba(164, 171, 181, 0.42);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.04);
  color: #0f1716;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    transform 180ms ease;
}

.section__complete-box::before {
  content: '';
  position: absolute;
  width: 10px;
  height: 2px;
  border-radius: 999px;
  background: #5fe8b0;
  opacity: 0;
  transform: scaleX(0.6);
  transition:
    opacity 160ms ease,
    transform 180ms ease;
}

.section__complete-box span {
  width: 10px;
  height: 6px;
  margin-top: -2px;
  border-bottom: 2px solid currentColor;
  border-left: 2px solid currentColor;
  opacity: 0;
  transform: rotate(-45deg) scale(0.7);
  transition:
    opacity 160ms ease,
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.section__complete:hover .section__complete-box,
.section__complete-input:focus-visible + .section__complete-box {
  border-color: rgba(95, 232, 176, 0.76);
}

.section__complete-input:focus-visible + .section__complete-box {
  outline: 2px solid rgba(95, 232, 176, 0.25);
  outline-offset: 3px;
}

.section__complete-input:checked + .section__complete-box {
  border-color: rgba(95, 232, 176, 0.85);
  background: #5fe8b0;
}

.section__complete-box--partial {
  border-color: rgba(95, 232, 176, 0.72);
  background: rgba(95, 232, 176, 0.08);
}

.section__complete-box--partial::before {
  opacity: 1;
  transform: scaleX(1);
}

.section__complete-input:checked + .section__complete-box::before {
  opacity: 0;
}

.section__complete-input:checked + .section__complete-box span {
  opacity: 1;
  transform: rotate(-45deg) scale(1);
}

.section__button {
  display: grid;
  grid-template-columns:
    48px
    minmax(220px, 1fr)
    minmax(110px, 0.25fr)
    minmax(180px, 0.45fr);
  align-items: center;
  gap: 16px;
  width: 100%;
  min-height: 0;
  padding: 0;
  border: 0;
  color: inherit;
  cursor: pointer;
  background: transparent;
  text-align: left;
}

.section__button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

.section__arrow-button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  color: inherit;
  cursor: pointer;
  background: transparent;
}

.section__arrow-button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.section__logo {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 13px;
  background: var(--accent-soft);
  font-size: 23px;
}

.section__information {
  min-width: 0;
}

.section__title,
.section__preview,
.section__compact-estimate,
.section__metadata-label,
.section__metadata-value {
  display: block;
}

.section__title {
  margin-bottom: 6px;
  overflow: hidden;
  color: var(--text-primary);
  font-size: 15px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.section__button:hover .section__title {
  color: var(--accent);
}

.section__preview {
  overflow: hidden;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.section__compact-estimate {
  display: none;
  margin-top: 5px;
  color: var(--accent);
  font-size: 11px;
  font-weight: 650;
}

.section__metadata {
  min-width: 0;
}

.section__metadata-label {
  margin-bottom: 5px;
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.section__metadata-value {
  overflow: hidden;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.section__arrow {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  overflow: hidden;
  border-radius: 10px;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.04);
  transition:
    color 220ms ease,
    background-color 220ms ease,
    transform 350ms cubic-bezier(0.22, 1, 0.36, 1);
}

.section__arrow span {
  width: 9px;
  height: 9px;
  margin-top: -4px;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: rotate(45deg);
}

.section--opened .section__arrow {
  color: var(--accent);
  background: var(--accent-soft);
  transform: rotate(180deg);
}

.section__tree-wrapper {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 140ms ease;
}

.section__tree-wrapper--opened {
  grid-template-rows: 1fr;
  opacity: 1;
}

.section__tree-inner {
  min-height: 0;
  overflow: hidden;
  padding: 0 20px;
}

.section__tree-wrapper--opened .section__tree-inner {
  padding-bottom: 22px;
}

.section__tree-intro {
  margin-bottom: 20px;
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.13);
}

.section__tree-intro p {
  max-width: 780px;
  margin: 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.7;
}

@media (max-width: 900px) {
  .section__button {
    grid-template-columns: 48px minmax(0, 1fr);
  }

  .section__metadata {
    display: none;
  }

  .section__compact-estimate {
    display: block;
  }
}

@media (max-width: 560px) {
  .knowledge {
    width: min(100% - 20px, 1180px);
    padding-top: 30px;
  }

  .knowledge__header {
    display: grid;
    gap: 16px;
    align-items: flex-start;
  }

  .knowledge__tools {
    width: 100%;
    justify-content: flex-end;
  }

  .section-groups {
    gap: 28px;
  }

  .knowledge__counter {
    padding: 10px 12px;
  }

  .study-summary {
    width: min(300px, calc(100vw - 20px));
  }

  .section__header {
    grid-template-columns: minmax(0, 1fr) 28px 36px;
    gap: 10px;
    min-height: 74px;
    padding: 13px;
  }

  .section__complete {
    width: 28px;
    height: 28px;
  }

  .section__button {
    grid-template-columns: 44px minmax(0, 1fr);
    gap: 12px;
  }

  .section__logo {
    width: 44px;
    height: 44px;
  }

  .section__tree-inner {
    padding: 0 13px;
  }

  .section__tree-wrapper--opened .section__tree-inner {
    padding-bottom: 13px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .section,
  .section__complete-box,
  .section__arrow,
  .section__arrow-button,
  .section__tree-wrapper {
    transition: none;
  }
}
</style>
