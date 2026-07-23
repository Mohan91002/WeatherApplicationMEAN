import { ChangeDetectionStrategy, Component, computed, HostListener, inject, signal } from '@angular/core';
import { MapFocusService } from '../../core/map-focus.service';
import { WORLD_LAND_PATH } from '../../core/world-map-data';

/** SVG pixel size of the map (2:1 equirectangular). */
const MAP_WIDTH = 1600;
const MAP_HEIGHT = 800;
/** Default world-view centre (lon 10, lat 20) when nothing is hovered. */
const DEFAULT_VIEW = { lon: 10, lat: 20 };

/**
 * Interactive world-map background. An equirectangular land outline (viewBox
 * 0..360 x 0..180) that pans and zooms to whichever country a card is hovered
 * over (via the shared map-focus signal); when no card is hovered it holds the
 * default, centred world view. A marker pins the focused location.
 */
@Component({
  selector: 'app-world-map',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './world-map.component.html',
  styleUrl: './world-map.component.scss',
})
export class WorldMapComponent {
  private readonly mapFocus = inject(MapFocusService);

  readonly landPath = WORLD_LAND_PATH;
  readonly mapWidth = MAP_WIDTH;
  readonly mapHeight = MAP_HEIGHT;
  readonly lonLines = [30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  readonly latLines = [30, 60, 90, 120, 150];

  private readonly viewport = signal({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  });

  readonly focus = this.mapFocus.focus;

  /** Marker position, in map (viewBox) units, for the focused location. */
  readonly marker = computed(() => {
    const f = this.focus();
    if (!f) return null;
    return { x: f.lon + 180, y: 90 - f.lat, label: f.label };
  });

  /**
   * Focus pan/zoom transform (transform-origin: 0 0), eased slowly. Only the
   * hovered card (or the default view) drives this — not the cursor.
   */
  readonly focusTransform = computed(() => {
    const { w, h } = this.viewport();
    const f = this.focus();
    const point = f ?? DEFAULT_VIEW;

    const pointX = ((point.lon + 180) / 360) * MAP_WIDTH;
    const pointY = ((90 - point.lat) / 180) * MAP_HEIGHT;

    const cover = Math.max(w / MAP_WIDTH, h / MAP_HEIGHT);
    // Zoom in a little when focused so neighbouring countries give context.
    const scale = cover * (f ? 1.5 : 1.15);

    // Anchor the focused location in the open band near the top of the screen —
    // the card grid fills the centre, so a centred marker would sit behind it.
    const anchorX = w * 0.5;
    const anchorY = f ? h * 0.2 : h * 0.5;

    const tx = anchorX - scale * pointX;
    const ty = anchorY - scale * pointY;
    return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${scale.toFixed(3)})`;
  });

  @HostListener('window:resize')
  onResize(): void {
    this.viewport.set({ w: window.innerWidth, h: window.innerHeight });
  }
}
