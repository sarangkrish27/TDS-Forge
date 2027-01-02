<script setup>
import FormattedText from './FormattedText.vue'

defineProps({ format: { type: String, required: true } })
</script>

<template>
  <div class="output-format">
    <strong class="output-format-label">Required output format</strong>
    <FormattedText :text="format" mono />
    <p class="output-format-note">
      Follow it exactly — same labels, keys and order, no extra sections. Type it exactly as
      shown: the exam answer box is plain text only, with no tables or formatting. The AI grader
      checks format as well as content.
    </p>
  </div>
</template>
