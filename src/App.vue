<script setup>
import { useBillSplitter } from './composables/useBillSplitter';
import FriendManager from './components/FriendManager.vue';
import ExpenseForm from './components/ExpenseForm.vue';
import ExpenseList from './components/ExpenseList.vue';
import BalanceSummary from './components/BalanceSummary.vue';

const { friends, expenses, balances, settlements, addFriend, removeFriend, addExpense, removeExpense, friendName } =
  useBillSplitter();
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>Divisor de gastos</h1>
      <p>Reparte gastos entre amigos y calcula quién le debe a quién. Todo se guarda en tu navegador.</p>
    </header>

    <div class="grid">
      <div class="column">
        <FriendManager :friends="friends" @add="addFriend" @remove="removeFriend" />
        <ExpenseForm :friends="friends" @add="addExpense" />
      </div>
      <div class="column">
        <BalanceSummary :friends="friends" :balances="balances" :settlements="settlements" :friend-name="friendName" />
        <ExpenseList :expenses="expenses" :friend-name="friendName" @remove="removeExpense" />
      </div>
    </div>

    <footer class="app-footer">
      Proyecto de portfolio de
      <a href="https://github.com/Nicolas-Silva-Cremona">Nicolás Silva Cremona</a>. Vue 3 + Composition API, sin backend.
    </footer>
  </div>
</template>
