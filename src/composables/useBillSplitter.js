import { reactive, computed, watch } from 'vue';
import { computeBalances, computeSettlements } from './settlement';

const STORAGE_KEY = 'bill-splitter-state';

function loadInitialState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // corrupted localStorage shouldn't crash the app — fall through to defaults
  }
  return { friends: [], expenses: [] };
}

let nextId = 1;
function makeId() {
  return `id-${nextId++}-${Date.now()}`;
}

/**
 * The single composable the app's components consume. Keeps `friends`
 * and `expenses` as reactive state, persists them to localStorage on
 * every change, and exposes derived data (`balances`, `settlements`) as
 * computed properties so components never call the math functions
 * directly — that's what makes `settlement.js` testable on its own.
 */
export function useBillSplitter() {
  const state = reactive(loadInitialState());

  watch(
    state,
    () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    { deep: true }
  );

  const balances = computed(() => computeBalances(state.friends, state.expenses));
  const settlements = computed(() => computeSettlements(balances.value));

  function addFriend(name) {
    const trimmed = name.trim();
    if (!trimmed) return;
    state.friends.push({ id: makeId(), name: trimmed });
  }

  function removeFriend(id) {
    state.friends = state.friends.filter((f) => f.id !== id);
    // An expense that no longer has a valid payer doesn't make sense to keep.
    state.expenses = state.expenses.filter((e) => e.paidBy !== id);
    state.expenses.forEach((e) => {
      e.splitAmong = e.splitAmong.filter((participantId) => participantId !== id);
    });
  }

  function addExpense({ description, amount, paidBy, splitAmong }) {
    if (!description.trim() || !(amount > 0) || !paidBy || splitAmong.length === 0) return;
    state.expenses.push({
      id: makeId(),
      description: description.trim(),
      amount: Number(amount),
      paidBy,
      splitAmong: [...splitAmong],
    });
  }

  function removeExpense(id) {
    state.expenses = state.expenses.filter((e) => e.id !== id);
  }

  function friendName(id) {
    return state.friends.find((f) => f.id === id)?.name ?? 'Desconocido';
  }

  return {
    friends: computed(() => state.friends),
    expenses: computed(() => state.expenses),
    balances,
    settlements,
    addFriend,
    removeFriend,
    addExpense,
    removeExpense,
    friendName,
  };
}
