import { Component } from '@angular/core';
import { WorldMapComponent } from './components/world-map/world-map.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';

/**
 * Root component: an interactive world-map backdrop and an aurora glow behind
 * the live weather board. The map-focus signal lets the dashboard cards drive
 * the map on hover.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WorldMapComponent, DashboardComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {}
