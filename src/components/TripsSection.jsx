import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { formatPlaceDate, parsePlaceDate } from '../constants/placeDates.mjs';
import { RETRY_MESSAGE, TRIP_LABELS } from '../constants/messages.mjs';
import { COLORS, ICON_SIZE } from '../constants/theme';
import ConfirmDialog from './ConfirmDialog';
import TripCard from './TripCard';
import TripEditorDialog from './TripEditorDialog';
import styles from './TripsSection.styles';
import usePanelDrag from '../hooks/usePanelDrag';

/**
 * @param {{
 *   trips: ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'],
 *   markers: ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'],
 *   createTrip: (trip: { name: string, startDate: string, endDate: string }) => ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'][number],
 *   updateTrip: (id: number, trip: { name: string, startDate: string, endDate: string }) => void,
 *   deleteTrip: (id: number) => void,
 *   updateTripStops: (id: number, markerIds: number[]) => void,
 *   onDismiss: () => void,
 *   onDragStart: () => void,
 *   onDrag: (distance: number) => void,
 *   onDragEnd: (distance: number, velocity: number) => void,
 *   onFocusPlace: (
 *     place: ReturnType<typeof import('../hooks/useSavedMarkers').default>['markers'][number]
 *   ) => void
 * }} props
 */
export default function TripsSection({
  trips,
  markers,
  createTrip,
  updateTrip,
  deleteTrip,
  updateTripStops,
  onDismiss,
  onDragStart,
  onDrag,
  onDragEnd,
  onFocusPlace,
}) {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingTrip, setEditingTrip] = useState(
    /** @type {ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'][number] | null} */ (null)
  );
  const [expandedTripId, setExpandedTripId] = useState(
    /** @type {number | null} */ (null)
  );
  const [tripName, setTripName] = useState('');
  const [startDateText, setStartDateText] = useState('');
  const [endDateText, setEndDateText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [tripToDelete, setTripToDelete] = useState(
    /** @type {ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'][number] | null} */ (null)
  );
  const dismissResponder = usePanelDrag(onDragStart, onDrag, onDragEnd);

  const closeDialog = () => {
    setDialogVisible(false);
    setEditingTrip(null);
    setErrorMessage('');
  };

  const openNewTrip = () => {
    setEditingTrip(null);
    setTripName('');
    setStartDateText('');
    setEndDateText('');
    setErrorMessage('');
    setDialogVisible(true);
  };

  /**
   * @param {ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'][number]} trip
   */
  const openEditTrip = (trip) => {
    setEditingTrip(trip);
    setTripName(trip.name);
    setStartDateText(formatPlaceDate(trip.startDate));
    setEndDateText(formatPlaceDate(trip.endDate));
    setErrorMessage('');
    setDialogVisible(true);
  };

  const saveTrip = () => {
    const startDate = parsePlaceDate(startDateText);
    const endDate = parsePlaceDate(endDateText);
    if (!startDate || !endDate) {
      setErrorMessage(TRIP_LABELS.dateFormatError);
      return;
    }

    try {
      const trip = { name: tripName, startDate, endDate };
      if (editingTrip) {
        updateTrip(editingTrip.id, trip);
      } else {
        const createdTrip = createTrip(trip);
        setExpandedTripId(createdTrip.id);
      }
      closeDialog();
    } catch (error) {
      console.error('Failed to save trip:', error);
      setErrorMessage(error instanceof Error ? error.message : TRIP_LABELS.saveFailure);
    }
  };

  /**
   * @param {ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'][number]} trip
   */
  const requestDeleteTrip = (trip) => {
    setTripToDelete(trip);
  };

  const confirmDeleteTrip = () => {
    if (!tripToDelete) return;
    try {
      deleteTrip(tripToDelete.id);
      setTripToDelete(null);
    } catch (error) {
      console.error('Failed to delete trip:', error);
      setTripToDelete(null);
      Alert.alert(TRIP_LABELS.deleteFailureTitle, RETRY_MESSAGE);
    }
  };

  /**
   * @param {ReturnType<typeof import('../hooks/useSavedMarkers').default>['trips'][number]} trip
   * @param {number[]} markerIds
   */
  const changeStops = (trip, markerIds) => {
    try {
      updateTripStops(trip.id, markerIds);
    } catch (error) {
      console.error('Failed to change trip stops:', error);
      Alert.alert(TRIP_LABELS.updateStopsFailureTitle, RETRY_MESSAGE);
    }
  };

  return (
    <View style={styles.tripPanel}>
      <View {...dismissResponder.panHandlers}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={TRIP_LABELS.closePanel}
          onPress={onDismiss}
          style={styles.tripHandleArea}
        >
          <View style={styles.handle} />
        </TouchableOpacity>
        <View style={styles.tripSectionHeader}>
          <View>
            <Text style={styles.tripSectionTitle}>{TRIP_LABELS.title}</Text>
            <Text style={styles.tripSectionSubtitle}>
              {TRIP_LABELS.subtitle}
            </Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={openNewTrip}
            style={styles.tripCreateButton}
          >
            <MaterialIcons name="add" size={ICON_SIZE.small} color={COLORS.primary} />
            <Text style={styles.tripCreateText}>{TRIP_LABELS.create}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.tripList}
        contentContainerStyle={styles.tripListContent}
        keyboardShouldPersistTaps="handled"
      >
      {trips.length ? trips.map((trip) => (
        <TripCard
          key={trip.id}
          trip={trip}
          markers={markers}
          expanded={expandedTripId === trip.id}
          onToggle={() => setExpandedTripId(
            expandedTripId === trip.id ? null : trip.id
          )}
          onEdit={() => openEditTrip(trip)}
          onDelete={() => requestDeleteTrip(trip)}
          onFocusPlace={onFocusPlace}
          onChangeStops={(/** @type {number[]} */ markerIds) => changeStops(trip, markerIds)}
        />
      )) : (
        <Text style={styles.tripEmpty}>{TRIP_LABELS.empty}</Text>
      )}
      </ScrollView>

      <TripEditorDialog
        visible={dialogVisible}
        editing={Boolean(editingTrip)}
        name={tripName}
        startDate={startDateText}
        endDate={endDateText}
        errorMessage={errorMessage}
        onNameChange={setTripName}
        onStartDateChange={setStartDateText}
        onEndDateChange={setEndDateText}
        onClose={closeDialog}
        onSave={saveTrip}
      />
      <ConfirmDialog
        visible={Boolean(tripToDelete)}
        title={TRIP_LABELS.deleteTitle}
        message={tripToDelete
          ? TRIP_LABELS.deleteConfirmation(tripToDelete.name)
          : ''}
        onCancel={() => setTripToDelete(null)}
        onConfirm={confirmDeleteTrip}
      />
    </View>
  );
}
