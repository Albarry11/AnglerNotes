import {eq} from 'drizzle-orm';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import {SafeAreaView} from 'react-native-safe-area-context';
import ReminderList from '../../components/ReminderList';
import db from '../../db/db';
import {notes, reminders} from '../../db/schema';
import {useAuth} from '../../utils/authContext';
import {RootStackParamList} from '../../navigation/types';
import {colors} from '../../theme';
import {
  fetchWeather,
  getFishingAdvice,
  WeatherData,
} from '../../services/weather';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ViewNoteRouteProp = RouteProp<RootStackParamList, 'ViewNote'>;

const ViewNoteScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ViewNoteRouteProp>();
  const {user} = useAuth();
  const id = route.params.id;

  const [note, setNote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [reminderList, setReminderList] = useState<Date[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      setLoading(true);
      try {
        const result = await db
          .select()
          .from(notes)
          .where(eq(notes.id, Number(id)))
          .get();
        setNote(result);
        const reminderRows = await db
          .select()
          .from(reminders)
          .where(eq(reminders.noteId, Number(id)))
          .all();
        setReminderList(reminderRows.map(r => new Date(r.reminderAt)));

        // Fetch weather if location is available
        if (result && result.latitude != null && result.longitude != null) {
          setWeatherLoading(true);
          const w = await fetchWeather(result.latitude, result.longitude);
          setWeather(w);
          setWeatherLoading(false);
        }
      } catch (_err) {
        setNote(null);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchNote();
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1b130d" />
      </View>
    );
  }

  if (!note) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Note not found.</Text>
      </View>
    );
  }

  const showMap =
    note.latitude !== null &&
    note.latitude !== undefined &&
    note.longitude !== null &&
    note.longitude !== undefined;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={{paddingBottom: 32}}
        style={styles.scrollView}>
        <View style={styles.heroImageContainer}>
          <Image
            source={{uri: note.imagePath}}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>{note.title}</Text>
          <Text style={styles.description}>{note.description}</Text>

          {/* Weather Card */}
          {(weather || weatherLoading) && (
            <View style={styles.weatherCard}>
              <Text style={styles.cardTitle}>🌤️ Cuaca di Spot Mancing</Text>
              {weatherLoading ? (
                <ActivityIndicator size="small" color={colors.ocean} />
              ) : weather ? (
                <View>
                  <Text style={styles.weatherMain}>
                    {weather.description} — {weather.temperature}°C
                  </Text>
                  <Text style={styles.weatherWind}>
                    💨 Angin: {weather.windSpeed} km/h
                  </Text>
                  <Text style={styles.weatherAdvice}>
                    {getFishingAdvice(weather)}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {note.address ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Location</Text>
              <Text style={styles.cardText}>{note.address}</Text>
            </View>
          ) : null}
          {showMap && (
            <View style={styles.mapContainer}>
              <MapView
                style={{width: '100%', height: '100%'}}
                scrollEnabled={false}
                zoomEnabled={false}
                initialRegion={{
                  latitude: note.latitude,
                  longitude: note.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}>
                <Marker
                  coordinate={{
                    latitude: note.latitude,
                    longitude: note.longitude,
                  }}
                  title={note.title}
                />
              </MapView>
            </View>
          )}
          {reminderList.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.cardTitle}>Reminders</Text>
              <ReminderList reminders={reminderList} removable={false} />
            </View>
          )}
          {note.stepCount !== undefined && note.stepCount !== null && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Steps</Text>
              <Text style={styles.cardText}>{note.stepCount} steps</Text>
            </View>
          )}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Created At</Text>
            <Text style={styles.cardText}>
              {note.createdAt
                ? new Date(note.createdAt).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                    timeZone: user?.timezone || 'Asia/Jakarta',
                  })
                : '-'}
            </Text>
          </View>

          {user && note.userId === user.id && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('EditNote', {id: note.id})}
              activeOpacity={0.85}>
              <Text style={styles.editButtonText}>Edit Note</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorText: {
    fontSize: 18,
    color: colors.primary,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  heroImageContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  title: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  description: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '400',
    marginBottom: 24,
    lineHeight: 24,
  },
  section: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  weatherCard: {
    backgroundColor: '#e8f4f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.ocean,
  },
  weatherMain: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  weatherWind: {
    color: colors.accent,
    fontSize: 14,
    marginBottom: 8,
  },
  weatherAdvice: {
    color: colors.ocean,
    fontSize: 14,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  cardTitle: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardText: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '400',
  },
  mapContainer: {
    width: '100%',
    height: 192,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  editButton: {
    backgroundColor: colors.ocean,
    borderRadius: 12,
    paddingVertical: 16,
    marginBottom: 24,
    alignItems: 'center',
    elevation: 4,
  },
  editButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default ViewNoteScreen;
