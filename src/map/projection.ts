// src/map/projection.ts
export interface LatLng {
  lat: number;
  lng: number;
}

export interface XY {
  x: number;
  y: number;
}

const LAT_MIN = 29.4;
const LAT_MAX = 33.4;
const LNG_MIN = 34.2;
const LNG_MAX = 35.9;
const SCALE = 200; // px per degree latitude

export const MAP_VIEWBOX = { width: 300, height: 800 };

const LAT_MID_RAD = ((LAT_MIN + LAT_MAX) / 2) * (Math.PI / 180);
const LNG_COS_FACTOR = Math.cos(LAT_MID_RAD);

export function latLngToXY(p: LatLng): XY {
  const x = (p.lng - LNG_MIN) * SCALE * LNG_COS_FACTOR;
  const y = (LAT_MAX - p.lat) * SCALE;
  return { x, y };
}

export function xyToLatLng(p: XY): LatLng {
  const lng = p.x / (SCALE * LNG_COS_FACTOR) + LNG_MIN;
  const lat = LAT_MAX - p.y / SCALE;
  return { lat, lng };
}
