import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { MAP_DELTA } from '../constants/mapConfig';
import {
  LOCATION_LOOKUP_FAILED,
  LOCATION_UNAVAILABLE,
} from '../constants/messages.mjs';

/** @param {unknown} error */
function isLocationUnavailable(error) {
  if (!(error instanceof Error)) return false;
  return ('code' in error && error.code === 'ERR_CURRENT_LOCATION_IS_UNAVAILABLE')
    || error.message.includes('unsatisfied device settings');
}

/** @param {(available: boolean) => void} onLocationAvailabilityChange */
async function getInitialRegion(onLocationAvailabilityChange) {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    onLocationAvailabilityChange(false);
    return null;
  }
  if (!(await Location.hasServicesEnabledAsync())) {
    onLocationAvailabilityChange(false);
    return null;
  }

  onLocationAvailabilityChange(true);
  const location = await Location.getCurrentPositionAsync();
  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
    latitudeDelta: MAP_DELTA,
    longitudeDelta: MAP_DELTA,
  };
}

/**
 * @param {number} locationRequestId
 * @param {(available: boolean) => void} onLocationAvailabilityChange
 */
export default function useMapLocation(locationRequestId, onLocationAvailabilityChange) {
  const [region, setRegion] = useState(
    /** @type {import('react-native-maps').Region | null} */ (null)
  );
  const [locationNotice, setLocationNotice] = useState('');
  const [currentLocation, setCurrentLocation] = useState(
    /** @type {import('expo-location').LocationObject | null} */ (null)
  );

  useEffect(() => {
    let isMounted = true;

    getInitialRegion(onLocationAvailabilityChange)
      .then((initialRegion) => {
        if (!isMounted) return;
        if (initialRegion) setRegion(initialRegion);
        else setLocationNotice(LOCATION_UNAVAILABLE);
      })
      .catch((/** @type {unknown} */ error) => {
        if (!isMounted) return;
        if (isLocationUnavailable(error)) {
          onLocationAvailabilityChange(false);
          setLocationNotice(LOCATION_UNAVAILABLE);
          return;
        }
        console.error('Failed to get the initial map location:', error);
        setLocationNotice(LOCATION_LOOKUP_FAILED);
      });

    return () => {
      isMounted = false;
    };
  }, [onLocationAvailabilityChange]);

  useEffect(() => {
    if (!locationRequestId) return undefined;
    let isMounted = true;

    const centerOnUser = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        const servicesEnabled = status === 'granted'
          && await Location.hasServicesEnabledAsync();
        if (!isMounted) return;
        onLocationAvailabilityChange(servicesEnabled);

        if (!servicesEnabled) {
          setLocationNotice(LOCATION_UNAVAILABLE);
          return;
        }

        const location = await Location.getCurrentPositionAsync();
        if (!isMounted) return;
        setLocationNotice('');
        setCurrentLocation(location);
      } catch (error) {
        if (!isMounted) return;
        if (isLocationUnavailable(error)) {
          onLocationAvailabilityChange(false);
          setLocationNotice(LOCATION_UNAVAILABLE);
          return;
        }
        console.error('Failed to center the map on the current location:', error);
        setLocationNotice(LOCATION_LOOKUP_FAILED);
      }
    };

    void centerOnUser();
    return () => {
      isMounted = false;
    };
  }, [locationRequestId, onLocationAvailabilityChange]);

  return { region, setRegion, locationNotice, currentLocation };
}
