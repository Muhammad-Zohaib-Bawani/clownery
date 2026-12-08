import assert from "node:assert/strict";
import { nextFree, slugify } from "./slug.ts";

assert.equal(slugify("  Horn OK Please Tee! "), "horn-ok-please-tee");
assert.equal(slugify("Café Crème"), "cafe-creme");
assert.match(slugify("مسخرہ"), /^[a-z0-9]{1,6}$/);
assert.equal(nextFree("tee", []), "tee");
assert.equal(nextFree("tee", ["tee", "tee-2"]), "tee-3");
console.log("slug tests passed");
