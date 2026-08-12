<script setup>
import { reactive } from 'vue';

const props = defineProps({
  friends: { type: Array, required: true },
});
const emit = defineEmits(['add']);

const form = reactive({
  description: '',
  amount: '',
  paidBy: '',
  splitAmong: [],
});

function toggleParticipant(friendId) {
  const index = form.splitAmong.indexOf(friendId);
  if (index === -1) {
    form.splitAmong.push(friendId);
  } else {
    form.splitAmong.splice(index, 1);
  }
}

function selectAll() {
  form.splitAmong = props.friends.map((f) => f.id);
}

function handleSubmit() {
  emit('add', { ...form, amount: Number(form.amount) });
  form.description = '';
  form.amount = '';
  form.paidBy = '';
  form.splitAmong = [];
}
</script>

<template>
  <section class="panel">
    <h2>Nuevo gasto</h2>
    <form v-if="props.friends.length >= 2" class="expense-form" @submit.prevent="handleSubmit">
      <div class="field">
        <label for="description">Descripción</label>
        <input id="description" v-model="form.description" type="text" placeholder="Cena, gasolina…" required />
      </div>

      <div class="field-row">
        <div class="field">
          <label for="amount">Importe (€)</label>
          <input id="amount" v-model="form.amount" type="number" min="0.01" step="0.01" required />
        </div>
        <div class="field">
          <label for="paidBy">Pagado por</label>
          <select id="paidBy" v-model="form.paidBy" required>
            <option value="" disabled>Selecciona</option>
            <option v-for="friend in props.friends" :key="friend.id" :value="friend.id">{{ friend.name }}</option>
          </select>
        </div>
      </div>

      <div class="field">
        <div class="field-label-row">
          <label>Repartir entre</label>
          <button type="button" class="link-button" @click="selectAll">Seleccionar todos</button>
        </div>
        <div class="checkbox-list">
          <label v-for="friend in props.friends" :key="friend.id" class="checkbox-item">
            <input
              type="checkbox"
              :checked="form.splitAmong.includes(friend.id)"
              @change="toggleParticipant(friend.id)"
            />
            {{ friend.name }}
          </label>
        </div>
      </div>

      <button type="submit" class="primary">Añadir gasto</button>
    </form>
    <p v-else class="empty-hint">Necesitas al menos dos amigos antes de registrar un gasto.</p>
  </section>
</template>
