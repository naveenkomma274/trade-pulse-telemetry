<script setup>
// TradeTable.vue
// Renders the filtered trade list from the Pinia store.
// Each row gets a unique data-test attribute for stable E2E selectors.
import { storeToRefs } from 'pinia'
import { useTradeStore } from '../stores/TradeStore.js'

const store = useTradeStore()
const { filteredTrades } = storeToRefs(store)
const { updateTradeStatus } = store

/**
 * Formats an ISO timestamp into a readable local string.
 * @param {string} iso
 * @returns {string}
 */
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

/**
 * Returns a CSS class string based on trade status.
 * @param {'Pending'|'Executed'|'Cancelled'} status
 * @returns {string}
 */
function statusClass(status) {
  return {
    Pending: 'tp-badge tp-badge--pending',
    Executed: 'tp-badge tp-badge--executed',
    Cancelled: 'tp-badge tp-badge--cancelled',
  }[status] ?? 'tp-badge'
}
</script>

<template>
  <div class="tp-table-wrapper" data-test="trade-table-wrapper">
    <!-- Empty state -->
    <div v-if="filteredTrades.length === 0" class="tp-empty" data-test="trade-table-empty">
      <span class="tp-empty__icon">◈</span>
      <p>No trades match your filter.</p>
    </div>

    <!-- Trade Table -->
    <table v-else class="tp-table" data-test="trade-table">
      <thead>
        <tr data-test="trade-table-header-row">
          <th data-test="col-header-id">#</th>
          <th data-test="col-header-symbol">Symbol</th>
          <th data-test="col-header-qty">Qty</th>
          <th data-test="col-header-price">Price</th>
          <th data-test="col-header-status">Status</th>
          <th data-test="col-header-time">Time</th>
          <th data-test="col-header-actions">Actions</th>
        </tr>
      </thead>

      <tbody>
        <!--
          KEY insight for interviews:
          :key="trade.id" tells Vue's virtual DOM diffing algorithm exactly
          which row maps to which DOM node. When a new trade is prepended,
          Vue moves existing DOM nodes instead of re-rendering them all —
          this is the "patch" phase of the reactivity cycle.
        -->
        <tr
          v-for="trade in filteredTrades"
          :key="trade.id"
          class="tp-row"
          :class="`tp-row--${trade.status.toLowerCase()}`"
          :data-test="`trade-row-${trade.id}`"
          :data-trade-id="trade.id"
          :data-trade-status="trade.status"
        >
          <!-- ID -->
          <td class="tp-cell tp-cell--id" :data-test="`trade-id-${trade.id}`">
            {{ trade.id }}
          </td>

          <!-- Symbol -->
          <td class="tp-cell tp-cell--symbol" :data-test="`trade-symbol-${trade.id}`">
            {{ trade.symbol }}
          </td>

          <!-- Quantity -->
          <td class="tp-cell tp-cell--qty" :data-test="`trade-qty-${trade.id}`">
            {{ trade.quantity.toLocaleString() }}
          </td>

          <!-- Price -->
          <td class="tp-cell tp-cell--price" :data-test="`trade-price-${trade.id}`">
            ${{ trade.price.toFixed(2) }}
          </td>

          <!-- Status badge -->
          <td class="tp-cell" :data-test="`trade-status-${trade.id}`">
            <span :class="statusClass(trade.status)">{{ trade.status }}</span>
          </td>

          <!-- Timestamp -->
          <td class="tp-cell tp-cell--time" :data-test="`trade-time-${trade.id}`">
            {{ formatTime(trade.timestamp) }}
          </td>

          <!-- Action buttons -->
          <td class="tp-cell tp-cell--actions" :data-test="`trade-actions-${trade.id}`">
            <button
              v-if="trade.status === 'Pending'"
              class="tp-btn tp-btn--execute"
              :data-test="`btn-execute-${trade.id}`"
              title="Execute this trade"
              @click="updateTradeStatus(trade.id, 'Executed')"
            >
              ✓
            </button>
            <button
              v-if="trade.status === 'Pending'"
              class="tp-btn tp-btn--cancel"
              :data-test="`btn-cancel-${trade.id}`"
              title="Cancel this trade"
              @click="updateTradeStatus(trade.id, 'Cancelled')"
            >
              ✕
            </button>
            <span
              v-if="trade.status !== 'Pending'"
              class="tp-cell--no-action"
              :data-test="`trade-no-action-${trade.id}`"
            >—</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>