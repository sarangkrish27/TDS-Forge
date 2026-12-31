<script setup>
import BankView from './BankView.vue'
import { mcq } from '../data/mcq.js'
</script>

<template>
  <BankView kind="mcq" :questions="mcq" />
</template>
