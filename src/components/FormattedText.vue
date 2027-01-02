<script setup>
import { computed } from 'vue'

// Renders plain-text templates literally, the way they are typed in the
// exam's plain-text answer box (no tables, no formatting):
//  - JSON / object-template lines become an indented monospace block,
//  - everything else keeps its line breaks and leading indentation.
const props = defineProps({
  text: { type: String, required: true },
  mono: { type: Boolean, default: false },
})

const isCodeLine = (line) => /^\s*([{}[\]]|"(?:[^"\\]|\\.)*"\s*:)/.test(line)

const blocks = computed(() => {
  const lines = props.text.split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    if (isCodeLine(lines[i])) {
      const code = []
      while (i < lines.length && isCodeLine(lines[i])) {
        code.push(lines[i])
        i++
      }
      out.push({ type: 'code', text: code.join('\n') })
    } else {
      const text = []
      while (i < lines.length && !isCodeLine(lines[i])) {
        text.push(lines[i])
        i++
      }
      const joined = text.join('\n').replace(/^\n+|\n+$/g, '')
      if (joined.trim()) out.push({ type: 'text', text: joined })
    }
  }
  return out
})
</script>

<template>
  <div class="fmt" :class="{ 'fmt-mono': mono }">
    <template v-for="(b, i) in blocks" :key="i">
      <!-- wbr after each | lets long enum values wrap at the separator on
           phones instead of breaking mid-word or scrolling sideways -->
      <pre v-if="b.type === 'code'" class="fmt-code"><template
          v-for="(seg, s) in b.text.split(/(?<=\|)/)"
          :key="s"
          >{{ seg }}<wbr v-if="seg.endsWith('|')" /></template></pre>
      <div v-else class="fmt-text">{{ b.text }}</div>
    </template>
  </div>
</template>
