<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },

  items: {
    type: Array,
    default: () => []
  }
})

const openedItem = ref(null)

const normalizedItems = computed(() =>
  props.items.map((item, index) => {
    const isTextItem = typeof item === 'string'

    return {
      key: isTextItem ? `${item}-${index}` : item.title || item.text || index,
      title: isTextItem ? item : item.title || item.text,
      text: isTextItem ? '' : item.text || '',
      canExpand: !isTextItem && Boolean(item.text)
    }
  })
)

function toggleItem(key, canExpand) {
  if (!canExpand) {
    return
  }

  openedItem.value = openedItem.value === key ? null : key
}

watch(
  () => props.items,
  () => {
    openedItem.value = null
  }
)
</script>

<template>
  <section class="marked-list">
    <h2 v-if="title">
      {{ title }}
    </h2>

    <ul>
      <li
        v-for="item in normalizedItems"
        :key="item.key"
        :class="{ 'marked-list__item--open': openedItem === item.key }"
      >
        <button
          class="marked-list__button"
          type="button"
          :disabled="!item.canExpand"
          :aria-expanded="item.canExpand ? openedItem === item.key : undefined"
          @click="toggleItem(item.key, item.canExpand)"
        >
          <span class="marked-list__marker" />
          <span class="marked-list__title">{{ item.title }}</span>
          <span
            class="marked-list__chevron"
            :class="{ 'marked-list__chevron--hidden': !item.canExpand }"
            aria-hidden="true"
          />
        </button>

        <div
          v-if="item.canExpand"
          class="marked-list__details"
        >
          <div>
            <p>{{ item.text }}</p>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.marked-list {
  padding: 26px 0 4px;
}

.marked-list h2 {
  margin: 0 0 16px;
  color: #f7f8fb;
  font-size: 24px;
}

.marked-list ul {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.marked-list li {
  min-height: 62px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.035);
}

.marked-list li:has(.marked-list__button:not(:disabled)) {
  cursor: pointer;
}

.marked-list__marker {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #f2c96d;
  box-shadow: 0 0 0 5px rgba(242, 201, 109, 0.12);
}

.marked-list__button {
  display: grid;
  grid-template-columns: 14px minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 14px;
  width: 100%;
  min-height: 60px;
  min-width: 0;
  padding: 14px 18px;
  border: 0;
  color: inherit;
  font: inherit;
  text-align: left;
  background: transparent;
}

.marked-list__button:disabled {
  cursor: default;
}

.marked-list__button:focus-visible {
  outline: 2px solid rgba(122, 163, 255, 0.85);
  outline-offset: 4px;
  border-radius: 6px;
}

.marked-list__title {
  min-width: 0;
  overflow: hidden;
  color: #f7f8fb;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.marked-list__chevron {
  width: 9px;
  height: 9px;
  border-right: 2px solid #9aa4b2;
  border-bottom: 2px solid #9aa4b2;
  transform: rotate(45deg);
  transition: transform 180ms ease, border-color 180ms ease;
}

.marked-list__chevron--hidden {
  opacity: 0;
}

.marked-list__item--open .marked-list__chevron {
  border-color: #7aa3ff;
  transform: rotate(225deg);
}

.marked-list__details {
  display: grid;
  grid-template-rows: 0fr;
  padding: 0 18px 0 46px;
  margin-top: 0;
  overflow: hidden;
  opacity: 1;
  transition:
    grid-template-rows 150ms cubic-bezier(0.22, 1, 0.36, 1),
    margin-top 120ms ease;
}

.marked-list__item--open .marked-list__details {
  grid-template-rows: 1fr;
  margin-top: -3px;
  padding-bottom: 14px;
}

.marked-list__details > div {
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

@starting-style {
  .marked-list__item--open .marked-list__details {
    grid-template-rows: 0fr;
    margin-top: 0;
  }
}

.marked-list p {
  margin: 0;
  color: #aeb6c2;
  font-size: 14px;
  line-height: 1.65;
}

@media (prefers-reduced-motion: reduce) {
  .marked-list__chevron,
  .marked-list__details {
    transition: none;
  }
}
</style>
