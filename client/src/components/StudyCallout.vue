<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },

  tone: {
    type: String,
    default: 'info'
  }
})
</script>

<template>
  <aside
    class="study-callout"
    :class="`study-callout--${tone}`"
  >
    <strong v-if="title">
      {{ title }}
    </strong>

    <p>
      <slot />
    </p>
  </aside>
</template>

<style scoped>
.study-callout {
  margin-top: 22px;
  padding: 16px 18px;
  border: 1px solid rgba(132, 217, 255, 0.2);
  border-radius: 8px;
  background: rgba(132, 217, 255, 0.07);
}

.study-callout--warning {
  border-color: rgba(242, 201, 109, 0.24);
  background: rgba(242, 201, 109, 0.08);
}

.study-callout--success {
  border-color: rgba(97, 211, 148, 0.24);
  background: rgba(97, 211, 148, 0.08);
}

.study-callout strong {
  display: block;
  margin-bottom: 7px;
  color: #f7f8fb;
  font-size: 14px;
}

.study-callout p {
  margin: 0;
  color: #aeb6c2;
  font-size: 14px;
  line-height: 1.7;
}
</style>
