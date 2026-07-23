import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import type { RegionWeather } from '../../core/models/region-weather';
import { WeatherApiService } from '../../core/weather-api.service';
import { aqiColor, temperatureColor } from '../../core/weather-visuals';
import { t } from '../../core/i18n/strings';
import { RegionCardComponent } from '../region-card/region-card.component';

type SortField = 'country' | 'capital' | 'aqi' | 'year';

/** Country always shown first, regardless of sort field or favourites. */
const PINNED_COUNTRY = 'India';
const FAVORITES_KEY = 'favoriteCountries';
const REFRESH_MS = 60 * 60 * 1000;
const CLOCK_MS = 30 * 1000;
/** How many cards are revealed initially and per scroll step. */
const PAGE_SIZE = 12;
/** Minimum gap between scroll-triggered loads, so one gesture reveals one batch. */
const SCROLL_COOLDOWN_MS = 500;

/**
 * The live weather board. India is pinned first, then favourites, then the rest
 * sorted by the chosen field. Cards load a batch at a time as the user scrolls
 * (infinite scroll). A hero strip summarises live world extremes. Live weather +
 * air quality refresh hourly; the clock ticks every 30s.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RegionCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly api = inject(WeatherApiService);
  readonly t = t;
  readonly sortFields: readonly SortField[] = ['country', 'capital', 'aqi', 'year'];

  readonly regions = signal<RegionWeather[]>([]);
  readonly favorites = signal<Set<string>>(loadFavorites());
  readonly hasError = signal(false);
  readonly loading = signal(false);
  readonly now = signal(Date.now());
  readonly sortField = signal<SortField>('country');
  readonly searchQuery = signal('');
  readonly visibleCount = signal(PAGE_SIZE);

  readonly totalCountries = computed(() => this.regions().length);

  /** All regions ordered: India, then favourites, then the rest — by the chosen field. */
  private readonly sortedRegions = computed(() => {
    const favs = this.favorites();
    const field = this.sortField();
    const rank = (r: RegionWeather) => (isPinned(r.country) ? 0 : favs.has(r.country) ? 1 : 2);
    return [...this.regions()].sort((a, b) => {
      const rankDiff = rank(a) - rank(b);
      return rankDiff !== 0 ? rankDiff : compare(a, b, field);
    });
  });

  /** Regions after the search filter; India is always kept regardless of the query. */
  readonly filteredRegions = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) return this.sortedRegions();
    return this.sortedRegions().filter((r) => isPinned(r.country) || matchesQuery(r, query));
  });

  readonly total = computed(() => this.filteredRegions().length);
  readonly visibleRegions = computed(() => this.filteredRegions().slice(0, this.visibleCount()));
  readonly allLoaded = computed(() => this.visibleCount() >= this.total());

  /** Live world extremes derived from the current readings, shown in the hero. */
  readonly extremes = computed(() => {
    const withWeather = this.regions().filter((r) => r.weatherCode >= 0);
    const withAir = this.regions().filter((r) => r.aqi >= 0);
    const pick = <T>(items: T[], better: (a: T, b: T) => boolean): T | null =>
      items.length ? items.reduce((best, item) => (better(item, best) ? item : best)) : null;
    return {
      hottest: pick(withWeather, (a, b) => a.temperatureC > b.temperatureC),
      coldest: pick(withWeather, (a, b) => a.temperatureC < b.temperatureC),
      worstAir: pick(withAir, (a, b) => a.aqi > b.aqi),
    };
  });

  /** Colour accents for the hero tiles, keyed off the live extreme values. */
  readonly hotColor = computed(() => temperatureColor(this.extremes().hottest?.temperatureC ?? 30));
  readonly coldColor = computed(() => temperatureColor(this.extremes().coldest?.temperatureC ?? -10));
  readonly airColor = computed(() => aqiColor(this.extremes().worstAir?.aqi ?? 160));

  private refreshTimer?: ReturnType<typeof setInterval>;
  private clockTimer?: ReturnType<typeof setInterval>;
  private scrollHandler = () => this.onScroll();
  private scrollCooldown = false;
  private lastScrollY = 0;

  ngOnInit(): void {
    this.refresh();
    this.refreshTimer = setInterval(() => this.refresh(), REFRESH_MS);
    this.clockTimer = setInterval(() => this.now.set(Date.now()), CLOCK_MS);
    window.addEventListener('scroll', this.scrollHandler, { passive: true });
  }

  ngOnDestroy(): void {
    clearInterval(this.refreshTimer);
    clearInterval(this.clockTimer);
    window.removeEventListener('scroll', this.scrollHandler);
  }

  private refresh(): void {
    this.loading.set(true);
    this.api
      .getLiveRegions()
      .then((data) => {
        this.regions.set(data);
        this.hasError.set(false);
      })
      .catch(() => this.hasError.set(true))
      .finally(() => this.loading.set(false));
  }

  setSort(field: SortField): void {
    this.sortField.set(field);
    this.visibleCount.set(PAGE_SIZE);
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    this.visibleCount.set(PAGE_SIZE);
  }

  toggleFavorite(country: string): void {
    if (isPinned(country)) return;
    const next = new Set(this.favorites());
    if (next.has(country)) next.delete(country);
    else next.add(country);
    this.favorites.set(next);
    saveFavorites(next);
  }

  isFavorite(country: string): boolean {
    return this.favorites().has(country);
  }

  readonly isPinnedCountry = (country: string): boolean => isPinned(country);

  private onScroll(): void {
    if (this.scrollCooldown) return;
    const doc = document.documentElement;
    const scrollY = window.scrollY;
    const goingDown = scrollY > this.lastScrollY;
    this.lastScrollY = scrollY;

    const distanceFromBottom = doc.scrollHeight - (window.innerHeight + scrollY);

    if (goingDown && !this.allLoaded() && distanceFromBottom <= 320) {
      this.visibleCount.update((c) => Math.min(c + PAGE_SIZE, this.total()));
      this.startCooldown();
    } else if (!goingDown && this.visibleCount() > PAGE_SIZE && distanceFromBottom > 720) {
      this.visibleCount.update((c) => Math.max(c - PAGE_SIZE, PAGE_SIZE));
      this.startCooldown();
    }
  }

  private startCooldown(): void {
    this.scrollCooldown = true;
    setTimeout(() => (this.scrollCooldown = false), SCROLL_COOLDOWN_MS);
  }
}

// --- pure helpers ---
const isPinned = (country: string): boolean => country === PINNED_COUNTRY;

function matchesQuery(region: RegionWeather, query: string): boolean {
  return (
    region.country.toLowerCase().includes(query) || region.capital.toLowerCase().includes(query)
  );
}

function compare(a: RegionWeather, b: RegionWeather, field: SortField): number {
  if (field === 'aqi') {
    const aqiA = a.aqi < 0 ? Number.NEGATIVE_INFINITY : a.aqi;
    const aqiB = b.aqi < 0 ? Number.NEGATIVE_INFINITY : b.aqi;
    return aqiB - aqiA;
  }
  if (field === 'year') {
    const yearA = a.establishedYear > 0 ? a.establishedYear : Number.POSITIVE_INFINITY;
    const yearB = b.establishedYear > 0 ? b.establishedYear : Number.POSITIVE_INFINITY;
    return yearA - yearB;
  }
  const valueA = field === 'capital' ? a.capital : a.country;
  const valueB = field === 'capital' ? b.capital : b.country;
  return valueA.localeCompare(valueB);
}

function loadFavorites(): Set<string> {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function saveFavorites(favorites: Set<string>): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
  } catch {
    // Ignore storage failures (e.g. private mode); favourites simply won't persist.
  }
}
