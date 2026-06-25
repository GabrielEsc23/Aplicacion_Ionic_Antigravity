import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonBadge,
  IonChip,
  IonLabel,
  IonProgressBar,
  IonButtons
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  locationOutline,
  star,
  refreshOutline,
  compassOutline,
  mapOutline,
  optionsOutline
} from 'ionicons/icons';
import { TouristPlace } from '../models/place.model';
import { PlacesService } from '../services/places.service';
import { LocationService, GeoCoords } from '../services/location.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonCard,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonIcon,
    IonBadge,
    IonChip,
    IonLabel,
    IonProgressBar,
    IonButtons
  ]
})
export class Tab1Page implements OnInit, OnDestroy {
  // Places state
  places: TouristPlace[] = [];
  filteredPlaces: (TouristPlace & { distance?: number; distanceStr?: string })[] = [];
  
  // Search & Filters
  searchQuery: string = '';
  selectedCategory: string = 'Todos';
  categories: string[] = ['Todos', 'Parques', 'Museos', 'Monumentos', 'Naturaleza'];

  // Geolocation state
  userCoords: GeoCoords | null = null;
  isSimulating: boolean = false;
  isLoadingLocation: boolean = false;
  locationError: string | null = null;

  private subs: Subscription = new Subscription();

  constructor(
    private router: Router,
    private placesService: PlacesService,
    private locationService: LocationService
  ) {
    // Register Icons
    addIcons({
      locationOutline,
      star,
      refreshOutline,
      compassOutline,
      mapOutline,
      optionsOutline
    });
  }

  ngOnInit() {
    // Load initial places list
    this.places = this.placesService.getPlaces();

    // Subscribe to user location changes
    this.subs.add(
      this.locationService.userLocation$.subscribe((coords) => {
        this.userCoords = coords;
        this.applyFiltersAndSorting();
      })
    );

    // Subscribe to simulation mode updates
    this.subs.add(
      this.locationService.isSimulating$.subscribe((simulating) => {
        this.isSimulating = simulating;
      })
    );

    // Subscribe to location loading state
    this.subs.add(
      this.locationService.isLoading$.subscribe((loading) => {
        this.isLoadingLocation = loading;
      })
    );

    // Subscribe to location errors
    this.subs.add(
      this.locationService.error$.subscribe((err) => {
        this.locationError = err;
      })
    );
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  /**
   * Refreshes the GPS location
   */
  async refreshLocation() {
    await this.locationService.updateLocation();
  }

  /**
   * Called when searchbar value changes
   */
  onSearchChange(event: any) {
    this.searchQuery = event.detail.value;
    this.applyFiltersAndSorting();
  }

  /**
   * Sets the active filter category
   */
  selectCategory(category: string) {
    this.selectedCategory = category;
    this.applyFiltersAndSorting();
  }

  /**
   * Filters and sorts places based on current criteria and calculates distances.
   */
  private applyFiltersAndSorting() {
    // 1. Fetch filtered places from search/category queries
    const matchingPlaces = this.placesService.searchPlaces(this.searchQuery, this.selectedCategory);

    // 2. Compute dynamic distance and format string
    this.filteredPlaces = matchingPlaces.map((place) => {
      let distance: number | undefined;
      let distanceStr: string | undefined;

      if (this.userCoords) {
        distance = this.locationService.calculateDistance(
          this.userCoords.latitude,
          this.userCoords.longitude,
          place.lat,
          place.lng
        );
        distanceStr = this.locationService.formatDistance(distance);
      }

      return {
        ...place,
        distance,
        distanceStr
      };
    });

    // 3. Sort by distance (closest first) if location is available
    if (this.userCoords) {
      this.filteredPlaces.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }
  }

  /**
   * Determines color theme based on category
   */
  getCategoryColor(category: string): string {
    switch (category.toLowerCase()) {
      case 'parque':
        return 'success';
      case 'museo':
        return 'danger';
      case 'monumento':
        return 'warning';
      case 'naturaleza':
        return 'secondary';
      default:
        return 'primary';
    }
  }

  /**
   * Routing helper to details page
   */
  goToDetail(id: string) {
    this.router.navigate(['/place', id]);
  }
}
