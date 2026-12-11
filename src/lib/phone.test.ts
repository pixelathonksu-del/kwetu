import assert from "node:assert/strict";
import test from "node:test";
import { normalizePhoneToE164 } from "./phone.ts";

test("normalizes Kenyan national and international phone formats", () => {
  assert.equal(normalizePhoneToE164("0712 345 678"), "+254712345678");
  assert.equal(normalizePhoneToE164("254 712 345 678"), "+254712345678");
  assert.equal(normalizePhoneToE164("+44 20 7946 0958"), "+442079460958");
});

test("rejects phone numbers without a valid international length", () => {
  assert.equal(normalizePhoneToE164("712 345 678"), null);
  assert.equal(normalizePhoneToE164("+254"), null);
  assert.equal(normalizePhoneToE164("00 254 712 345 678"), null);
});
