<script setup>
import BankView from './BankView.vue'
import { mcq } from '../data/mcq.js'

defineProps({ initialTopic: { type: String, default: '' } })
</script>

<template>
  <BankView kind="mcq" :questions="mcq" :initial-topic="initialTopic" />
</template>
