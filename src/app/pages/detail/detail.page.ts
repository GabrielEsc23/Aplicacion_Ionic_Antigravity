import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonBadge,
  IonIcon,
  IonButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  star,
  locationOutline,
  timeOutline,
  cashOutline,
  mapOutline,
  arrowBackOutline
} from 'ionicons/icons';
import { TouristPlace } from '../../models/place.model';
import { PlacesService } from '../../services/places.service';
import { LocationService, GeoCoords } from '../../services/location.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonBadge,
    IonIcon,
    IonButton
  ]
})
export class DetailPage implements OnInit, OnDestroy {
  place?: TouristPlace;
  userCoords: GeoCoords | null = null;
  distanceStr: string = 'Calculando...';
  isSimulating: boolean = false;
  private subs: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private placesService: PlacesService,
    private locationService: LocationService
  ) {
    // Register IonIcons
    addIcons({
      star,
      locationOutline,
      timeOutline,
      cashOutline,
      mapOutline,
      arrowBackOutline
    });
  }

  ngOnInit() {
    // Get Place ID from route parameters
    const placeId = this.route.snapshot.paramMap.get('id');
    if (placeId) {
      this.place = this.placesService.getPlaceById(placeId);
    }

    // Redirect to home if place not found
    if (!this.place) {
      this.router.navigate(['/tabs/tab1']);
      return;
    }

    // Subscribe to location updates to recalculate distance
    this.subs.add(
      this.locationService.userLocation$.subscribe((coords) => {
        this.userCoords = coords;
        this.recalculateDistance();
      })
    );

    // Subscribe to simulation mode to display simulation badge
    this.subs.add(
      this.locationService.isSimulating$.subscribe((simulating) => {
        this.isSimulating = simulating;
      })
    );
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }

  private recalculateDistance() {
    if (!this.place || !this.userCoords) {
      this.distanceStr = 'No disponible';
      return;
    }

    const distKm = this.locationService.calculateDistance(
      this.userCoords.latitude,
      this.userCoords.longitude,
      this.place.lat,
      this.place.lng
    );

    this.distanceStr = this.locationService.formatDistance(distKm);
  }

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

  viewOnMap() {
    if (!this.place) return;
    
    // Request Tab 2 (Map) to center on this place and open its popup
    this.placesService.requestMapCenter(
      this.place.lat,
      this.place.lng,
      16,
      this.place.id
    );
    
    // Navigate to Map page tab
    this.router.navigate(['/tabs/tab2']);
  }
}
