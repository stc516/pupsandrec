import { formatElapsedHMS, haversineMeters, metersToMiles } from '@/utils/geo';

describe('haversineMeters', () => {
  it('returns ~0 for identical points', () => {
    const p = { latitude: 40.7128, longitude: -74.006 };
    expect(haversineMeters(p, p)).toBeLessThan(1);
  });

  it('returns plausible distance NYC to Philadelphia (~80 mi)', () => {
    const nyc = { latitude: 40.7128, longitude: -74.006 };
    const phl = { latitude: 39.9526, longitude: -75.1652 };
    const mi = metersToMiles(haversineMeters(nyc, phl));
    expect(mi).toBeGreaterThan(70);
    expect(mi).toBeLessThan(100);
  });
});

describe('metersToMiles', () => {
  it('converts 1609.344 m to 1 mile', () => {
    expect(metersToMiles(1609.344)).toBeCloseTo(1, 5);
  });
});

describe('formatElapsedHMS', () => {
  it('formats zero', () => {
    expect(formatElapsedHMS(0)).toBe('00:00:00');
  });

  it('formats 1h 2m 3s', () => {
    expect(formatElapsedHMS(3600 + 120 + 3)).toBe('01:02:03');
  });

  it('clamps negative to 00:00:00', () => {
    expect(formatElapsedHMS(-10)).toBe('00:00:00');
  });
});
