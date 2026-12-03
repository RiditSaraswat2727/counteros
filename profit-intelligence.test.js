'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildDemoDataset, analyseProfit } = require('../profit-intelligence');
const NOW = new Date('2026-11-25T12:00:00.000Z');

test('demo dataset is deterministic and covers 90 days', () => {
  const first = buildDemoDataset(NOW);
  const second = buildDemoDataset(NOW);
  assert.equal(first.transactions.length, second.transactions.length);
  assert.deepEqual(first.transactions[0], second.transactions[0]);
  assert.ok(first.transactions.length > 200);
  assert.ok(first.transactions.every((tx) => tx.items.every((item) => item.costPrice !== null)));
});

test('period analysis returns matching day buckets and comparable periods', () => {
  const dataset = { ...buildDemoDataset(NOW), source: 'demo' };
  for (const period of ['7d', '30d', '90d']) {
    const result = analyseProfit(dataset, period, NOW);
    assert.equal(result.trend.length, Number(period.slice(0, -1)));
    assert.ok(result.revenue > 0);
    assert.ok(result.estimatedCogs > 0);
    assert.ok(result.estimatedGrossProfit > 0);
    assert.equal(result.costCoveragePercent, 100);
    assert.equal(result.productProfitability.length, 6);
    assert.equal(result.source, 'demo');
  }
});

test('voided sales are excluded and missing costs are never guessed', () => {
  const dataset = { source: 'live', transactions: [
    { id: 'sale-1', date: '2026-11-25T10:00:00.000Z', status: 'OK', items: [{ id: 'A', name: 'A', qty: 2, price: 100, costPrice: null }] },
    { id: 'sale-2', date: '2026-11-25T11:00:00.000Z', status: 'VOIDED', items: [{ id: 'B', name: 'B', qty: 1, price: 500, costPrice: 200 }] }
  ], expenses: [], products: [] };
  const result = analyseProfit(dataset, '7d', NOW);
  assert.equal(result.transactions, 1);
  assert.equal(result.revenue, 200);
  assert.equal(result.estimatedCogs, null);
  assert.equal(result.estimatedGrossProfit, null);
  assert.equal(result.estimatedNetOperating, null);
  assert.equal(result.costCoveragePercent, 0);
});

test('expenses and sales comparisons use the same selected date window', () => {
  const dataset = { source: 'live', transactions: [
    { id: 'current', date: '2026-11-25T10:00:00.000Z', status: 'OK', items: [{ id: 'A', name: 'A', qty: 1, price: 100, costPrice: 50 }] },
    { id: 'previous', date: '2026-11-18T10:00:00.000Z', status: 'OK', items: [{ id: 'A', name: 'A', qty: 1, price: 80, costPrice: 40 }] }
  ], expenses: [
    { date: '2026-11-25T10:00:00.000Z', category: 'Rent', amount: 10 },
    { date: '2026-11-18T10:00:00.000Z', category: 'Rent', amount: 5 },
    { date: '2026-10-01T10:00:00.000Z', category: 'Rent', amount: 999 }
  ], products: [] };
  const result = analyseProfit(dataset, '7d', NOW);
  assert.equal(result.operatingExpenses, 10);
  assert.equal(result.comparison.previousExpenses, 5);
  assert.equal(result.comparison.expenseChangePercent, 100);
  assert.equal(result.estimatedNetOperating, 40);
});
