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

const activeTabIndex = ref(0)

const activeItem = computed(() => props.items[activeTabIndex.value] || props.items[0] || null)

function isDetailedStep(step) {
  return typeof step === 'object' && step !== null
}

function selectTab(index) {
  activeTabIndex.value = index
}

watch(
  () => props.items,
  () => {
    activeTabIndex.value = 0
  }
)
</script>

<template>
  <section class="practice-guide">
    <h2 v-if="title">
      {{ title }}
    </h2>

    <div
      v-if="items.length"
      class="practice-tabs"
      role="tablist"
      aria-label="Практические инструкции"
    >
      <button
        v-for="(item, index) in items"
        :id="`practice-tab-${index}`"
        :key="item.title || index"
        class="practice-tabs__button"
        :class="{ 'practice-tabs__button--active': activeTabIndex === index }"
        type="button"
        role="tab"
        :aria-selected="activeTabIndex === index"
        :aria-controls="`practice-panel-${index}`"
        @click="selectTab(index)"
      >
        <span class="practice-tabs__number">
          {{ index + 1 }}
        </span>

        <span class="practice-tabs__copy">
          <span class="practice-tabs__title">
            {{ item.title }}
          </span>

          <span
            v-if="item.goal"
            class="practice-tabs__description"
          >
            {{ item.goal }}
          </span>
        </span>
      </button>
    </div>

    <Transition name="practice-panel">
      <article
        v-if="activeItem"
        :id="`practice-panel-${activeTabIndex}`"
        :key="activeItem.title"
        class="practice-guide__item"
        role="tabpanel"
        :aria-labelledby="`practice-tab-${activeTabIndex}`"
      >
        <div class="practice-guide__header">
          <span class="practice-guide__number">
            {{ activeTabIndex + 1 }}
          </span>

          <div class="practice-guide__headline">
            <h3>{{ activeItem.title }}</h3>
            <p v-if="activeItem.goal">{{ activeItem.goal }}</p>
          </div>
        </div>

        <ol
          v-if="activeItem.steps?.length"
          class="practice-guide__steps"
        >
          <li
            v-for="(step, stepIndex) in activeItem.steps"
            :key="isDetailedStep(step) ? step.title || step.text || stepIndex : step"
          >
            <template v-if="isDetailedStep(step)">
              <span class="practice-guide__step-title">
                {{ step.title }}
              </span>

              <p v-if="step.text">
                {{ step.text }}
              </p>

              <div
                v-if="step.commands?.length"
                class="practice-guide__commands practice-guide__commands--step"
              >
                <code
                  v-for="command in step.commands"
                  :key="command"
                >
                  {{ command }}
                </code>
              </div>

              <p
                v-if="step.result"
                class="practice-guide__note"
              >
                <span>Результат:</span> {{ step.result }}
              </p>

              <p
                v-if="step.verify"
                class="practice-guide__note"
              >
                <span>Проверка:</span> {{ step.verify }}
              </p>

              <p
                v-if="step.warning"
                class="practice-guide__warning"
              >
                <span>Осторожно:</span> {{ step.warning }}
              </p>
            </template>

            <template v-else>
              {{ step }}
            </template>
          </li>
        </ol>

        <div
          v-if="activeItem.commands?.length"
          class="practice-guide__commands"
        >
          <code
            v-for="command in activeItem.commands"
            :key="command"
          >
            {{ command }}
          </code>
        </div>

        <p
          v-if="activeItem.check"
          class="practice-guide__check"
        >
          {{ activeItem.check }}
        </p>
      </article>
    </Transition>
  </section>
</template>

<style scoped>
.practice-guide {
  padding: 30px 0 4px;
}

.practice-guide h2 {
  margin: 0 0 16px;
  color: #f7f8fb;
  font-size: 24px;
}

.practice-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 14px;
}

button.practice-tabs__button {
  appearance: none;
  -webkit-appearance: none;
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  width: 100%;
  min-width: 0;
  min-height: 64px;
  margin: 0;
  padding: 10px 12px;
  border: 1px solid rgba(132, 180, 255, 0.24);
  border-radius: 8px;
  color: #f7f8fb;
  cursor: pointer;
  background: #15181d;
  box-shadow: none;
  text-align: left;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    color 180ms ease,
    transform 180ms ease;
}

button.practice-tabs__button:hover,
button.practice-tabs__button--active {
  border-color: rgba(132, 217, 255, 0.55);
  background: rgba(132, 217, 255, 0.08);
}

button.practice-tabs__button:hover {
  transform: translateY(-1px);
}

.practice-tabs__number,
.practice-guide__number {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid rgba(132, 217, 255, 0.26);
  border-radius: 8px;
  color: #84d9ff;
  background: rgba(132, 217, 255, 0.08);
  font-size: 14px;
  font-weight: 850;
}

button.practice-tabs__button--active .practice-tabs__number {
  border-color: rgba(97, 211, 148, 0.36);
  color: #61d394;
  background: rgba(97, 211, 148, 0.1);
}

.practice-tabs__copy,
.practice-guide__headline {
  min-width: 0;
}

.practice-tabs__copy {
  display: grid;
  gap: 5px;
}

.practice-tabs__title,
.practice-tabs__description {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.practice-tabs__title {
  color: #f7f8fb;
  font-size: 14px;
  font-weight: 800;
}

.practice-tabs__description {
  color: #aeb6c2;
  font-size: 12px;
  line-height: 1.35;
}

.practice-guide__item {
  min-width: 0;
  padding: 18px;
  border: 1px solid rgba(132, 180, 255, 0.28);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.035);
}

.practice-guide__header {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.practice-guide h3 {
  margin: 0;
  overflow: hidden;
  color: #f7f8fb;
  font-size: 17px;
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.practice-guide p {
  margin: 6px 0 0;
  color: #aeb6c2;
  font-size: 14px;
  line-height: 1.6;
}

.practice-guide__headline p {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.practice-guide__steps {
  display: grid;
  gap: 12px;
  margin: 16px 0 0;
  padding-left: 20px;
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.6;
}

.practice-guide__steps li::marker {
  color: #61d394;
  font-weight: 800;
}

.practice-guide__step-title {
  display: block;
  color: #f7f8fb;
  font-weight: 800;
}

.practice-guide__steps p {
  margin-top: 5px;
}

.practice-guide__commands {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.practice-guide__commands--step {
  margin-top: 9px;
}

.practice-guide code {
  display: inline-flex;
  max-width: 100%;
  padding: 4px 7px;
  border: 1px solid rgba(97, 211, 148, 0.18);
  border-radius: 6px;
  color: #baf4d1;
  background: rgba(97, 211, 148, 0.08);
  font-family: "Cascadia Code", Consolas, monospace;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.practice-guide__check {
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.practice-guide__note,
.practice-guide__warning {
  padding-left: 10px;
  border-left: 2px solid rgba(132, 217, 255, 0.28);
}

.practice-guide__warning {
  border-left-color: rgba(242, 201, 109, 0.55);
}

.practice-guide__note span,
.practice-guide__warning span {
  color: #f7f8fb;
  font-weight: 800;
}

.practice-panel-enter-active,
.practice-panel-leave-active {
  transition:
    opacity 90ms ease,
    transform 90ms ease;
}

.practice-panel-enter-from,
.practice-panel-leave-to {
  opacity: 0;
  transform: translateY(4px);
}

@media (max-width: 680px) {
  .practice-guide {
    padding-top: 24px;
  }

  .practice-guide h2 {
    margin-bottom: 12px;
    font-size: 21px;
  }

  .practice-tabs {
    grid-template-columns: 1fr;
  }

  button.practice-tabs__button {
    min-height: 58px;
  }

  .practice-guide__item {
    padding: 14px;
  }

  .practice-guide h3 {
    white-space: normal;
  }

  .practice-guide__steps {
    padding-left: 18px;
    font-size: 13px;
  }
}

@media (prefers-reduced-motion: reduce) {
  button.practice-tabs__button,
  .practice-panel-enter-active,
  .practice-panel-leave-active {
    transition: none;
  }
}
</style>
