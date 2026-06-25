export interface TouristPlace {
  id: string;
  name: string;
  description: string;
  category: 'Parque' | 'Museo' | 'Monumento' | 'Naturaleza';
  lat: number;
  lng: number;
  image: string;
  rating: number;
  address: string;
  details?: string;
  hours?: string;
  fee?: string;
}
