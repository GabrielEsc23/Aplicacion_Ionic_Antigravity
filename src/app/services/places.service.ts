import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TouristPlace } from '../models/place.model';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private mapCenterRequestSubject = new BehaviorSubject<{ lat: number; lng: number; zoom?: number; openPlaceId?: string } | null>(null);
  public mapCenterRequest$: Observable<{ lat: number; lng: number; zoom?: number; openPlaceId?: string } | null> = this.mapCenterRequestSubject.asObservable();

  private places: TouristPlace[] = [
    {
      id: '1',
      name: 'Parque de El Retiro',
      description: 'El pulmón verde de Madrid, un oasis de 125 hectáreas con un hermoso estanque artificial y el Palacio de Cristal.',
      category: 'Parque',
      lat: 40.411333,
      lng: -3.682635,
      image: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?w=800&auto=format&fit=crop&q=60',
      rating: 4.8,
      address: 'Plaza de la Independencia, 7, 28001 Madrid',
      hours: 'Lunes a Domingo: 06:00 - 22:00',
      fee: 'Gratuito',
      details: 'El Retiro no es solo uno de los pulmones de Madrid, sino que ofrece también cultura, ocio y deporte. Entre sus elementos arquitectónicos e históricos más importantes se encuentran: el Estanque Grande donde se pueden alquilar barcas de remo, el Palacio de Velázquez y el Palacio de Cristal, ambos utilizados actualmente como salas de exposiciones del Museo Reina Sofía.'
    },
    {
      id: '2',
      name: 'Museo Nacional del Prado',
      description: 'Una de las pinacotecas más importantes del mundo, albergando obras maestras de Velázquez, Goya, El Greco y El Bosco.',
      category: 'Museo',
      lat: 40.413782,
      lng: -3.692123,
      image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&auto=format&fit=crop&q=60',
      rating: 4.9,
      address: 'Calle de Ruiz de Alarcón, 23, 28014 Madrid',
      hours: 'Lunes a Sábado: 10:00 - 20:00 | Domingos: 10:00 - 19:00',
      fee: '15,00 € (Gratuito de Lunes a Sábado de 18:00 a 20:00)',
      details: 'El Museo Nacional del Prado es el museo más conocido de Madrid y uno de los museos de arte más importantes del mundo. El edificio que alberga el museo fue diseñado por el arquitecto Juan de Villanueva en 1785 por orden de Carlos III. Su colección cuenta con más de 8.000 pinturas y cerca de 1.000 esculturas.'
    },
    {
      id: '3',
      name: 'Templo de Debod',
      description: 'Un antiguo templo egipcio del siglo II a.C., regalado a España, famoso por sus espectaculares vistas del atardecer.',
      category: 'Monumento',
      lat: 40.424103,
      lng: -3.717753,
      image: 'https://images.unsplash.com/photo-1509840841025-9088ba78a826?w=800&auto=format&fit=crop&q=60',
      rating: 4.6,
      address: 'Calle de Ferraz, 1, 28008 Madrid',
      hours: 'Martes a Domingo: 10:00 - 20:00 (Cerrado Lunes)',
      fee: 'Gratuito',
      details: 'El Templo de Debod es un templo del antiguo Egipto localizado actualmente en Madrid. Fue un regalo de Egipto a España en 1968 en agradecimiento por la ayuda española para salvar los templos de Nubia (principalmente el de Abu Simbel) con motivo de la construcción de la presa de Asuán.'
    },
    {
      id: '4',
      name: 'Palacio Real de Madrid',
      description: 'El palacio real más grande de Europa Occidental, residencia oficial de la familia real española usada para ceremonias oficiales.',
      category: 'Monumento',
      lat: 40.418012,
      lng: -3.714312,
      image: 'https://images.unsplash.com/photo-1549880181-56a44cf8a4a1?w=800&auto=format&fit=crop&q=60',
      rating: 4.7,
      address: 'Calle de Bailén, s/n, 28071 Madrid',
      hours: 'Lunes a Sábado: 10:00 - 19:00 | Domingos: 10:00 - 16:00',
      fee: '12,00 €',
      details: 'Con una extensión de 135.000 m² y 3.418 habitaciones, es el palacio real más grande de Europa Occidental. Alberga un patrimonio histórico-artístico de incalculable valor, destacando el conjunto de instrumentos musicales conocido como los Stradivarius Palatinos, así como colecciones de pintura, escultura y tapices.'
    },
    {
      id: '5',
      name: 'Real Jardín Botánico',
      description: 'Un jardín histórico de 8 hectáreas fundado en 1755, que alberga miles de especies de plantas de todo el planeta.',
      category: 'Naturaleza',
      lat: 40.411139,
      lng: -3.689842,
      image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop&q=60',
      rating: 4.5,
      address: 'Plaza de Murillo, 2, 28014 Madrid',
      hours: 'Lunes a Domingo: 10:00 - 21:00 (Varía según época)',
      fee: '4,00 € (Reducida: 2,00 €)',
      details: 'El Real Jardín Botánico es un centro de investigación del Consejo Superior de Investigaciones Científicas. Diseñado por Sabatini y Juan de Villanueva, está estructurado en tres terrazas escalonadas que albergan plantas de Europa, América y el Pacífico en una distribución que sigue criterios científicos.'
    },
    {
      id: '6',
      name: 'Casa de Campo',
      description: 'El mayor parque público de Madrid, un inmenso bosque natural histórico con lago, teleférico, parque de atracciones y zoológico.',
      category: 'Naturaleza',
      lat: 40.423412,
      lng: -3.754415,
      image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&auto=format&fit=crop&q=60',
      rating: 4.6,
      address: 'Paseo de Extremadura, s/n, 28011 Madrid',
      hours: 'Lunes a Domingo: Abierto 24 horas',
      fee: 'Gratuito',
      details: 'La Casa de Campo es el parque público más grande de Madrid. Históricamente propiedad de la Corona como coto de caza, cuenta con más de 1.700 hectáreas. Alberga encinares, pinares y zonas fluviales, así como el Lago de la Casa de Campo, el Zoológico, el Parque de Atracciones y el Teleférico.'
    }
  ];

  constructor() {}

  /**
   * Retrieves all tourist places.
   */
  public getPlaces(): TouristPlace[] {
    return [...this.places];
  }

  /**
   * Retrieves a single tourist place by ID.
   */
  public getPlaceById(id: string): TouristPlace | undefined {
    return this.places.find(place => place.id === id);
  }

  /**
   * Filters places by category.
   */
  public getPlacesByCategory(category: string): TouristPlace[] {
    if (!category || category === 'Todos') {
      return this.getPlaces();
    }
    return this.places.filter(place => place.category.toLowerCase() === category.toLowerCase());
  }

  /**
   * Searches places by name or description.
   */
  public searchPlaces(query: string, category: string = 'Todos'): TouristPlace[] {
    const searchTerms = query.toLowerCase().trim();
    let filtered = this.getPlacesByCategory(category);

    if (searchTerms) {
      filtered = filtered.filter(
        place =>
          place.name.toLowerCase().includes(searchTerms) ||
          place.description.toLowerCase().includes(searchTerms) ||
          place.address.toLowerCase().includes(searchTerms)
      );
    }
    return filtered;
  }

  public requestMapCenter(lat: number, lng: number, zoom: number = 15, openPlaceId?: string) {
    this.mapCenterRequestSubject.next({ lat, lng, zoom, openPlaceId });
  }

  public clearMapCenterRequest() {
    this.mapCenterRequestSubject.next(null);
  }
}
