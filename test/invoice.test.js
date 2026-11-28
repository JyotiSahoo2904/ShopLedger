'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function line(name, price, qty, hsn, gstRate) {
  return { name: name, price: price, qty: qty, hsn: hsn, gstRate: gstRate };
}

function assertCurrentCase(order, expectedInvoice, expectedCheckout) {
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(invoiceFigures, expectedInvoice);
  assert.equal(checkoutFigures.subtotal, expectedCheckout.subtotal);
  assert.equal(checkoutFigures.discount, expectedCheckout.discount);
  assert.equal(checkoutFigures.tax, expectedCheckout.tax);
  assert.equal(checkoutFigures.total, expectedCheckout.total);
}

test('CURRENT BEHAVIOUR: order 1001 invoice totals mixed 18% and 5% items without a coupon', function () {
  assertCurrentCase({
    id: 1001,
    coupon: '',
    items: [
      line('Packaged tea', 140, 2, '0902', 18),
      line('Pulses', 165, 2, '0713', 5)
    ]
  }, {
    subtotal: 610,
    discount: 0,
    tax: 66.9,
    cgst: 33.45,
    sgst: 33.45,
    total: 676.9,
    rows: [
      { name: 'Packaged tea', sku: '-', hsn: '0902', qty: 2, price: 140, gstPercent: 18, line: 280, lineTax: 50.4 },
      { name: 'Pulses', sku: '-', hsn: '0713', qty: 2, price: 165, gstPercent: 5, line: 330, lineTax: 16.5 }
    ]
  }, { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 });
});

test('Invoice matches checkout for order 1002 SAVE10', function () {
  assertCurrentCase({
    id: 1002,
    coupon: 'SAVE10',
    items: [
      line('Rice', 640, 1, '1006', 5),
      line('Sunflower oil', 190, 2, '1512', 5)
    ]
  }, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Sunflower oil', sku: '-', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  }, { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 });
});

test('Invoice matches checkout for order 1004 capped SAVE10', function () {
  assertCurrentCase({
    id: 1004,
    coupon: 'SAVE10',
    items: [line('Groundnut oil', 1120, 2, '1508', 5)]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut oil', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  }, { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 });
});

test('CURRENT BEHAVIOUR: order 1008 invoice totals all 18% items without a coupon', function () {
  assertCurrentCase({
    id: 1008,
    coupon: '',
    items: [
      line('Packaged tea', 140, 1, '0902', 18),
      line('Sherbet concentrate', 180, 2, '2106', 18)
    ]
  }, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Packaged tea', sku: '-', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Sherbet concentrate', sku: '-', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  }, { subtotal: 500, discount: 0, tax: 90, total: 590 });
});

test('Invoice matches checkout for HSN slabs and capped pre-tax coupon discount', function () {
  var order = {
    id: 2001,
    coupon: 'SAVE10',
    items: [
      line('Groundnut oil', 1120, 2, '1508', 5),
      line('Ghee', 450, 1, '0405', 12),
      line('Packaged tea', 140, 2, '0902', 18)
    ]
  };
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.equal(invoiceFigures.subtotal, checkoutFigures.subtotal);
  assert.equal(invoiceFigures.discount, checkoutFigures.discount);
  assert.equal(invoiceFigures.tax, checkoutFigures.tax);
  assert.equal(invoiceFigures.cgst, checkoutFigures.cgst);
  assert.equal(invoiceFigures.sgst, checkoutFigures.sgst);
  assert.equal(invoiceFigures.total, checkoutFigures.total);
  assert.deepEqual(invoiceFigures.rows.map(function (row) {
    return { hsn: row.hsn, gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), checkoutFigures.lines.map(function (row) {
    return { hsn: row.hsn, gstPercent: row.gstPercent, lineTax: row.tax };
  }));
});
