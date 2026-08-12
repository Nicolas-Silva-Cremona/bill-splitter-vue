<script setup>
defineProps({
  expenses: { type: Array, required: true },
  friendName: { type: Function, required: true },
});
const emit = defineEmits(['remove']);
</script>

<template>
  <section class="panel">
    <h2>Gastos registrados</h2>
    <ul v-if="expenses.length" class="expense-list">
      <li v-for="expense in expenses" :key="expense.id" class="expense-item">
        <div>
          <strong>{{ expense.description }}</strong>
          <p class="expense-meta">
            {{ expense.amount.toFixed(2) }} € · pagado por {{ friendName(expense.paidBy) }} · entre
            {{ expense.splitAmong.length }} persona(s)
          </p>
        </div>
        <button type="button" class="link-button" @click="emit('remove', expense.id)">Eliminar</button>
      </li>
    </ul>
    <p v-else class="empty-hint">Todavía no hay gastos registrados.</p>
  </section>
</template>
