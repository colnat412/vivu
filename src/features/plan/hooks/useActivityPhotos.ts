import { usePlacePhotos } from '@/features/trip/components/PlaceThumbnail';
import type { PlanActivity } from '../types';
import { activityPhotoPlaces } from '../utils/activity-photos';
import useActivityDiscovery from './useActivityDiscovery';

export default function useActivityPhotos(activities: PlanActivity[], destination: string) {
  const needsPhotos = activities.some(activity => !activity.imageUrl);
  const { options } = useActivityDiscovery(destination, 'HIGHLIGHTS', '', !needsPhotos);
  const places = activityPhotoPlaces(activities, destination, options);
  const photos = usePlacePhotos(places, destination, true);
  return new Map(photos.map(photo => [photo.id, photo]));
}
