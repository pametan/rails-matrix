/** Regions covered by v1. */
export type Region = 'UK' | 'EU' | 'US' | 'CA';

/** Clearing model. */
export type Clearing = 'real-time' | 'batch' | 'rtgs';

/** Settlement finality to the beneficiary. */
export type Finality = 'immediate' | 'deferred';

/** Whether a rail is live or announced/forthcoming. */
export type RailStatus = 'live' | 'forthcoming';

/** A monetary amount in major units (e.g. pounds, euros, dollars) + ISO 4217. */
export interface Money {
  amount: number;
  currency: string;
}

/** A structured cut-off / operating window. */
export interface CutOff {
  /** Days the window applies, e.g. ['Mon','Tue','Wed','Thu','Fri'] or ['*'] for every day. */
  days: string[];
  /** Last-submission local time, 'HH:MM' (24h), where applicable. */
  time?: string;
  /** IANA time zone for `time`, e.g. 'Europe/London'. */
  timezone?: string;
  /** Free-text clarification (multiple windows, bank-specific cut-offs, etc.). */
  note?: string;
}

/** A single payment rail's capability profile. */
export interface Rail {
  /** Stable slug, e.g. 'uk-fps'. */
  id: string;
  name: string;
  abbrev?: string;
  region: Region;
  /** Live by default; 'forthcoming' for announced-but-not-yet-launched rails. */
  status: RailStatus;
  /** Scheme owner / operator. */
  schemeOwner: string;
  /** Supported currencies (ISO 4217). */
  currencies: string[];
  realTime: boolean;
  clearing: Clearing;
  settlement: {
    /** Human-readable speed, e.g. 'seconds', 'same-day', '1 business day (D+1)'. */
    speed: string;
    finality: Finality;
    window?: string;
  };
  limits: {
    /** Scheme per-transaction limit, or null when there is no fixed scheme limit. */
    perTransaction?: Money | null;
    perDay?: Money | null;
    /** Caveat — e.g. PSP-set limits differ from scheme limits. */
    note?: string;
  };
  /** Human-readable operating hours, e.g. '24/7/365' or 'business days'. */
  operatingHours: string;
  /** Structured cut-off for non-24/7 rails. */
  cutOff?: CutOff;
  irrevocable: boolean;
  /** The account-identifier scheme used on this rail. */
  accountIdentifier: {
    scheme: string;
    example?: string;
    /** Cross-link to a validator package, where one exists. */
    validatedBy?: string;
  };
  /** Provenance: a source URL and the date the figures were last verified. */
  source: { url: string; verifiedOn: string };
  notes?: string;
}

/** The full dataset. */
export interface RailsDataset {
  schemaVersion: string;
  /** ISO date the dataset was last reviewed as a whole. */
  dataAsOf: string;
  rails: Rail[];
}

/** Filter for {@link findRails}. */
export interface RailFilter {
  region?: Region;
  currency?: string;
  realTime?: boolean;
  clearing?: Clearing;
  status?: RailStatus;
}
