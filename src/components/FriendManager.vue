<script setup>
import { ref } from 'vue';

const props = defineProps({
  friends: { type: Array, required: true },
});
const emit = defineEmits(['add', 'remove']);

const newFriendName = ref('');

function handleSubmit() {
  emit('add', newFriendName.value);
  newFriendName.value = '';
}
</script>

<template>
  <section class="panel">
    <h2>Amigos</h2>
    <form class="inline-form" @submit.prevent="handleSubmit">
      <input v-model="newFriendName" type="text" placeholder="Nombre" maxlength="40" required />
      <button type="submit">Añadir</button>
    </form>

    <ul v-if="props.friends.length" class="chip-list">
      <li v-for="friend in props.friends" :key="friend.id" class="chip">
        {{ friend.name }}
        <button type="button" class="chip-remove" @click="emit('remove', friend.id)" aria-label="Eliminar amigo">
          &times;
        </button>
      </li>
    </ul>
    <p v-else class="empty-hint">Añade al menos dos amigos para poder repartir un gasto.</p>
  </section>
</template>
