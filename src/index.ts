/**
 * rails-matrix — an open, machine-readable dataset of payment-rail capabilities
 * (limits, cut-offs, settlement, operating hours, identifiers) with thin typed
 * accessors.
 *
 * Figures are indicative and change over time. Scheme limits often differ from
 * the limits a PSP sets for its customers. Each rail carries a `source` URL and
 * a `verifiedOn` date — confirm against the scheme operator before relying on a
 * value. This is reference data, not advice.
 *
 * @packageDocumentation
 */
import { DATASET } from './generated.js';
import type { Rail, RailFilter, Region } from './types.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** All rails in the dataset. */
export function rails(): Rail[] {
  return DATASET.rails;
}

/** The date the dataset was last reviewed (ISO). */
export function dataAsOf(): string {
  return DATASET.dataAsOf;
}

/** Look up a rail by id (e.g. 'uk-fps'). */
export function getRail(id: string): Rail | undefined {
  return DATASET.rails.find((r) => r.id === id);
}

/** Rails in a region. */
export function byRegion(region: Region): Rail[] {
  return DATASET.rails.filter((r) => r.region === region);
}

/** Rails that support a currency (ISO 4217). */
export function byCurrency(currency: string): Rail[] {
  const c = currency.toUpperCase();
  return DATASET.rails.filter((r) => r.currencies.includes(c));
}

/** Real-time rails. */
export function instantRails(): Rail[] {
  return DATASET.rails.filter((r) => r.realTime);
}

/** Filter rails by any combination of region / currency / realTime / clearing / status. */
export function findRails(filter: RailFilter = {}): Rail[] {
  return DATASET.rails.filter((r) => {
    if (filter.region && r.region !== filter.region) return false;
    if (filter.currency && !r.currencies.includes(filter.currency.toUpperCase())) return false;
    if (filter.realTime !== undefined && r.realTime !== filter.realTime) return false;
    if (filter.clearing && r.clearing !== filter.clearing) return false;
    if (filter.status && r.status !== filter.status) return false;
    return true;
  });
}

/**
 * Rails whose `source.verifiedOn` is older than `maxAgeDays` — a maintenance aid
 * for spotting figures due for re-verification.
 */
export function staleRails(maxAgeDays: number, now: Date = new Date()): Rail[] {
  return DATASET.rails.filter((r) => {
    const verified = Date.parse(r.source.verifiedOn);
    if (Number.isNaN(verified)) return true;
    return (now.getTime() - verified) / DAY_MS > maxAgeDays;
  });
}

export type {
  Rail,
  RailsDataset,
  RailFilter,
  Region,
  Clearing,
  Finality,
  RailStatus,
  Money,
  CutOff,
} from './types.js';
