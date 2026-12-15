import type { JSX } from 'react';
import { WeatherCard, type SavedLocation } from '../../../entities/weather';

export interface SavedLocationsProps {
  locations: readonly SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({
  locations,
  onRefetch,
  onRemove,
}: SavedLocationsProps): JSX.Element {
  return (
    <section className="saved-locations" aria-labelledby="saved-locations-heading">
      <h2 id="saved-locations-heading" className="section-title">
        Saved Locations
      </h2>

      {locations.length === 0 ? (
        <p className="saved-locations__empty">
          No saved locations yet. Search for a city and save it to your list.
        </p>
      ) : (
        <ul className="saved-locations__list">
          {locations.map((item) => (
            <li key={item.id} className="saved-locations__item">
              <WeatherCard
                location={item}
                onRefetch={() => {
                  onRefetch(item.id);
                }}
                onRemove={() => {
                  onRemove(item.id);
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
