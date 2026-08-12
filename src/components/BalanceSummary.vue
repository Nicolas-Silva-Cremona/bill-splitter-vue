<script setup>
import { formatCents } from '../composables/settlement';

defineProps({
  friends: { type: Array, required: true },
  balances: { type: Map, required: true },
  settlements: { type: Array, required: true },
  friendName: { type: Function, required: true },
});
</script>

<template>
  <section class="panel">
    <h2>Balances</h2>
    <ul v-if="friends.length" class="balance-list">
      <li v-for="friend in friends" :key="friend.id" class="balance-item">
        <span>{{ friend.name }}</span>
        <span
          :class="[
            'balance-amount',
            balances.get(friend.id) > 0 ? 'positive' : balances.get(friend.id) < 0 ? 'negative' : '',
          ]"
        >
          {{ balances.get(friend.id) > 0 ? '+' : '' }}{{ formatCents(balances.get(friend.id) ?? 0) }} €
        </span>
      </li>
    </ul>

    <h3 v-if="settlements.length">Cómo saldar cuentas</h3>
    <ul v-if="settlements.length" class="settlement-list">
      <li v-for="(t, i) in settlements" :key="i">
        <strong>{{ friendName(t.from) }}</strong> le debe
        <strong>{{ formatCents(t.amountCents) }} €</strong> a
        <strong>{{ friendName(t.to) }}</strong>
      </li>
    </ul>
    <p v-else-if="friends.length" class="empty-hint">Todo el mundo está en paz — nadie debe nada.</p>
  </section>
</template>
