<script setup>
// TradeHeader.vue
// Displays summary stats sourced directly from the Pinia store.
// No props needed — the store IS the single source of truth.
import { storeToRefs } from 'pinia'
import { useTradeStore } from '../stores/TradeStore.js'

const store = useTradeStore()

// storeToRefs keeps reactivity intact when destructuring computed refs.
// Plain destructuring (const { totalTrades } = store) would lose reactivity.
const { totalTrades, executedTrades, pendingTrades, cancelledTrades, isLiveFeedActive } =
  storeToRefs(store)

const { toggleLiveFeed } = store
</script>

<template>
  <header class="tp-header" data-test="trade-header">
    <!-- Branding -->
    <div class="tp-brand" data-test="brand-logo">
      <span class="tp-brand__icon">⬡</span>
      <span class="tp-brand__name">TradePulse</span>
      <span class="tp-brand__sub">Order Management</span>
    </div>

    <!-- Live feed indicator + toggle -->
    <div class="tp-feed-control" data-test="feed-control">
      <span
        class="tp-feed-dot"
        :class="{ 'tp-feed-dot--active': isLiveFeedActive }"
        data-test="feed-status-dot"
      ></span>
      <span class="tp-feed-label" data-test="feed-status-label">
        {{ isLiveFeedActive ? 'LIVE' : 'PAUSED' }}
      </span>
      <button
        class="tp-btn tp-btn--toggle"
        :data-test="isLiveFeedActive ? 'btn-pause-feed' : 'btn-start-feed'"
        @click="toggleLiveFeed"
      >
        {{ isLiveFeedActive ? '⏸ Pause' : '▶ Start' }} Feed
      </button>
    </div>

    <!-- Stats strip -->
    <div class="tp-stats" data-test="stats-strip">
      <div class="tp-stat" data-test="stat-total">
        <span class="tp-stat__value">{{ totalTrades }}</span>
        <span class="tp-stat__label">Total</span>
      </div>
      <div class="tp-stat tp-stat--executed" data-test="stat-executed">
        <span class="tp-stat__value">{{ executedTrades }}</span>
        <span class="tp-stat__label">Executed</span>
      </div>
      <div class="tp-stat tp-stat--pending" data-test="stat-pending">
        <span class="tp-stat__value">{{ pendingTrades }}</span>
        <span class="tp-stat__label">Pending</span>
      </div>
      <div class="tp-stat tp-stat--cancelled" data-test="stat-cancelled">
        <span class="tp-stat__value">{{ cancelledTrades }}</span>
        <span class="tp-stat__label">Cancelled</span>
      </div>
    </div>
  </header>
</template>