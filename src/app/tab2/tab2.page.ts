import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonFab,
  IonFabButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { locateOutline, compassOutline, refreshOutline } from 'ionicons/icons';
import * as L from 'leaflet';
import { PlacesService } from '../services/places.service';
import { LocationService, GeoCoords } from '../services/location.service';
import { TouristPlace } from '../models/place.model';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonFab,
    IonFabButton
  ]
})
export class Tab2Page implements OnInit, OnDestroy {
  private map?: L.Map;
  private userMarker?: L.Marker;
  private placeMarkers: Map<string, L.Marker> = new Map();
  
  private userCoords: GeoCoords | null = null;
  private isMapInitialized: boolean = false;
  private subs: Subscription = new Subscription();

  constructor(
    private router: Router,
    private placesService: PlacesService,
    private locationService: LocationService
  ) {
    // Register Icons
    addIcons({ locateOutline, compassOutline, refreshOutline });
  }

  ngOnInit() {
    // Subscribe to location updates
    this.subs.add(
      this.locationService.userLocation$.subscribe((coords) => {
        this.userCoords = coords;
        this.updateUserMarker();
      })
    );
  }

  // Ionic lifecycle hook: triggers when the tab becomes active.
  // This is the ideal place to initialize/render maps in Ionic to avoid sizing issues.
  ionViewDidEnter() {
    if (!this.isMapInitialized) {
      this.initMap();
    } else {
      // Refresh map size dynamically to prevent partial grey screens after tab navigation
      if (this.map) {
        this.map.invalidateSize();
      }
    }
    
    // Check for map center request from detail page
    this.checkForCenterRequest();
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
    if (this.map) {
      this.map.remove();
      this.isMapInitialized = false;
    }
  }

  /**
   * Initializes the Leaflet map and configures openstreetmap tiles.
   */
  private initMap() {
    // Center initially in Madrid, Spain (Puerta del Sol)
    const initialLat = this.userCoords?.latitude || 40.416775;
    const initialLng = this.userCoords?.longitude || -3.703790;

    this.map = L.map('leaflet-map', {
      zoomControl: false, // We'll place custom controls if needed or rely on default
      attributionControl: true
    }).setView([initialLat, initialLng], 14);

    // Add TileLayer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(this.map);

    this.isMapInitialized = true;

    // Load and render tourist site markers
    this.renderTouristMarkers();

    // Render user location marker if coordinates are available
    this.updateUserMarker();
    
    // Add default zoom control at bottom-right
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
  }

  /**
   * Puts tourist place markers onto the map.
   */
  private renderTouristMarkers() {
    if (!this.map) return;

    const places = this.placesService.getPlaces();

    places.forEach((place) => {
      // Create a custom icon with category-specific color & emoji/symbol
      const customIcon = this.createPlaceIcon(place.category);

      const marker = L.marker([place.lat, place.lng], { icon: customIcon })
        .addTo(this.map!);

      // Bind dynamic popup with detail link
      const popupContent = this.generatePopupHtml(place);
      marker.bindPopup(popupContent, {
        closeButton: false,
        maxWidth: 240
      });

      // Keep reference of the marker
      this.placeMarkers.set(place.id, marker);
    });

    // Listen to popup open event to hook navigation button click
    this.map.on('popupopen', (e: L.PopupEvent) => {
      const popupNode = e.popup.getElement();
      if (popupNode) {
        const btn = popupNode.querySelector('.popup-nav-btn');
        if (btn) {
          const placeId = btn.getAttribute('data-id');
          if (placeId) {
            btn.addEventListener('click', () => {
              this.router.navigate(['/place', placeId]);
            });
          }
        }
      }
    });
  }

  /**
   * Helper to create styled custom Leaflet markers
   */
  private createPlaceIcon(category: string): L.DivIcon {
    let pinClass = '';
    let emoji = '';

    switch (category.toLowerCase()) {
      case 'parque':
        pinClass = 'pin-parque';
        emoji = '🌳';
        break;
      case 'museo':
        pinClass = 'pin-museo';
        emoji = '🏛️';
        break;
      case 'monumento':
        pinClass = 'pin-monumento';
        emoji = '🗼';
        break;
      case 'naturaleza':
        pinClass = 'pin-naturaleza';
        emoji = '⛰️';
        break;
      default:
        pinClass = 'pin-primary';
        emoji = '📍';
    }

    return L.divIcon({
      className: 'custom-pin-marker-container',
      html: `
        <div class="custom-pin-marker">
          <div class="pin-body ${pinClass}">
            <span class="pin-icon">${emoji}</span>
          </div>
          <div class="pin-shadow"></div>
        </div>
      `,
      iconSize: [32, 40],
      iconAnchor: [16, 40],
      popupAnchor: [0, -36]
    });
  }

  /**
   * Generates HTML template inside the Leaflet Marker Popup
   */
  private generatePopupHtml(place: TouristPlace): string {
    let distanceStr = '';
    if (this.userCoords) {
      const dist = this.locationService.calculateDistance(
        this.userCoords.latitude,
        this.userCoords.longitude,
        place.lat,
        place.lng
      );
      distanceStr = this.locationService.formatDistance(dist);
    }

    return `
      <div class="map-popup-card">
        <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 700; color: #1e1e1e;">${place.name}</h4>
        <span style="font-size: 11px; font-weight: 600; text-transform: uppercase; color: #666666;">${place.category}</span>
        ${distanceStr ? `<div style="display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: #3880ff; margin: 6px 0 8px 0;">📍 ${distanceStr}</div>` : '<div style="margin-bottom: 8px;"></div>'}
        <button class="popup-nav-btn" data-id="${place.id}" style="width: 100%; border: none; outline: none; background: #3880ff; color: white; padding: 6px 10px; font-size: 11px; font-weight: 700; border-radius: 8px; cursor: pointer; box-shadow: 0 2px 6px rgba(56, 128, 255, 0.2);">Ver Detalles</button>
      </div>
    `;
  }

  /**
   * Updates or creates the user's location GPS marker
   */
  private updateUserMarker() {
    if (!this.map || !this.userCoords) return;

    const userLatLng = L.latLng(this.userCoords.latitude, this.userCoords.longitude);

    if (this.userMarker) {
      this.userMarker.setLatLng(userLatLng);
    } else {
      const userIcon = L.divIcon({
        className: 'user-location-marker-container',
        html: `
          <div class="user-location-marker">
            <div class="pulse"></div>
            <div class="dot"></div>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      this.userMarker = L.marker(userLatLng, { icon: userIcon, zIndexOffset: 1000 })
        .addTo(this.map);
    }
  }

  /**
   * Checks if there's a pending center-map request and acts on it
   */
  private checkForCenterRequest() {
    this.subs.add(
      this.placesService.mapCenterRequest$.subscribe((request) => {
        if (request && this.map) {
          const { lat, lng, zoom, openPlaceId } = request;
          
          // Pan to target
          this.map.setView([lat, lng], zoom || 15);
          
          // Open target popup after a small delay to allow panning
          if (openPlaceId) {
            setTimeout(() => {
              const marker = this.placeMarkers.get(openPlaceId);
              if (marker) {
                marker.openPopup();
              }
            }, 300);
          }

          // Clear request so it doesn't repeat
          this.placesService.clearMapCenterRequest();
        }
      })
    );
  }

  /**
   * Centers map view on current user GPS location
   */
  recenterOnUser() {
    if (this.map && this.userCoords) {
      this.map.setView([this.userCoords.latitude, this.userCoords.longitude], 15);
    }
  }

  /**
   * Triggers location update
   */
  async refreshLocation() {
    await this.locationService.updateLocation();
  }
}
