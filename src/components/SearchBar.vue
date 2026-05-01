<script setup>
// SearchBar.vue
// Two-way binds to store.searchQuery via v-model.
// No local state needed — the store owns the query.
import { storeToRefs } from 'pinia'
import { useTradeStore } from '../stores/TradeStore.js'

const store = useTradeStore()
const { searchQuery, filteredTrades, totalTrades } = storeToRefs(store)

function clearSearch() {
  searchQuery.value = ''
}
</script>

<template>
  <div class="tp-searchbar" data-test="searchbar-container">
    <div class="tp-searchbar__inner">
      <span class="tp-searchbar__icon" aria-hidden="true">⌕</span>
      <input
        v-model="searchQuery"
        type="search"
        class="tp-searchbar__input"
        placeholder="Search symbol, status, price…"
        autocomplete="off"
        data-test="search-input"
        aria-label="Filter trades"
      />
      <button
        v-if="searchQuery"
        class="tp-searchbar__clear"
        data-test="search-clear-btn"
        aria-label="Clear search"
        @click="clearSearch"
      >
        ✕
      </button>
    </div>
    <span class="tp-searchbar__count" data-test="search-result-count">
      {{ filteredTrades.length }} / {{ totalTrades }} trades
    </span>
  </div>
</template>