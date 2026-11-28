// tests/projection.test.ts
import { describe, it, expect } from 'vitest';
import { latLngToXY, xyToLatLng, MAP_VIEWBOX } from '../src/map/projection';

describe('projection', () => {
  it('round-trips lat/lng through XY conversion', () => {
    const original = { lat: 31.7683, lng: 35.2137 }; // Jerusalem
    const xy = latLngToXY(original);
    const back = xyToLatLng(xy);
    expect(back.lat).toBeCloseTo(original.lat, 6);
    expect(back.lng).toBeCloseTo(original.lng, 6);
  });

  it('maps the northernmost point near the top of the viewBox', () => {
    const xy = latLngToXY({ lat: 33.4, lng: 35.0 });
    expect(xy.y).toBeCloseTo(0, 1);
  });

  it('maps the southernmost point near the bottom of the viewBox', () => {
    const xy = latLngToXY({ lat: 29.4, lng: 35.0 });
    expect(xy.y).toBeCloseTo(MAP_VIEWBOX.height, 1);
  });

  it('keeps points within the viewBox bounds for Israel-range coordinates', () => {
    const xy = latLngToXY({ lat: 31.0, lng: 35.5 });
    expect(xy.x).toBeGreaterThanOrEqual(0);
    expect(xy.x).toBeLessThanOrEqual(MAP_VIEWBOX.width);
    expect(xy.y).toBeGreaterThanOrEqual(0);
    expect(xy.y).toBeLessThanOrEqual(MAP_VIEWBOX.height);
  });
});
