import assert from "node:assert/strict";
import { customLabel, stripEmoji } from "./print.ts";

assert.equal(stripEmoji("MAIN TOU CHILL 😎"), "MAIN TOU CHILL ");
assert.equal(stripEmoji("👨‍👩‍👧 🇵🇰 1️⃣"), "  1");
assert.equal(stripEmoji("مزے کرو جاؤ"), "مزے کرو جاؤ");
assert.equal(stripEmoji("Zohaib #10!"), "Zohaib #10!");
assert.equal(customLabel({ text: "ZOHAIB", font: "marker", side: "back" }), 'Back text: "ZOHAIB" (Marker)');
console.log("print tests passed");
