import { displayPlaceTitle, planPlacePhotos, type PhotoPlace } from '@/features/trip/utils/place-photos';
import { normalizePlace } from '@/features/trip/data/place-cities';
import { getPlaceSuggestions, isPlaceInPlan } from '@/features/trip/utils/place-suggestions';
import type { MapPlacePrediction } from '@/base/types/maps';
import type { PlanActivity } from '../types';

export function activityPhotoPlaces(activities: PlanActivity[], destination: string, predictions: MapPlacePrediction[] = []): PhotoPlace[] {
  const suggestions = getPlaceSuggestions(destination, predictions);
  const places: PhotoPlace[] = [];
  for (const activity of activities) {
    if (activity.imageUrl) continue;
    const { id, title, location, pin } = activity;
    // Saved activities retain the map label, but not the article title used by Overview.
    const suggestion = suggestions.find(item => isPlaceInPlan(item, [activity]));
    if (suggestion) {
      places.push({ ...suggestion, id });
      continue;
    }
    const address = location?.trim() ?? '';
    const venue = displayPlaceTitle(address.split(',')[0].trim());
    const place = { id, title: displayPlaceTitle(title.trim()), location: address, coordinates: pin ?? undefined };
    // Free-form activity titles may be private. Match them locally only.
    if (venue && normalizePlace(venue) === normalizePlace(place.title)) {
      places.push(place);
      continue;
    }
    const candidates = venue ? [{ ...place, title: venue }, place] : [place];
    const match = candidates.find(candidate => planPlacePhotos([candidate], destination).ready.length);
    if (match) places.push(match);
  }
  return places;
}
