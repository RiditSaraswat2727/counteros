'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { analyseDemand } = require('../demand-intelligence');

const now = new Date('2026-11-28T12:00:00.000Z');
function tx(day, sku, qty, status = 'DEMO RECORDED') {
  return { date: new Date(Date.UTC(2026, 10, day, 12)).toISOString(), status, items: [{ id: sku, qty }] };
}

test('calculates demand and a restock quantity when stock is below the reorder point', () => {
  const data = analyseDemand({
    source: 'test',
    products: [{ id: 'RICE', name: 'Rice', stock: 2, unit: 'bag' }],
    transactions: Array.from({ length: 20 }, (_, i) => tx(i + 1, 'RICE', 3))
  }, { leadTimeDays: 7, reviewPeriodDays: 7 }, now);
  const rice = data.products[0];
  assert.equal(rice.units28, 60);
  assert.equal(rice.averageDailyDemand, 2.14);
  assert.ok(rice.suggestedQty > 0);
  assert.equal(rice.confidence, 'high');
});

test('voided transactions do not contribute to demand', () => {
  const data = analyseDemand({
    products: [{ id: 'A', name: 'A', stock: 0 }],
    transactions: [tx(27, 'A', 10, 'VOIDED')]
  }, {}, now);
  assert.equal(data.products[0].units28, 0);
  assert.equal(data.products[0].suggestedQty, 0);
});

test('does not invent a demand suggestion for products with no sales', () => {
  const data = analyseDemand({
    products: [{ id: 'B', name: 'B', stock: 0 }],
    transactions: []
  }, {}, now);
  assert.equal(data.products[0].suggestedQty, 0);
  assert.equal(data.products[0].confidence, 'low');
  assert.match(data.products[0].reasons.join(' '), /withheld/);
});

test('rejects unsafe or invalid lead-time values', () => {
  assert.throws(() => analyseDemand({ products: [], transactions: [] }, { leadTimeDays: 0 }, now), /Lead time/);
  assert.throws(() => analyseDemand({ products: [], transactions: [] }, { leadTimeDays: 61 }, now), /Lead time/);
});

test('trend comparison is reported only when a previous period exists', () => {
  const data = analyseDemand({
    products: [{ id: 'C', name: 'C', stock: 100 }],
    transactions: [tx(27, 'C', 2)]
  }, {}, now);
  assert.equal(data.products[0].trendPercent, null);
});
