import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import { BehaviorSubject, Observable } from 'rxjs';

export interface GeoCoords {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  // Default simulated location: Puerta del Sol, Madrid, Spain
  private readonly SIMULATED_COORDS: GeoCoords = {
    latitude: 40.416775,
    longitude: -3.703790,
    accuracy: 10,
  };

  private userLocationSubject = new BehaviorSubject<GeoCoords | null>(null);
  public userLocation$: Observable<GeoCoords | null> = this.userLocationSubject.asObservable();

  private isSimulatingSubject = new BehaviorSubject<boolean>(true); // Active by default for best user experience out of the box
  public isSimulating$: Observable<boolean> = this.isSimulatingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$: Observable<string | null> = this.errorSubject.asObservable();

  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$: Observable<boolean> = this.isLoadingSubject.asObservable();

  constructor() {
    // Initialize with simulated location by default
    this.updateLocation();
  }

  /**
   * Toggles the simulation mode.
   * If true, uses Madrid coords. If false, queries Capacitor Geolocation.
   */
  public async setSimulationMode(simulate: boolean): Promise<void> {
    this.isSimulatingSubject.next(simulate);
    await this.updateLocation();
  }

  /**
   * Refreshes the user's location based on current simulation mode.
   */
  public async updateLocation(): Promise<GeoCoords | null> {
    this.isLoadingSubject.next(true);
    this.errorSubject.next(null);

    if (this.isSimulatingSubject.value) {
      // Simulate delay for realism
      await new Promise((resolve) => setTimeout(resolve, 600));
      this.userLocationSubject.next(this.SIMULATED_COORDS);
      this.isLoadingSubject.next(false);
      return this.SIMULATED_COORDS;
    }

    try {
      const permission = await Geolocation.checkPermissions();
      if (permission.location !== 'granted' && permission.coarseLocation !== 'granted') {
        const request = await Geolocation.requestPermissions();
        if (request.location !== 'granted' && request.coarseLocation !== 'granted') {
          throw new Error('Permiso de geolocalización denegado.');
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      const coords: GeoCoords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };

      this.userLocationSubject.next(coords);
      this.isLoadingSubject.next(false);
      return coords;
    } catch (err: any) {
      console.error('Error al obtener la ubicación:', err);
      let errMsg = 'No se pudo obtener la ubicación GPS.';
      if (err.message) {
        errMsg = err.message;
      }
      this.errorSubject.next(errMsg);
      // Fallback to simulated location if GPS fails and notify user
      this.userLocationSubject.next(this.SIMULATED_COORDS);
      this.isSimulatingSubject.next(true);
      this.isLoadingSubject.next(false);
      return this.SIMULATED_COORDS;
    }
  }

  /**
   * Calculates the distance in kilometers between two coordinates using the Haversine formula.
   */
  public calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance; // Distance in km
  }

  /**
   * Formats the distance into a human-readable string (meters or kilometers).
   */
  public formatDistance(km: number): string {
    if (km < 1) {
      const meters = Math.round(km * 1000);
      return `${meters} m`;
    }
    return `${km.toFixed(1)} km`;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
