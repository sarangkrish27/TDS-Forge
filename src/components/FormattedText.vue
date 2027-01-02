<script setup>
import { computed } from 'vue'

// Renders plain-text templates the way they are meant to be read:
//  - consecutive "a | b | c" lines become a real table (header row first),
//  - JSON / object-template lines become an indented monospace block,
//  - everything else keeps its line breaks and leading indentation.
const props = defineProps({
  text: { type: String, required: true },
  mono: { type: Boolean, default: false },
})

const isTableLine = (line) => (line.match(/ \| /g) || []).length >= 2
const isCodeLine = (line) => /^\s*([{}[\]]|"(?:[^"\\]|\\.)*"\s*:)/.test(line)

const blocks = computed(() => {
  const lines = props.text.split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (isTableLine(line)) {
      const rows = []
      while (i < lines.length && isTableLine(lines[i])) {
        rows.push(lines[i].split(' | ').map((c) => c.trim()))
        i++
      }
      out.push({ type: 'table', head: rows[0], rows: rows.slice(1) })
    } else if (isCodeLine(line)) {
      const code = []
      while (i < lines.length && isCodeLine(lines[i])) {
        code.push(lines[i])
        i++
      }
      out.push({ type: 'code', text: code.join('\n') })
    } else {
      const text = []
      while (i < lines.length && !isTableLine(lines[i]) && !isCodeLine(lines[i])) {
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
      <div v-if="b.type === 'table'" class="fmt-table-wrap">
        <table class="fmt-table">
          <thead>
            <tr>
              <th v-for="(c, j) in b.head" :key="j">{{ c }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, r) in b.rows" :key="r">
              <td v-for="(c, j) in row" :key="j">{{ c }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- wbr after each | lets long enum values wrap at the separator on
           phones instead of breaking mid-word or scrolling sideways -->
      <pre v-else-if="b.type === 'code'" class="fmt-code"><template
          v-for="(seg, s) in b.text.split(/(?<=\|)/)"
          :key="s"
          >{{ seg }}<wbr v-if="seg.endsWith('|')" /></template></pre>
      <div v-else class="fmt-text">{{ b.text }}</div>
    </template>
  </div>
</template>
