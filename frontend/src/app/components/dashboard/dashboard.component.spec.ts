import { TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import type { RegionWeather } from '../../core/models/region-weather';

function mk(partial: Partial<RegionWeather>): RegionWeather {
  return {
    country: '',
    capital: '',
    code: '',
    flag: '',
    timeZone: 'UTC',
    latitude: 0,
    longitude: 0,
    temperatureC: 0,
    temperatureF: 32,
    weatherCode: 0,
    summary: 'Clear sky',
    aqi: 0,
    aqiCategory: 'Good',
    currencyCode: '',
    currencySymbol: '',
    currencyRate: -1,
    establishedYear: 0,
    officialLanguage: '',
    ...partial,
  };
}

const regions: RegionWeather[] = [
  mk({ country: 'India', capital: 'New Delhi', temperatureC: 26, aqi: 27, establishedYear: 1947 }),
  mk({ country: 'France', capital: 'Paris', temperatureC: 30, aqi: 40, establishedYear: 843 }),
  mk({ country: 'Chad', capital: "N'Djamena", temperatureC: 44, aqi: 500, establishedYear: 1960 }),
  mk({ country: 'Iceland', capital: 'Reykjavik', temperatureC: -5, aqi: 5, establishedYear: 1944 }),
];

/**
 * These exercise the dashboard's reactive logic (signals + computeds) directly.
 * The component is created without `detectChanges()`, so ngOnInit never runs —
 * no timers, scroll listeners or network. We drive the `regions` signal instead.
 */
describe('DashboardComponent (logic)', () => {
  beforeEach(() => localStorage.clear());

  function make() {
    const fixture = TestBed.createComponent(DashboardComponent);
    const c = fixture.componentInstance;
    c.regions.set(regions);
    return c;
  }

  it('keeps India pinned first, then orders the rest by AQI (worst first)', () => {
    const c = make();
    c.setSort('aqi');
    const order = c.filteredRegions().map((r) => r.country);
    expect(order[0]).toBe('India');
    expect(order.slice(1)).toEqual(['Chad', 'France', 'Iceland']);
  });

  it('orders by founding year (oldest first) after the pin', () => {
    const c = make();
    c.setSort('year');
    const order = c.filteredRegions().map((r) => r.country);
    expect(order[0]).toBe('India');
    expect(order[1]).toBe('France'); // 843 — oldest
  });

  it('filters by search but always keeps India', () => {
    const c = make();
    c.onSearch('paris');
    const names = c.filteredRegions().map((r) => r.country);
    expect(names).toContain('India');
    expect(names).toContain('France');
    expect(names).not.toContain('Chad');
  });

  it('computes the live extremes', () => {
    const c = make();
    expect(c.extremes().hottest?.country).toBe('Chad');
    expect(c.extremes().coldest?.country).toBe('Iceland');
    expect(c.extremes().worstAir?.country).toBe('Chad');
  });

  it('toggles favourites but never favourites the pinned country', () => {
    const c = make();
    c.toggleFavorite('Iceland');
    expect(c.isFavorite('Iceland')).toBe(true);
    c.toggleFavorite('Iceland');
    expect(c.isFavorite('Iceland')).toBe(false);

    c.toggleFavorite('India'); // pinned — ignored
    expect(c.isFavorite('India')).toBe(false);
  });
});
