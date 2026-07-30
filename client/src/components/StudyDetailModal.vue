<script setup>
import { onBeforeUnmount, watch } from 'vue'
import StudyContentRenderer from './StudyContentRenderer.vue'

const props = defineProps({
  item: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

let previousBodyOverflow = ''

function handleKeydown(event) {
  if (event.key === 'Escape') {
    emit('close')
  }
}

watch(
  () => props.item,
  (item) => {
    if (item) {
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', handleKeydown)
    } else {
      document.body.style.overflow = previousBodyOverflow
      window.removeEventListener('keydown', handleKeydown)
    }
  },
  {
    immediate: true
  }
)

onBeforeUnmount(() => {
  document.body.style.overflow = previousBodyOverflow
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="item"
        class="modal"
        role="dialog"
        aria-modal="true"
        :aria-label="item.title"
        @click.self="$emit('close')"
      >
        <article class="modal__panel">
          <button
            class="modal__close"
            type="button"
            aria-label="Закрыть"
            @click="$emit('close')"
          >
            <span />
          </button>

          <p class="modal__eyebrow">
            {{ item.kicker || 'DevOps заметка' }}
          </p>

          <h2>{{ item.title }}</h2>

          <p
            v-if="item.summary"
            class="modal__summary"
          >
            {{ item.summary }}
          </p>

          <StudyContentRenderer
            :key="item.id"
            :blocks="item.blocks"
          />
        </article>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(5, 7, 10, 0.78);
  backdrop-filter: blur(10px);
}

.modal__panel {
  position: relative;
  width: min(900px, 100%);
  max-height: min(820px, calc(100vh - 48px));
  overflow-y: auto;
  scrollbar-width: none;
  padding: 30px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  color: #f7f8fb;
  background: #101318;
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.45);
}

.modal__panel::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.modal__close {
  position: sticky;
  top: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin: -12px -12px -22px auto;
  border: 0;
  border-radius: 8px;
  color: #aeb6c2;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.06);
}

.modal__close:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.1);
}

.modal__close::before,
.modal__close::after {
  content: '';
  position: absolute;
  width: 13px;
  height: 2px;
  border-radius: 999px;
  background: currentColor;
}

.modal__close::before {
  transform: rotate(45deg);
}

.modal__close::after {
  transform: rotate(-45deg);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition:
    opacity 220ms ease,
    backdrop-filter 220ms ease;
}

.modal-fade-enter-active .modal__panel,
.modal-fade-leave-active .modal__panel {
  transition:
    opacity 260ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  backdrop-filter: blur(0);
}

.modal-fade-enter-from .modal__panel,
.modal-fade-leave-to .modal__panel {
  opacity: 0;
  transform: translateY(10px) scale(0.985);
}

.modal__eyebrow {
  margin: 0 44px 10px 0;
  color: #61d394;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.modal h2 {
  margin: 0 44px 12px 0;
  color: #f7f8fb;
  font-size: clamp(28px, 5vw, 42px);
  line-height: 1.08;
}

.modal__summary {
  max-width: 720px;
  margin: 0 0 8px;
  color: #aeb6c2;
  font-size: 15px;
  line-height: 1.75;
}

@media (max-width: 560px) {
  .modal {
    padding: 12px;
  }

  .modal__panel {
    padding: 22px 16px;
  }
}
</style>
