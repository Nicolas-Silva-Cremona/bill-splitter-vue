/**
 * Pure calculation functions for the bill splitter — no Vue reactivity
 * here on purpose, so they're trivial to unit test in isolation from any
 * component. `useBillSplitter.js` is the composable that wraps these in
 * reactive state; this file is just the math.
 */

const CENTS_PER_UNIT = 100;

function toCents(amount) {
  return Math.round(amount * CENTS_PER_UNIT);
}

/**
 * Computes each friend's net balance in cents from a list of expenses.
 * Positive means "is owed money", negative means "owes money".
 *
 * @param {{id: string, name: string}[]} friends
 * @param {{id: string, amount: number, paidBy: string, splitAmong: string[]}[]} expenses
 * @returns {Map<string, number>} friendId -> balance in cents
 */
export function computeBalances(friends, expenses) {
  const balances = new Map(friends.map((f) => [f.id, 0]));

  for (const expense of expenses) {
    const participants = expense.splitAmong.filter((id) => balances.has(id));
    if (participants.length === 0) continue;

    const amountCents = toCents(expense.amount);
    const baseShare = Math.floor(amountCents / participants.length);
    // Distribute the rounding remainder one cent at a time so the shares
    // always sum back to exactly amountCents — otherwise a 3-way split of
    // 10.00 (333.33 each) would silently lose or invent a cent.
    const remainder = amountCents - baseShare * participants.length;

    participants.forEach((participantId, index) => {
      const share = baseShare + (index < remainder ? 1 : 0);
      balances.set(participantId, balances.get(participantId) - share);
    });

    if (balances.has(expense.paidBy)) {
      balances.set(expense.paidBy, balances.get(expense.paidBy) + amountCents);
    }
  }

  return balances;
}

/**
 * Turns a balances map into a minimal list of settlement transactions
 * ("who pays whom, how much") using a greedy match: repeatedly pair the
 * person who owes the most with the person who is owed the most. This
 * doesn't guarantee the mathematically smallest possible number of
 * transactions in every case, but it's simple, deterministic, and gets
 * close — which is the right trade-off for a group of friends, not a
 * banking settlement system.
 *
 * @param {Map<string, number>} balances friendId -> balance in cents
 * @returns {{from: string, to: string, amountCents: number}[]}
 */
export function computeSettlements(balances) {
  const debtors = [];
  const creditors = [];

  for (const [id, cents] of balances.entries()) {
    if (cents < 0) debtors.push({ id, cents: -cents });
    else if (cents > 0) creditors.push({ id, cents });
  }

  debtors.sort((a, b) => b.cents - a.cents);
  creditors.sort((a, b) => b.cents - a.cents);

  const transactions = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.cents, creditor.cents);

    if (amount > 0) {
      transactions.push({ from: debtor.id, to: creditor.id, amountCents: amount });
    }

    debtor.cents -= amount;
    creditor.cents -= amount;

    if (debtor.cents === 0) i++;
    if (creditor.cents === 0) j++;
  }

  return transactions;
}

export function formatCents(cents) {
  return (cents / CENTS_PER_UNIT).toFixed(2);
}
