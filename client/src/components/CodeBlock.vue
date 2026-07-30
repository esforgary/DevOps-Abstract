<script setup>
defineProps({
  title: {
    type: String,
    default: ''
  },

  code: {
    type: String,
    required: true
  }
})
</script>

<template>
  <section class="code-block">
    <div
      v-if="title"
      class="code-block__title"
    >
      {{ title }}
    </div>

    <pre><code>{{ code }}</code></pre>
  </section>
</template>

<style scoped>
.code-block {
  overflow: hidden;
  margin-top: 22px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 8px;
  background: #090b0e;
}

.code-block__title {
  padding: 10px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  color: #aeb6c2;
  font-size: 12px;
  font-weight: 750;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

pre {
  margin: 0;
  padding: 16px;
  overflow-x: auto;
}

code {
  color: #d7dde7;
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace;
  font-size: 13px;
  line-height: 1.65;
  white-space: pre;
}
</style>
