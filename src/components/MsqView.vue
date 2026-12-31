<script setup>
import BankView from './BankView.vue'
import { msq } from '../data/msq.js'

defineProps({ initialTopic: { type: String, default: '' } })
</script>

<template>
  <BankView kind="msq" :questions="msq" :initial-topic="initialTopic" />
</template>
