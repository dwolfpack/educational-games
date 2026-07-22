// src/data/features.ts
import type { AgeTier } from './tiers';

export type FeatureType = 'city' | 'sea' | 'lake' | 'river' | 'mountain' | 'road' | 'landmark';

export interface Feature {
  id: string;
  nameHe: string;
  lat: number;
  lng: number;
  type: FeatureType;
  tiers: AgeTier[];
}

const T6: AgeTier[] = [6, 10, 13];
const T10: AgeTier[] = [10, 13];
const T13: AgeTier[] = [13];

export const FEATURES: Feature[] = [
  // --- Tier 6 ---
  { id: 'jerusalem', nameHe: 'ירושלים', lat: 31.7683, lng: 35.2137, type: 'city', tiers: T6 },
  { id: 'tel-aviv', nameHe: 'תל אביב', lat: 32.0853, lng: 34.7818, type: 'city', tiers: T6 },
  { id: 'haifa', nameHe: 'חיפה', lat: 32.7940, lng: 34.9896, type: 'city', tiers: T6 },
  { id: 'beer-sheva', nameHe: 'באר שבע', lat: 31.2518, lng: 34.7913, type: 'city', tiers: T6 },
  { id: 'eilat', nameHe: 'אילת', lat: 29.5581, lng: 34.9482, type: 'city', tiers: T6 },
  { id: 'mediterranean-sea', nameHe: 'הים התיכון', lat: 32.30, lng: 34.30, type: 'sea', tiers: T6 },
  { id: 'red-sea', nameHe: 'ים סוף', lat: 29.55, lng: 34.92, type: 'sea', tiers: T6 },
  { id: 'sea-of-galilee', nameHe: 'הכנרת', lat: 32.80, lng: 35.59, type: 'lake', tiers: T6 },
  { id: 'dead-sea', nameHe: 'ים המלח', lat: 31.50, lng: 35.47, type: 'lake', tiers: T6 },

  // --- Tier 10 additions ---
  { id: 'netanya', nameHe: 'נתניה', lat: 32.3328, lng: 34.8600, type: 'city', tiers: T10 },
  { id: 'tiberias', nameHe: 'טבריה', lat: 32.7922, lng: 35.5312, type: 'city', tiers: T10 },
  { id: 'nazareth', nameHe: 'נצרת', lat: 32.7009, lng: 35.2035, type: 'city', tiers: T10 },
  { id: 'ashdod', nameHe: 'אשדוד', lat: 31.8014, lng: 34.6435, type: 'city', tiers: T10 },
  { id: 'safed', nameHe: 'צפת', lat: 32.9646, lng: 35.4960, type: 'city', tiers: T10 },
  { id: 'rishon-lezion', nameHe: 'ראשון לציון', lat: 31.9730, lng: 34.7925, type: 'city', tiers: T10 },
  { id: 'jordan-river', nameHe: 'נהר הירדן', lat: 32.70, lng: 35.62, type: 'river', tiers: T10 },
  { id: 'mount-hermon', nameHe: 'הר החרמון', lat: 33.3322, lng: 35.7842, type: 'mountain', tiers: T10 },
  { id: 'mount-carmel', nameHe: 'הר הכרמל', lat: 32.7325, lng: 35.0596, type: 'mountain', tiers: T10 },
  { id: 'mount-meron', nameHe: 'הר מירון', lat: 32.9878, lng: 35.4106, type: 'mountain', tiers: T10 },
  { id: 'golan-heights', nameHe: 'רמת הגולן', lat: 33.00, lng: 35.75, type: 'landmark', tiers: T10 },
  { id: 'akko', nameHe: 'עכו', lat: 32.9281, lng: 35.0818, type: 'city', tiers: T10 },
  { id: 'afula', nameHe: 'עפולה', lat: 32.6076, lng: 35.2897, type: 'city', tiers: T10 },
  { id: 'beit-shean', nameHe: 'בית שאן', lat: 32.4969, lng: 35.4989, type: 'city', tiers: T10 },
  { id: 'hula-valley', nameHe: 'עמק החולה', lat: 33.0500, lng: 35.6000, type: 'landmark', tiers: T10 },

  // --- Tier 13 additions ---
  { id: 'ashkelon', nameHe: 'אשקלון', lat: 31.6688, lng: 34.5742, type: 'city', tiers: T13 },
  { id: 'rehovot', nameHe: 'רחובות', lat: 31.8947, lng: 34.8093, type: 'city', tiers: T13 },
  { id: 'kiryat-shmona', nameHe: 'קריית שמונה', lat: 33.2075, lng: 35.5695, type: 'city', tiers: T13 },
  { id: 'dimona', nameHe: 'דימונה', lat: 31.0689, lng: 35.0334, type: 'city', tiers: T13 },
  { id: 'arad', nameHe: 'ערד', lat: 31.2589, lng: 35.2128, type: 'city', tiers: T13 },
  { id: 'herzliya', nameHe: 'הרצליה', lat: 32.1663, lng: 34.8434, type: 'city', tiers: T13 },
  { id: 'mount-tabor', nameHe: 'הר תבור', lat: 32.6866, lng: 35.3919, type: 'mountain', tiers: T13 },
  { id: 'masada', nameHe: 'מצדה', lat: 31.3156, lng: 35.3536, type: 'landmark', tiers: T13 },
  { id: 'timna-park', nameHe: 'פארק תמנע', lat: 29.7796, lng: 34.9642, type: 'landmark', tiers: T13 },
  { id: 'route-1', nameHe: 'כביש 1', lat: 31.90, lng: 35.00, type: 'road', tiers: T13 },
  { id: 'route-6', nameHe: 'כביש 6', lat: 32.20, lng: 34.95, type: 'road', tiers: T13 },
  { id: 'route-90', nameHe: 'כביש 90', lat: 30.50, lng: 35.35, type: 'road', tiers: T13 },
  { id: 'yavne', nameHe: 'יבנה', lat: 31.8714, lng: 34.7402, type: 'city', tiers: T13 },
  { id: 'kfar-saba', nameHe: 'כפר סבא', lat: 32.1858, lng: 34.9077, type: 'city', tiers: T13 },
  { id: 'nahariya', nameHe: 'נהריה', lat: 33.0059, lng: 35.0938, type: 'city', tiers: T13 },
  { id: 'caesarea', nameHe: 'קיסריה', lat: 32.5000, lng: 34.9000, type: 'landmark', tiers: T13 },
  { id: 'ein-gedi', nameHe: 'עין גדי', lat: 31.4618, lng: 35.3822, type: 'landmark', tiers: T13 },
];
