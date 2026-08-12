import { describe, expect, it } from 'vitest';
import { computeBalances, computeSettlements, formatCents } from '../src/composables/settlement';

const alice = { id: 'alice', name: 'Alice' };
const bob = { id: 'bob', name: 'Bob' };
const carol = { id: 'carol', name: 'Carol' };

describe('computeBalances', () => {
  it('gives the payer a positive balance and participants a negative one', () => {
    const balances = computeBalances(
      [alice, bob],
      [{ id: 'e1', amount: 20, paidBy: 'alice', splitAmong: ['alice', 'bob'] }]
    );

    expect(balances.get('alice')).toBe(1000); // paid 2000, owes 1000 -> net +1000
    expect(balances.get('bob')).toBe(-1000);
  });

  it('nets out balances across multiple expenses', () => {
    const balances = computeBalances(
      [alice, bob],
      [
        { id: 'e1', amount: 20, paidBy: 'alice', splitAmong: ['alice', 'bob'] },
        { id: 'e2', amount: 10, paidBy: 'bob', splitAmong: ['alice', 'bob'] },
      ]
    );

    // Alice: +2000 (paid) -1000 (her share e1) -500 (her share e2) = +500
    // Bob: -1000 (share e1) +1000 (paid e2) -500 (share e2) = -500
    expect(balances.get('alice')).toBe(500);
    expect(balances.get('bob')).toBe(-500);
  });

  it('distributes rounding remainders instead of losing cents', () => {
    const balances = computeBalances(
      [alice, bob, carol],
      [{ id: 'e1', amount: 10, paidBy: 'alice', splitAmong: ['alice', 'bob', 'carol'] }]
    );

    // 1000 cents / 3 = 333.33..., so shares must be 334/333/333 in some
    // order — never dropping or inventing a cent. The group as a whole
    // always nets to zero: what one person is owed, the others owe.
    const total = [...balances.values()].reduce((sum, v) => sum + v, 0);
    expect(total).toBe(0);
    // Alice paid and is also a participant, so she absorbs the rounding
    // remainder as the first participant in `splitAmong`: 334/333/333.
    expect(balances.get('bob')).toBe(-333);
    expect(balances.get('carol')).toBe(-333);
  });

  it('ignores participants who are not in the friends list', () => {
    // 'ghost' might be an id left over from a friend that was removed —
    // splitAmong shouldn't hold a phantom share for someone who can't
    // owe anything anymore. Alice ends up as the only real participant,
    // so she pays her own expense in full: net balance zero.
    const balances = computeBalances(
      [alice],
      [{ id: 'e1', amount: 10, paidBy: 'alice', splitAmong: ['alice', 'ghost'] }]
    );
    expect(balances.get('alice')).toBe(0);
    expect(balances.has('ghost')).toBe(false);
  });
});

describe('computeSettlements', () => {
  it('produces no transactions when everyone is at zero', () => {
    const balances = new Map([
      ['alice', 0],
      ['bob', 0],
    ]);
    expect(computeSettlements(balances)).toEqual([]);
  });

  it('produces a single transaction for a simple two-person debt', () => {
    const balances = new Map([
      ['alice', 1000],
      ['bob', -1000],
    ]);
    expect(computeSettlements(balances)).toEqual([{ from: 'bob', to: 'alice', amountCents: 1000 }]);
  });

  it('settles a three-person group with the minimum debts it can find greedily', () => {
    // Alice is owed 1500, Bob is owed 500, Carol owes 2000.
    const balances = new Map([
      ['alice', 1500],
      ['bob', 500],
      ['carol', -2000],
    ]);
    const settlements = computeSettlements(balances);

    const totalPaid = settlements.reduce((sum, t) => sum + t.amountCents, 0);
    expect(totalPaid).toBe(2000);
    expect(settlements.every((t) => t.from === 'carol')).toBe(true);
  });
});

describe('formatCents', () => {
  it('formats cents as a two-decimal string', () => {
    expect(formatCents(1050)).toBe('10.50');
    expect(formatCents(0)).toBe('0.00');
    expect(formatCents(-333)).toBe('-3.33');
  });
});
