// src/stores/TradeStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// ─── Mock Data Helpers ────────────────────────────────────────────────────────

const SYMBOLS = ['AAPL', 'TSLA', 'GOOGL', 'MSFT', 'AMZN', 'NVDA', 'META', 'NFLX', 'AMD', 'INTC']
const STATUSES = ['Pending', 'Executed', 'Cancelled']

let _idCounter = 1

/**
 * Generates a single mock Trade object.
 * @param {Partial<Trade>} overrides - Optional field overrides.
 * @returns {Trade}
 */
function generateTrade(overrides = {}) {
  const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
  const status = STATUSES[Math.floor(Math.random() * STATUSES.length)]
  return {
    id: _idCounter++,
    symbol,
    quantity: Math.floor(Math.random() * 500) + 1,
    price: parseFloat((Math.random() * 900 + 50).toFixed(2)),
    status,
    timestamp: new Date().toISOString(),
    ...overrides,
  }
}

/**
 * Generates an array of seed trades for initial state.
 * @param {number} count
 * @returns {Trade[]}
 */
function generateSeedTrades(count = 12) {
  return Array.from({ length: count }, () => {
    const trade = generateTrade()
    // Spread timestamps back in time for a realistic seed set
    const minutesAgo = Math.floor(Math.random() * 120)
    trade.timestamp = new Date(Date.now() - minutesAgo * 60_000).toISOString()
    return trade
  })
}

// ─── Store Definition ─────────────────────────────────────────────────────────

export const useTradeStore = defineStore('trades', () => {
  // ── State ──────────────────────────────────────────────────────────────────

  /** @type {import('vue').Ref<Trade[]>} Master list of all trades */
  const trades = ref(generateSeedTrades(12))

  /** @type {import('vue').Ref<string>} Live search query bound to SearchBar */
  const searchQuery = ref('')

  /** @type {import('vue').Ref<number|null>} Handle for the live-feed interval */
  const _intervalHandle = ref(null)

  /** @type {import('vue').Ref<boolean>} Whether the live feed is active */
  const isLiveFeedActive = ref(false)

  // ── Computed (Getters) ─────────────────────────────────────────────────────

  /**
   * Filtered trades based on the current searchQuery.
   * Searches across symbol, status, id, and price.
   *
   * Reactivity chain:
   *   searchQuery (ref) → filteredTrades (computed) → TradeTable re-renders
   *   trades (ref)      → filteredTrades (computed) → TradeTable re-renders
   */
  const filteredTrades = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q) return trades.value
    return trades.value.filter(
      (t) =>
        t.symbol.toLowerCase().includes(q) ||
        t.status.toLowerCase().includes(q) ||
        String(t.id).includes(q) ||
        String(t.price).includes(q),
    )
  })

  /** Total number of trades ever received */
  const totalTrades = computed(() => trades.value.length)

  /** Count of trades with status "Executed" */
  const executedTrades = computed(
    () => trades.value.filter((t) => t.status === 'Executed').length,
  )

  /** Count of trades with status "Pending" */
  const pendingTrades = computed(
    () => trades.value.filter((t) => t.status === 'Pending').length,
  )

  /** Count of trades with status "Cancelled" */
  const cancelledTrades = computed(
    () => trades.value.filter((t) => t.status === 'Cancelled').length,
  )

  // ── Actions ────────────────────────────────────────────────────────────────

  /**
   * Pushes a new trade to the front of the list and caps the list at 100
   * to prevent unbounded memory growth in a long-running session.
   *
   * Calling `trades.value.unshift(...)` mutates the reactive ref,
   * which Vue's proxy-based reactivity system detects automatically —
   * triggering re-evaluation of every computed that depends on `trades`.
   */
  function addTrade(trade = generateTrade()) {
    trades.value.unshift(trade)
    if (trades.value.length > 100) {
      trades.value.splice(100)
    }
  }

  /**
   * Starts a setInterval that adds a new trade every `intervalMs` ms.
   * Safe to call multiple times — idempotent (won't stack intervals).
   *
   * @param {number} [intervalMs=5000]
   */
  function startLiveFeed(intervalMs = 5000) {
    if (_intervalHandle.value !== null) return // already running
    isLiveFeedActive.value = true
    _intervalHandle.value = setInterval(() => {
      addTrade()
    }, intervalMs)
  }

  /** Stops the live feed interval and cleans up. */
  function stopLiveFeed() {
    if (_intervalHandle.value !== null) {
      clearInterval(_intervalHandle.value)
      _intervalHandle.value = null
    }
    isLiveFeedActive.value = false
  }

  /** Toggles the live feed on/off. */
  function toggleLiveFeed() {
    isLiveFeedActive.value ? stopLiveFeed() : startLiveFeed()
  }

  /**
   * Updates the status of a trade by id.
   * Used by action buttons in TradeTable.
   *
   * @param {number} id
   * @param {'Pending'|'Executed'|'Cancelled'} newStatus
   */
  function updateTradeStatus(id, newStatus) {
    const trade = trades.value.find((t) => t.id === id)
    if (trade) trade.status = newStatus
  }

  /** Clears all trades (useful for test teardown). */
  function resetTrades() {
    stopLiveFeed()
    trades.value = []
    _idCounter = 1
  }

  // ── Expose public API ──────────────────────────────────────────────────────
  return {
    // State
    trades,
    searchQuery,
    isLiveFeedActive,
    // Getters
    filteredTrades,
    totalTrades,
    executedTrades,
    pendingTrades,
    cancelledTrades,
    // Actions
    addTrade,
    startLiveFeed,
    stopLiveFeed,
    toggleLiveFeed,
    updateTradeStatus,
    resetTrades,
  }
})