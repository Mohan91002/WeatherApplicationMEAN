import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import type { RegionWeather } from '../../core/models/region-weather';
import { MapFocusService } from '../../core/map-focus.service';
import { t } from '../../core/i18n/strings';
import {
  aqiColor,
  iconForWeatherCode,
  skyCover,
  temperatureColor,
  timeZoneLabel,
} from '../../core/weather-visuals';

/**
 * One country plotted as a station model: a station tag and coordinates, a
 * sky-cover disc, and monospace TEMP / AIR / FX readouts. Hovering (or focusing)
 * a card pans the background world map to that location.
 */
@Component({
  selector: 'app-region-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './region-card.component.html',
  styleUrl: './region-card.component.scss',
})
export class RegionCardComponent {
  readonly region = input.required<RegionWeather>();
  readonly favorite = input(false);
  readonly pinned = input(false);
  /** Shared wall-clock timestamp (ms) that drives the local-time display. */
  readonly now = input(Date.now());
  /** Position in the visible grid — drives the staggered entrance animation. */
  readonly index = input(0);
  readonly favoriteToggle = output<string>();

  private readonly mapFocus = inject(MapFocusService);
  readonly t = t;

  /** Set when the flag image fails to load, so the emoji is shown instead. */
  readonly flagFailed = signal(false);

  readonly icon = computed(() => iconForWeatherCode(this.region().weatherCode));
  readonly aqiDot = computed(() => aqiColor(this.region().aqi));
  readonly tempColor = computed(() => temperatureColor(this.region().temperatureC));
  readonly cover = computed(() => skyCover(this.region().weatherCode));
  readonly hasReading = computed(() => this.region().weatherCode >= 0);
  readonly flagUrl = computed(() => `https://flagcdn.com/w160/${this.region().code}.png`);
  readonly localTime = computed(() => formatLocalTime(this.region().timeZone, this.now()));
  readonly zone = computed(() => timeZoneLabel(this.region().timeZone, new Date(this.now())));
  readonly stationId = computed(() => this.region().code.toUpperCase());
  readonly coords = computed(
    () => `${formatCoord(this.region().latitude, 'N', 'S')} ${formatCoord(this.region().longitude, 'E', 'W')}`,
  );
  readonly established = computed(() =>
    this.region().establishedYear > 0 ? String(this.region().establishedYear) : '—',
  );
  readonly currencyAvailable = computed(() => this.region().currencyRate >= 0);
  readonly rateText = computed(() =>
    this.currencyAvailable() ? formatRate(this.region().currencyRate) : '',
  );
  readonly favTitle = computed(() =>
    this.pinned() ? 'Pinned first' : this.favorite() ? 'Remove favourite' : 'Add favourite',
  );
  readonly favAria = computed(
    () =>
      (this.pinned() ? 'Pinned ' : this.favorite() ? 'Unfavourite ' : 'Favourite ') +
      this.region().country,
  );

  /** Pan the background map to this location when the card is hovered/focused. */
  onHover(): void {
    const r = this.region();
    this.mapFocus.focusOn(r.latitude, r.longitude, r.capital);
  }

  onToggle(): void {
    if (this.pinned()) return;
    this.favoriteToggle.emit(this.region().country);
  }

  onFlagError(): void {
    this.flagFailed.set(true);
  }
}

function formatCoord(value: number, positive: string, negative: string): string {
  return `${Math.abs(value).toFixed(1)}°${value >= 0 ? positive : negative}`;
}

/** Formats an exchange rate with thousands separators and adaptive precision. */
function formatRate(rate: number): string {
  const maximumFractionDigits = rate >= 100 ? 0 : rate >= 1 ? 2 : 4;
  return new Intl.NumberFormat('en', { maximumFractionDigits }).format(rate);
}

function formatLocalTime(timeZone: string, timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('en', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    }).format(new Date(timestamp));
  } catch {
    return '--:--';
  }
}
