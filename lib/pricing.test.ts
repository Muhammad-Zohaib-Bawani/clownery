// Run: npm test
import assert from "node:assert/strict";
import { computeTotals } from "./pricing.ts";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "./config.ts";

assert.deepEqual(computeTotals([]), { subtotal: 0, discount: 0, shipping: 0, total: 0 });
assert.deepEqual(computeTotals([{ price: 1000, quantity: 2 }]), { subtotal: 2000, discount: 0, shipping: SHIPPING_FEE, total: 2000 + SHIPPING_FEE });
const big = computeTotals([{ price: FREE_SHIPPING_THRESHOLD, quantity: 1 }], 10);
assert.equal(big.shipping, 0);
assert.equal(big.discount, FREE_SHIPPING_THRESHOLD / 10);
assert.equal(big.total, FREE_SHIPPING_THRESHOLD * 0.9);
console.log("pricing ok");
