<script setup>
import RoadmapBranch from './RoadmapBranch.vue'

const props = defineProps({
  nodes: {
    type: Array,
    default: () => []
  },

  completedIds: {
    type: Array,
    default: () => []
  }
})

defineEmits(['select', 'toggleComplete'])

</script>

<template>
  <div class="roadmap-tree">
    <RoadmapBranch
      :items="props.nodes"
      :completed-ids="props.completedIds"
      @select="$emit('select', $event)"
      @toggle-complete="$emit('toggleComplete', $event)"
    />
  </div>
</template>

<style scoped>
.roadmap-tree {
  padding: 4px 0 20px;
}

</style>
