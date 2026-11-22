import { MaterialIcons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { formatPlaceDate } from '../constants/placeDates.mjs';
import {
  TRIP_LABELS,
  TRIP_STOP_COUNT_LABEL,
} from '../constants/messages.mjs';
import { COLORS, ICON_SIZE } from '../constants/theme';
import styles from './TripsSection.styles';

/** @param {{ trip: import('../types/domain').SavedTrip, markers: import('../types/domain').SavedMarker[], expanded: boolean, onToggle: () => void, onEdit: () => void, onDelete: () => void, onFocusPlace: (place: import('../types/domain').SavedMarker) => void, onChangeStops: (markerIds: number[]) => void }} props */
export default function TripCard({
  trip,
  markers,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  onFocusPlace,
  onChangeStops,
}) {
  const stops = trip.markerIds.flatMap((id) => {
    const place = markers.find((marker) => marker.id === id);
    return place ? [place] : [];
  });

  return (
    <View style={styles.tripCard}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={styles.tripCardHeader}
      >
        <View style={styles.tripCardInfo}>
          <Text style={styles.tripCardName}>{trip.name}</Text>
          <Text style={styles.tripCardDates}>
            {formatPlaceDate(trip.startDate)} – {formatPlaceDate(trip.endDate)}
            {' · '}{TRIP_STOP_COUNT_LABEL(stops.length)}
          </Text>
        </View>
        <MaterialIcons
          name={expanded ? 'expand-less' : 'expand-more'}
          size={ICON_SIZE.medium}
          color={COLORS.textSecondary}
        />
      </TouchableOpacity>
      <View style={styles.tripActions}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onEdit}
          style={styles.tripActionButton}
        >
          <Text style={styles.tripActionText}>{TRIP_LABELS.edit}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onDelete}
          style={styles.tripActionButton}
        >
          <Text style={styles.tripDeleteText}>{TRIP_LABELS.delete}</Text>
        </TouchableOpacity>
      </View>
      {expanded ? (
        <View style={styles.tripStops}>
          {stops.map((place, index) => (
            <View key={place.id} style={styles.tripStopRow}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => onFocusPlace(place)}
                style={styles.tripStopName}
              >
                <Text style={styles.tripStopText}>{index + 1}. {place.title}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={TRIP_LABELS.movePlaceUp(place.title)}
                disabled={index === 0}
                onPress={() => {
                  const next = [...trip.markerIds];
                  [next[index - 1], next[index]] = [next[index], next[index - 1]];
                  onChangeStops(next);
                }}
                style={styles.tripOrderButton}
              >
                <MaterialIcons
                  name="keyboard-arrow-up"
                  size={ICON_SIZE.medium}
                  color={index === 0 ? COLORS.placeholder : COLORS.textSecondary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={TRIP_LABELS.movePlaceDown(place.title)}
                disabled={index === stops.length - 1}
                onPress={() => {
                  const next = [...trip.markerIds];
                  [next[index], next[index + 1]] = [next[index + 1], next[index]];
                  onChangeStops(next);
                }}
                style={styles.tripOrderButton}
              >
                <MaterialIcons
                  name="keyboard-arrow-down"
                  size={ICON_SIZE.medium}
                  color={index === stops.length - 1 ? COLORS.placeholder : COLORS.textSecondary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={TRIP_LABELS.removePlace(place.title)}
                onPress={() => onChangeStops(trip.markerIds.filter((id) => id !== place.id))}
                style={styles.tripOrderButton}
              >
                <MaterialIcons name="close" size={ICON_SIZE.small} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          ))}
          {!stops.length ? (
            <Text style={styles.tripEmpty}>{TRIP_LABELS.emptyStops}</Text>
          ) : null}
          <Text style={styles.tripStopsLabel}>{TRIP_LABELS.addPlaces}</Text>
          {markers.map((place) => {
            const included = trip.markerIds.includes(place.id);
            return (
              <TouchableOpacity
                key={place.id}
                accessibilityRole="button"
                accessibilityState={{ selected: included }}
                onPress={() => onChangeStops(
                  included
                    ? trip.markerIds.filter((id) => id !== place.id)
                    : [...trip.markerIds, place.id]
                )}
                style={styles.tripPlacePickerRow}
              >
                <MaterialIcons
                  name={included ? 'check-box' : 'check-box-outline-blank'}
                  size={ICON_SIZE.small}
                  color={included ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={styles.tripPickerName} numberOfLines={1}>{place.title}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
