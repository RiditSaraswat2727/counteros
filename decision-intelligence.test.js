'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildRecommendations, buildBriefing } = require('../decision-intelligence');

const base = {
  source: 'demo', period: '30d', periodDays: 30, revenue: 12000,
  estimatedGrossProfit: 1800, grossMarginPercent: 15,
  operatingExpenses: 2200, transactions: 40, costCoveragePercent: 100,
  comparison: { previousRevenue: 15000, revenueChangePercent: -20, previousExpenses: 1800, expenseChangePercent: 22 },
  lowStock: [{ sku: 'A1', name: 'Rice', stock: 2 }],
  dataNote: 'Synthetic demonstration data.'
};

test('recommendations prioritise low stock, falling revenue and rising expenses with evidence', () => {
  const items = buildRecommendations(base);
  assert.deepEqual(items.map(x => x.type), ['low_stock', 'expense_increase', 'revenue_decline']);
  assert.ok(items.every(x => x.evidence.length > 0 && x.action.length > 0));
});

test('incomplete cost coverage creates a transparent data-quality recommendation', () => {
  const items = buildRecommendations({ ...base, estimatedGrossProfit: null, grossMarginPercent: null, costCoveragePercent: 60, lowStock: [], comparison: { ...base.comparison, revenueChangePercent: 0, expenseChangePercent: 0 } });
  assert.equal(items.length, 1);
  assert.equal(items[0].type, 'missing_costs');
  assert.match(items[0].summary, /purchase-cost/);
});

test('steady-state briefing does not invent AI confidence or business outcomes', () => {
  const data = { ...base, lowStock: [], comparison: { revenueChangePercent: 0, previousRevenue: 12000, expenseChangePercent: 0, previousExpenses: 2200 } };
  const recommendations = buildRecommendations(data);
  const briefing = buildBriefing(data, recommendations);
  assert.equal(recommendations[0].type, 'steady_operations');
  assert.match(briefing.methodNote, /not a trained AI model/);
  assert.equal(briefing.metrics.length, 4);
});
