import MapView, {Marker} from 'react-native-maps';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {MagnifyingGlass, MapPin} from 'phosphor-react-native';
import React, {useEffect, useRef, useState} from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Keyboard,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {locationEventEmitter} from '../../services/locationEvents';
import {requestLocationPermission, getCurrentPosition} from '../../utils/location';
import {RootStackParamList} from '../../navigation/types';
import {colors} from '../../theme';
import db from '../../db/db';
import {notes} from '../../db/schema';
import {desc, isNotNull} from 'drizzle-orm';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type SelectLocationRouteProp = RouteProp<RootStackParamList, 'SelectLocation'>;

interface LatLng {
  latitude: number;
  longitude: number;
}

export default function SelectLocationModal() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SelectLocationRouteProp>();

  const initialLat = route.params.latitude ? Number(route.params.latitude) : -6.2;
  const initialLng = route.params.longitude ? Number(route.params.longitude) : 106.816666;

  const [selectedMarkerLocation, setSelectedMarkerLocation] = useState<LatLng>({
    latitude: initialLat,
    longitude: initialLng,
  });

  const [permissionGranted, setPermissionGranted] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const mapRef = useRef<any>(null);

  // Hybrid Search States
  const [recentLocations, setRecentLocations] = useState<{address: string, latitude: number, longitude: number}[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // 1. Initial Load & Live GPS Auto-Center
  useEffect(() => {
    (async () => {
      const granted = await requestLocationPermission();
      setPermissionGranted(granted);
      
      if (granted && !route.params.latitude) {
        try {
          // Hanya auto-center jika user sedang buat catatan baru (bukan edit)
          const pos = await getCurrentPosition();
          if (pos) {
            setSelectedMarkerLocation(pos);
            try {
              mapRef.current?.animateToRegion({
                latitude: pos.latitude,
                longitude: pos.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }, 1500);
            } catch (err) {}
          }
        } catch (_e) {
          // Ignore if GPS fails
        }
      }
    })();
  }, [route.params.latitude]);

  // 2. Fetch Recent Locations from SQLite
  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await db.select().from(notes).where(isNotNull(notes.address)).orderBy(desc(notes.createdAt)).limit(10);
        const unique = [];
        const seen = new Set();
        for(const n of res) {
          if(n.address && n.latitude && n.longitude && !seen.has(n.address)) {
            seen.add(n.address);
            unique.push({address: n.address, latitude: n.latitude, longitude: n.longitude});
            if(unique.length === 3) break; // Hanya butuh 3 terbaru
          }
        }
        setRecentLocations(unique);
      } catch (e) {
        console.error(e);
      }
    };
    fetchRecent();
  }, []);

  // 3. Debounce Photon API Search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchText.trim().length > 2) {
        setSearchLoading(true);
        try {
          const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(searchText)}&limit=5`);
          const data = await res.json();
          if (data && data.features) {
             setSuggestions(data.features);
          }
        } catch(e) {
          setSuggestions([]);
        } finally {
          setSearchLoading(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText]);

  const handleMapClick = (coordinate: {latitude: number; longitude: number;}) => {
    setSelectedMarkerLocation(coordinate);
    setShowSuggestions(false);
    Keyboard.dismiss();
  };

  const handleSave = () => {
    locationEventEmitter.emit('locationSelected', {
      latitude: selectedMarkerLocation.latitude,
      longitude: selectedMarkerLocation.longitude,
    });
    navigation.goBack();
  };

  const handleSelectSuggestion = (lat: number, lng: number, addr: string) => {
    setSelectedMarkerLocation({latitude: lat, longitude: lng});
    mapRef.current?.animateToRegion({
      latitude: lat,
      longitude: lng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }, 1000);
    setSearchText(addr);
    setShowSuggestions(false);
    Keyboard.dismiss();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'top']}>
      <View style={styles.content}>
        {/* Search Bar Container */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search spot name..."
              placeholderTextColor="#a97c5a"
              value={searchText}
              onChangeText={setSearchText}
              onFocus={() => setShowSuggestions(true)}
              editable={true}
              returnKeyType="search"
            />
            {searchLoading ? (
               <Text style={{color: '#a97c5a', marginRight: 10}}>...</Text>
            ) : (
              <TouchableOpacity
                onPress={() => Keyboard.dismiss()}
                style={styles.searchButton}
                activeOpacity={0.85}>
                <MagnifyingGlass size={22} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
          
          {/* Dropdown Suggestions */}
          {showSuggestions && (
            <View style={styles.dropdown}>
              <ScrollView keyboardShouldPersistTaps="handled">
                {searchText.trim().length === 0 ? (
                  <>
                    <Text style={styles.dropdownTitle}>🕒 Recent Spots</Text>
                    {recentLocations.length > 0 ? recentLocations.map((loc, idx) => (
                      <TouchableOpacity key={idx} style={styles.dropdownItem} onPress={() => handleSelectSuggestion(loc.latitude, loc.longitude, loc.address)}>
                        <MapPin size={18} color={colors.oceanDark} weight="fill" />
                        <Text style={styles.dropdownText} numberOfLines={1}>{loc.address}</Text>
                      </TouchableOpacity>
                    )) : (
                      <Text style={styles.dropdownEmptyText}>No recent spots</Text>
                    )}
                  </>
                ) : (
                  <>
                    <Text style={styles.dropdownTitle}>🌍 Live Search (Photon)</Text>
                    {suggestions.map((sug, idx) => {
                      const name = sug.properties.name || '';
                      const state = sug.properties.state || '';
                      const country = sug.properties.country || '';
                      const display = [name, state, country].filter(Boolean).join(', ');
                      return (
                        <TouchableOpacity key={idx} style={styles.dropdownItem} onPress={() => handleSelectSuggestion(sug.geometry.coordinates[1], sug.geometry.coordinates[0], display)}>
                          <MapPin size={18} color={colors.primary} />
                          <Text style={styles.dropdownText} numberOfLines={2}>{display}</Text>
                        </TouchableOpacity>
                      )
                    })}
                  </>
                )}
              </ScrollView>
            </View>
          )}

          {!!searchError && <Text style={styles.errorText}>{searchError}</Text>}
        </View>

        {Platform.OS === 'android' ? (
          permissionGranted ? (
            <MapView
              ref={mapRef}
              style={{flex: 1}}
              initialRegion={{
                latitude: initialLat,
                longitude: initialLng,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }}
              onPress={e => handleMapClick(e.nativeEvent.coordinate)}
              showsUserLocation={true}
              showsCompass={true}
              onMapReady={() => {
                try {
                  mapRef.current?.animateToRegion({
                    latitude: selectedMarkerLocation.latitude,
                    longitude: selectedMarkerLocation.longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                  }, 1500);
                } catch(e) {}
              }}>
              <Marker
                coordinate={selectedMarkerLocation}
                title="Selected Spot"
              />
            </MapView>
          ) : (
            <View style={styles.centerTextContainer}>
              <Text>Waiting for GPS permission...</Text>
            </View>
          )
        ) : (
          <View style={styles.centerTextContainer}>
            <Text>Maps are only available on Android</Text>
          </View>
        )}

        {/* Floating Save Button */}
        <View style={styles.bottomContainer}>
          <Text style={styles.coordText}>
            Lat: {selectedMarkerLocation.latitude.toFixed(6)}, Lng:{' '}
            {selectedMarkerLocation.longitude.toFixed(6)}
          </Text>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            activeOpacity={0.85}>
            <Text style={styles.saveButtonText}>Save Fishing Spot</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.backgroundLight },
  content: { flex: 1, position: 'relative' },
  searchContainer: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 10,
    padding: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    elevation: 4,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.accentLight,
    fontWeight: '400',
    backgroundColor: 'transparent',
    padding: 0,
  },
  searchButton: {
    marginLeft: 8,
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: colors.oceanDark,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  dropdown: {
    backgroundColor: colors.white,
    marginTop: 8,
    borderRadius: 16,
    padding: 8,
    maxHeight: 250,
    elevation: 5,
  },
  dropdownTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.accent,
    marginBottom: 8,
    marginLeft: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownText: {
    marginLeft: 8,
    fontSize: 15,
    color: '#333333',
    flex: 1,
  },
  dropdownEmptyText: {
    fontStyle: 'italic',
    color: colors.accent,
    marginLeft: 4,
    paddingBottom: 8,
  },
  errorText: { color: colors.accent, fontSize: 16, marginTop: 4, textAlign: 'center' },
  centerTextContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottomContainer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: 16,
    backgroundColor: colors.backgroundLight,
  },
  coordText: { color: colors.primary, fontSize: 16, marginBottom: 8, textAlign: 'center' },
  saveButton: {
    width: '100%', height: 56,
    borderRadius: 16,
    backgroundColor: colors.oceanDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: { color: colors.white, fontSize: 18, fontWeight: '700' },
});
