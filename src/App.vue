<script setup>
// App.vue — Root shell. Bootstraps the store's live feed and composes all panels.
import { onMounted, onUnmounted } from 'vue'
import { useTradeStore } from './stores/TradeStore.js'
import TradeHeader from './components/TradeHeader.vue'
import SearchBar from './components/SearchBar.vue'
import TradeTable from './components/TradeTable.vue'

const store = useTradeStore()

// Start the live feed automatically when the app mounts.
// onMounted / onUnmounted are the Composition API replacements for
// created/beforeDestroy in the Options API.
onMounted(() => store.startLiveFeed(5000))
onUnmounted(() => store.stopLiveFeed())
</script>

<template>
  <div class="tp-app" data-test="app-root">
    <TradeHeader />
    <main class="tp-main" data-test="main-content">
      <SearchBar />
      <TradeTable />
    </main>
  </div>
</template>