<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: 'linux@devops-notes:~'
  },

  entries: {
    type: Array,
    default: () => []
  },

  entry: {
    type: Object,
    default: null
  },

  typingSpeed: {
    type: Number,
    default: 42
  },

  resultDelay: {
    type: Number,
    default: 650
  },

})

const typedCommand = ref('')
const isResultVisible = ref(false)
const isCommandTyped = ref(false)
const timerId = ref(null)

const activeEntry = computed(() => {
  return props.entry || props.entries[0] || {
    command: '',
    result: '',
    note: ''
  }
})

const hasResult = computed(() => {
  return Object.prototype.hasOwnProperty.call(activeEntry.value, 'result')
})

const visibleResult = computed(() => {
  return activeEntry.value.result || 'Команда выполнена без вывода.'
})

function clearTimer() {
  if (timerId.value) {
    window.clearTimeout(timerId.value)
    timerId.value = null
  }
}

function schedule(callback, delay) {
  clearTimer()
  timerId.value = window.setTimeout(callback, delay)
}

function typeCommand(position = 0) {
  const command = activeEntry.value.command

  if (position <= command.length) {
    typedCommand.value = command.slice(0, position)
    schedule(() => typeCommand(position + 1), props.typingSpeed)
    return
  }

  isCommandTyped.value = true
}

function restartTyping() {
  clearTimer()
  typedCommand.value = ''
  isResultVisible.value = false
  isCommandTyped.value = false
  typeCommand()
}

function showResult() {
  if (!isCommandTyped.value) {
    return
  }

  isResultVisible.value = true
}

onMounted(() => {
  typeCommand()
})

watch(activeEntry, restartTyping)

onBeforeUnmount(clearTimer)
</script>

<template>
  <section class="command-terminal">
    <div class="command-terminal__header">
      <div
        class="command-terminal__controls"
        aria-hidden="true"
      >
        <span class="command-terminal__control command-terminal__control--close" />
        <span class="command-terminal__control command-terminal__control--minimize" />
        <span class="command-terminal__control command-terminal__control--maximize" />
      </div>

      <span class="command-terminal__title">
        {{ title }}
      </span>
    </div>

    <div class="command-terminal__body">
      <button
        v-if="hasResult"
        class="command-terminal__result-button"
        type="button"
        :disabled="!isCommandTyped || isResultVisible"
        @click="showResult"
      >
        {{ isResultVisible ? 'Результат показан' : 'Посмотреть результат' }}
      </button>

      <div
        v-if="activeEntry.note"
        class="command-terminal__note"
      >
        {{ activeEntry.note }}
      </div>

      <div class="command-terminal__line">
        <span class="command-terminal__prompt">
          $
        </span>

        <pre>{{ typedCommand }}<span class="command-terminal__cursor" /></pre>
      </div>

      <transition name="terminal-result">
        <pre
          v-if="isResultVisible"
          class="command-terminal__result"
        >{{ visibleResult }}</pre>
      </transition>
    </div>
  </section>
</template>

<style scoped>
.command-terminal {
  overflow: hidden;
  margin-top: 30px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 18px;
  background: #080a0d;
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.04);
}

.command-terminal__header {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(180deg, #272a2f, #171a1f);
}

.command-terminal__controls {
  display: flex;
  gap: 8px;
}

.command-terminal__control {
  width: 11px;
  height: 11px;
  border-radius: 50%;
}

.command-terminal__control--close {
  background: #ff5f57;
}

.command-terminal__control--minimize {
  background: #febc2e;
}

.command-terminal__control--maximize {
  background: #28c840;
}

.command-terminal__title {
  position: absolute;
  left: 50%;
  color: #c7ccd4;
  font-size: 12px;
  transform: translateX(-50%);
}

.command-terminal__body {
  position: relative;
  min-height: 220px;
  padding: 24px;
  overflow-x: auto;
  color: #d7dde7;
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace;
  font-size: 14px;
  line-height: 1.65;
}

.command-terminal__result-button {
  position: absolute;
  top: 18px;
  right: 18px;
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 11px;
  border: 1px solid rgba(132, 217, 255, 0.24);
  border-radius: 8px;
  color: #d7f7ff;
  cursor: pointer;
  background: rgba(132, 217, 255, 0.09);
  font-family: Inter, system-ui, sans-serif;
  font-size: 12px;
  font-weight: 650;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    opacity 180ms ease;
}

.command-terminal__result-button:hover:not(:disabled) {
  border-color: rgba(132, 217, 255, 0.48);
  background: rgba(132, 217, 255, 0.14);
}

.command-terminal__result-button:disabled {
  cursor: default;
  opacity: 0.52;
}

.command-terminal__note {
  display: inline-flex;
  max-width: calc(100% - 190px);
  margin-bottom: 16px;
  padding: 5px 9px;
  border: 1px solid rgba(132, 217, 255, 0.2);
  border-radius: 6px;
  color: #84d9ff;
  background: rgba(132, 217, 255, 0.08);
  font-family: Inter, system-ui, sans-serif;
  font-size: 12px;
}

.command-terminal__line {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.command-terminal__prompt {
  flex: 0 0 auto;
  color: #61d394;
  font-weight: 800;
}

pre {
  margin: 0;
  font: inherit;
  white-space: pre-wrap;
}

.command-terminal__cursor {
  display: inline-block;
  width: 8px;
  height: 17px;
  margin-left: 2px;
  vertical-align: -3px;
  background: #d7dde7;
  animation: terminal-cursor 1s steps(2, start) infinite;
}

.command-terminal__result {
  margin-top: 14px;
  color: #aeb6c2;
}

.terminal-result-enter-active {
  transition:
    opacity 220ms ease,
    transform 220ms ease;
}

.terminal-result-enter-from {
  opacity: 0;
  transform: translateY(-4px);
}

@keyframes terminal-cursor {
  50% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .command-terminal__cursor {
    animation: none;
  }

  .terminal-result-enter-active {
    transition: none;
  }
}

@media (max-width: 560px) {
  .command-terminal__body {
    padding-top: 64px;
  }

  .command-terminal__result-button {
    left: 18px;
    right: auto;
  }

  .command-terminal__note {
    max-width: 100%;
  }
}
</style>
