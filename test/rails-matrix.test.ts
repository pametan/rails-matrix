import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import {
  rails,
  getRail,
  byRegion,
  byCurrency,
  instantRails,
  findRails,
  staleRails,
  dataAsOf,
} from '../src/index.js';
import { DATASET } from '../src/generated.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const REGIONS = ['UK', 'EU', 'US', 'CA'];
const CLEARING = ['real-time', 'batch', 'rtgs'];

// ---- Data integrity ----

test('rail ids are unique and slug-formatted', () => {
  const ids = rails().map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length, 'ids unique');
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
});

test('every rail has required, well-formed fields', () => {
  for (const r of rails()) {
    assert.ok(r.name, `${r.id} name`);
    assert.ok(REGIONS.includes(r.region), `${r.id} region`);
    assert.ok(['live', 'forthcoming'].includes(r.status));
    assert.ok(CLEARING.includes(r.clearing), `${r.id} clearing`);
    assert.ok(r.currencies.length > 0, `${r.id} currencies`);
    for (const c of r.currencies) assert.match(c, /^[A-Z]{3}$/, `${r.id} currency ${c}`);
    assert.ok(['immediate', 'deferred'].includes(r.settlement.finality));
    assert.ok(r.accountIdentifier.scheme, `${r.id} identifier`);
  }
});

test('every rail is sourced and dated (provenance)', () => {
  for (const r of rails()) {
    assert.ok(/^https?:\/\//.test(r.source.url), `${r.id} source url`);
    assert.match(r.source.verifiedOn, ISO_DATE, `${r.id} verifiedOn`);
  }
});

test('money limits use major units + a 3-letter currency', () => {
  for (const r of rails()) {
    const lim = r.limits.perTransaction;
    if (lim) {
      assert.equal(typeof lim.amount, 'number');
      assert.match(lim.currency, /^[A-Z]{3}$/);
    }
  }
});

test('cut-off times are structured with days (+ timezone when a time is given)', () => {
  for (const r of rails()) {
    if (r.cutOff) {
      assert.ok(Array.isArray(r.cutOff.days) && r.cutOff.days.length > 0, `${r.id} cutOff.days`);
      if (r.cutOff.time) {
        assert.match(r.cutOff.time, /^[0-2]\d:[0-5]\d$/, `${r.id} cutOff.time`);
        assert.ok(r.cutOff.timezone, `${r.id} cutOff.timezone`);
      }
    }
  }
});

// ---- Sanity / consistency ----

test('RTGS rails are irrevocable; instant rails are real-time', () => {
  for (const r of rails()) {
    if (r.clearing === 'rtgs') assert.equal(r.irrevocable, true, `${r.id} rtgs irrevocable`);
  }
  for (const r of instantRails()) assert.equal(r.realTime, true);
});

test('expected rails are present with the right shape', () => {
  assert.equal(getRail('uk-fps')?.region, 'UK');
  assert.equal(getRail('us-rtp')?.limits.perTransaction?.amount, 10000000);
  assert.equal(getRail('uk-fps')?.accountIdentifier.validatedBy, '@pametan/modulus-check-uk');
  // RTR is the forthcoming one.
  assert.equal(getRail('ca-rtr')?.status, 'forthcoming');
});

// ---- Accessors ----

test('byRegion / byCurrency / instantRails / findRails', () => {
  assert.ok(byRegion('US').length >= 3);
  assert.ok(byCurrency('gbp').length >= 1, 'currency lookup is case-insensitive');
  assert.ok(instantRails().some((r) => r.id === 'us-fednow'));
  assert.ok(!instantRails().some((r) => r.id === 'uk-bacs'));

  const ukInstant = findRails({ region: 'UK', realTime: true });
  assert.ok(ukInstant.some((r) => r.id === 'uk-fps'));
  assert.ok(!ukInstant.some((r) => r.id === 'uk-bacs'));

  assert.deepEqual(
    findRails({ status: 'forthcoming' }).map((r) => r.id),
    ['ca-rtr'],
  );
});

test('staleRails flags by verification age', () => {
  // Far in the future => everything is stale.
  assert.equal(staleRails(30, new Date('2030-01-01')).length, rails().length);
  // On the verification date => nothing is stale.
  assert.equal(staleRails(30, new Date(`${dataAsOf()}T00:00:00Z`)).length, 0);
});

// ---- Generated data is in sync with the source of truth ----

test('generated dataset matches data/rails.json', () => {
  const source = JSON.parse(readFileSync('data/rails.json', 'utf8'));
  assert.deepEqual(DATASET, source);
});
