<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },

  accent: {
    type: String,
    default: 'Заметка'
  }
})
</script>

<template>
  <section class="study-paragraph">
    <span class="study-paragraph__accent">
      {{ accent }}
    </span>

    <h2 v-if="title">
      {{ title }}
    </h2>

    <p>
      <slot />
    </p>
  </section>
</template>

<style scoped>
.study-paragraph {
  padding: 22px 0 4px;
}

.study-paragraph__accent {
  display: inline-flex;
  margin-bottom: 10px;
  color: #84d9ff;
  font-size: 12px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.study-paragraph h2 {
  margin: 0 0 10px;
  color: #f7f8fb;
  font-size: 25px;
  line-height: 1.22;
}

.study-paragraph p {
  max-width: 760px;
  margin: 0;
  color: #aeb6c2;
  font-size: 16px;
  line-height: 1.82;
}
</style>
