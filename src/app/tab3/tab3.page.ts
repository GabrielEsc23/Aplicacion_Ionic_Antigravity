import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonToggle,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonButton,
  IonGrid,
  IonRow,
  IonCol
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  compassOutline,
  mapOutline,
  refreshOutline,
  shieldCheckmarkOutline,
  informationCircleOutline,
  statsChartOutline,
  optionsOutline
} from 'ionicons/icons';
import { LocationService, GeoCoords } from '../services/location.service';
import { PlacesService } from '../services/places.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonToggle,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonBadge,
    IonGrid,
    IonRow,
    IonCol,
    IonButton
  ]
})
export class Tab3Page implements OnInit, OnDestroy {
  // Settings state
  isSimulating: boolean = true;
  userCoords: GeoCoords | null = null;
  isLoadingLocation: boolean = false;

  // Stats state
  totalPlacesCount: number = 0;
  categoryStats: { name: string; count: number; color: string }[] = [];
  nearestPlaceName: string = 'N/A';
  nearestPlaceDist: string = 'N/A';

  private subs: Subscription = new Subscription();

  constructor(
    private locationService: LocationService,
    private placesService: PlacesService
  ) {
    // Register Icons
    addIcons({
      compassOutline,
      mapOutline,
      refreshOutline,
      shieldCheckmarkOutline,
      informationCircleOutline,
      statsChartOutline,
      optionsOutline
    });
  }

  ngOnInit() {
    // Subscribe to simulation mode
    this.subs.add(
      this.locationService.isSimulating$.subscribe((simulating) => {
        this.isSimulating = simulating;
        this.calculateStats();
      })
    );

    // Subscribe to user location
    this.subs.add(
      this.locationService.userLocation$.subscribe((coords) => {
        this.userCoords = coords;
        this.calculateStats();
      })
    );

    // Subscribe to loading state
    this.subs.add(
      this.locationService.isLoading$.subscribe((loading) => {
        this.isLoadingLocation = loading;
      })
    );

    // Calculate initial statistics
    this.calculateStats();
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  /**
   * Toggles simulated location state
   */
  async onSimulationToggle(event: any) {
    const checked = event.detail.checked;
    await this.locationService.setSimulationMode(checked);
  }

  /**
   * Refreshes GPS location manually
   */
  async refreshLocation() {
    await this.locationService.updateLocation();
  }

  /**
   * Computes statistics based on current places database and user position
   */
  private calculateStats() {
    const places = this.placesService.getPlaces();
    this.totalPlacesCount = places.length;

    // 1. Calculate count per category
    const counts: { [key: string]: number } = {
      Parque: 0,
      Museo: 0,
      Monumento: 0,
      Naturaleza: 0
    };

    places.forEach((p) => {
      if (counts[p.category] !== undefined) {
        counts[p.category]++;
      }
    });

    this.categoryStats = [
      { name: 'Parques', count: counts['Parque'], color: 'success' },
      { name: 'Museos', count: counts['Museo'], color: 'danger' },
      { name: 'Monumentos', count: counts['Monumento'], color: 'warning' },
      { name: 'Naturaleza', count: counts['Naturaleza'], color: 'secondary' }
    ];

    // 2. Calculate nearest place
    if (this.userCoords && places.length > 0) {
      let minDistance = Infinity;
      let closestPlaceName = 'N/A';

      places.forEach((place) => {
        const dist = this.locationService.calculateDistance(
          this.userCoords!.latitude,
          this.userCoords!.longitude,
          place.lat,
          place.lng
        );

        if (dist < minDistance) {
          minDistance = dist;
          closestPlaceName = place.name;
        }
      });

      this.nearestPlaceName = closestPlaceName;
      this.nearestPlaceDist = this.locationService.formatDistance(minDistance);
    } else {
      this.nearestPlaceName = 'N/A';
      this.nearestPlaceDist = 'N/A';
    }
  }
}
