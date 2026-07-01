import Geolocation from 'react-native-geolocation-service';
import moment from 'moment-timezone';
import tzlookup from 'tz-lookup';

// Mendapatkan list lengkap timezone IANA
export function getAllTimezones(): string[] {
  return moment.tz.names();
}

// Mendapatkan timezone dari koordinat
export function getTimezoneFromCoords(lat: number, lon: number): string {
  return tzlookup(lat, lon);
}

// Reverse geocode using OpenStreetMap Nominatim (free, no API key)
export async function reverseGeocode({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'AnglerNotesRN/1.0',
        },
      },
    );
    const data = await response.json();
    if (data && data.display_name) {
      return data.display_name;
    }
    return '';
  } catch {
    return '';
  }
}

// Geocode (search location by text) using Nominatim
export async function geocodeAddress(
  address: string,
): Promise<{latitude: number; longitude: number} | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address,
      )}&limit=1`,
      {
        headers: {
          'User-Agent': 'AnglerNotesRN/1.0',
        },
      },
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }
    return null;
  } catch {
    return null;
  }
}

// Get current position using react-native-geolocation-service
export function getCurrentPosition(): Promise<{
  latitude: number;
  longitude: number;
}> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      error => {
        reject(error);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  });
}

// Request location permission (Android)
export async function requestLocationPermission(): Promise<boolean> {
  try {
    const {PermissionsAndroid} = require('react-native');
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'AnglerNotes needs access to your location.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
}

export default {};
