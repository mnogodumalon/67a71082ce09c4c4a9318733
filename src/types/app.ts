// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Leadgenerierung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    lead_firstname?: string;
    lead_lastname?: string;
    company?: string;
    email?: string;
    phone?: string;
  };
}

export interface Vertriebsteam {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    team_firstname?: string;
    team_lastname?: string;
    team_role?: string;
  };
}

export interface Verkaufsaktivitaeten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    select_lead?: string; // applookup -> URL zu 'Leadgenerierung' Record
    activity_type?: string;
    activity_note?: string;
    file_1?: string;
    file_2?: string;
    file_3?: string;
    activity_datetime?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export const APP_IDS = {
  LEADGENERIERUNG: '67a7107566aec5847b3132ec',
  VERTRIEBSTEAM: '67a71082ac91f7c61061f8de',
  VERKAUFSAKTIVITAETEN: '67a71081d1136887ea287601',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'leadgenerierung': {
    'lead_firstname': 'string/text',
    'lead_lastname': 'string/text',
    'company': 'string/text',
    'email': 'string/email',
    'phone': 'string/tel',
  },
  'vertriebsteam': {
    'team_firstname': 'string/text',
    'team_lastname': 'string/text',
    'team_role': 'string/text',
  },
  'verkaufsaktivitaeten': {
    'select_lead': 'applookup/select',
    'activity_type': 'string/text',
    'activity_note': 'string/textarea',
    'file_1': 'file',
    'file_2': 'file',
    'file_3': 'file',
    'activity_datetime': 'date/datetimeminute',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateLeadgenerierung = StripLookup<Leadgenerierung['fields']>;
export type CreateVertriebsteam = StripLookup<Vertriebsteam['fields']>;
export type CreateVerkaufsaktivitaeten = StripLookup<Verkaufsaktivitaeten['fields']>;