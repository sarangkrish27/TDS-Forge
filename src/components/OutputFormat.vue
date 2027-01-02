<script setup>
import FormattedText from './FormattedText.vue'

defineProps({ format: { type: String, required: true } })
</script>

<template>
  <div class="output-format">
    <strong class="output-format-label">Required output format</strong>
    <FormattedText :text="format" mono />
    <p class="output-format-note">
      Follow it exactly — same labels, keys, columns and order, no extra sections. The AI grader
      checks format as well as content.
    </p>
  </div>
</template>
