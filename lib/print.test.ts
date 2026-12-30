import assert from "node:assert/strict";
import { customLabel, describePrint, stripEmoji } from "./print.ts";

assert.equal(stripEmoji("MAIN TOU CHILL 😎"), "MAIN TOU CHILL ");
assert.equal(stripEmoji("👨‍👩‍👧 🇵🇰 1️⃣"), "  1");
assert.equal(stripEmoji("مزے کرو جاؤ"), "مزے کرو جاؤ");
assert.equal(stripEmoji("Zohaib #10!"), "Zohaib #10!");
assert.equal(customLabel({ text: "ZOHAIB", font: "marker", side: "back" }), 'Back text: "ZOHAIB" (Marker)');
const print = { text: "MAIN\nCHILL ", ink: "#111111", size: 1, font: 1, caps: true, italic: false, align: "center", y: 25 } as const;
assert.equal(describePrint(print), '"MAIN / CHILL" in Black, size M, Marker font CAPS, center aligned, 25% from top');
assert.equal(describePrint({ ...print, text: " " }), "blank");
assert.ok(describePrint({ ...print, text: "مزے کرو" }).includes("Urdu font"));
console.log("print tests passed");
