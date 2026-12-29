import { POPULAR_DESTINATIONS } from './destination-photos';

export const PLACE_CITIES = [
  ...POPULAR_DESTINATIONS,
  { name: 'Vũng Tàu', aliases: ['Vung Tau', 'Vungtau'] },
] as const;

export type PlaceCity = (typeof PLACE_CITIES)[number]['name'];

export const normalizePlace = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const cityKey = (name: string) =>
  normalizePlace(name).replace(/^(thanh pho|tp|tinh|phuong|dac khu) /, '');

const cities = new Map(PLACE_CITIES.flatMap(city =>
  [city.name, ...city.aliases].map(name => [cityKey(name), city.name] as const)));

// The first component distinguishes Hội An, Đà Nẵng from Đà Nẵng itself.
export const getPlaceCity = (destination: string) =>
  cities.get(cityKey(destination.split(',')[0]));
