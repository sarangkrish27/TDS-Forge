<script setup>
import BankView from './BankView.vue'
import { msq } from '../data/msq.js'
</script>

<template>
  <BankView kind="msq" :questions="msq" />
</template>
