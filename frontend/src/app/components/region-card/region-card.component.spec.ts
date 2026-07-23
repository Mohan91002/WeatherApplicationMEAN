import { TestBed } from '@angular/core/testing';
import { RegionCardComponent } from './region-card.component';
import type { RegionWeather } from '../../core/models/region-weather';

const region: RegionWeather = {
  country: 'India',
  capital: 'New Delhi',
  code: 'in',
  flag: '🇮🇳',
  timeZone: 'Asia/Kolkata',
  latitude: 20,
  longitude: 77,
  temperatureC: 26,
  temperatureF: 79,
  weatherCode: 3,
  summary: 'Overcast',
  aqi: 27,
  aqiCategory: 'Good',
  currencyCode: 'INR',
  currencySymbol: '₹',
  currencyRate: 96.34,
  establishedYear: 1947,
  officialLanguage: 'Hindi, English',
};

describe('RegionCardComponent', () => {
  it('renders the station identity and readouts from its signal input', async () => {
    await TestBed.configureTestingModule({ imports: [RegionCardComponent] }).compileComponents();

    const fixture = TestBed.createComponent(RegionCardComponent);
    fixture.componentRef.setInput('region', region);
    fixture.componentRef.setInput('pinned', true);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('India');
    expect(text).toContain('New Delhi');
    expect(text).toContain('IN');
    expect(text).toContain('26°C');
    expect(text).toContain('Good');
    // Pinned countries show the pin and are not favouritable.
    expect(text).toContain('📌');
  });

  it('emits a favourite toggle for a non-pinned country', async () => {
    await TestBed.configureTestingModule({ imports: [RegionCardComponent] }).compileComponents();

    const fixture = TestBed.createComponent(RegionCardComponent);
    fixture.componentRef.setInput('region', region);
    fixture.componentRef.setInput('pinned', false);
    fixture.detectChanges();

    let emitted: string | undefined;
    fixture.componentInstance.favoriteToggle.subscribe((c) => (emitted = c));
    fixture.componentInstance.onToggle();

    expect(emitted).toBe('India');
  });
});
