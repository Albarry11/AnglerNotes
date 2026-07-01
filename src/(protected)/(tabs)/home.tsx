import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {MagnifyingGlass, Plus, RocketLaunch} from 'phosphor-react-native';
import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import NoteCard from '../../components/NoteCard';
import db, {eq} from '../../db/db';
import {notes} from '../../db/schema';
import {useAuth} from '../../utils/authContext';
import {useAntiGravityContext} from '../../utils/antiGravityContext';
import {RootStackParamList} from '../../navigation/types';
import {colors} from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type Note = {
  id: number;
  imagePath: string;
  title: string;
  description: string;
};

const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const {user} = useAuth();
  const [noteList, setNoteList] = useState<Note[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'hasLocation' | 'newest'>('all');
  const [loading, setLoading] = useState(true);
  const {isAntiGravityEnabled, setAntiGravityEnabled} = useAntiGravityContext();

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const fetchNotes = async () => {
        setLoading(true);
        try {
          if (!user) {
            return;
          }
          const allNotes = await db
            .select()
            .from(notes)
            .where(eq(notes.userId, user.id))
            .all();
          if (isActive) {
            setNoteList(allNotes);
          }
        } catch (err) {
          console.error('Failed to fetch notes:', err);
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      };
      fetchNotes();
      return () => {
        isActive = false;
      };
    }, [user]),
  );

  let filteredNotes = noteList.filter(
    note =>
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.description.toLowerCase().includes(search.toLowerCase()),
  );

  // Apply filter
  if (filter === 'hasLocation') {
    filteredNotes = filteredNotes.filter(
      (n: any) => n.latitude != null && n.longitude != null,
    );
  } else if (filter === 'newest') {
    filteredNotes = [...filteredNotes].reverse();
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        stickyHeaderIndices={[0]}
        contentContainerStyle={{flexGrow: 1}}>
        <View style={styles.headerContainer}>
          <View style={styles.headerRow}>
            <View style={styles.iconWrapper}>
              <TouchableOpacity
                onPress={() => setAntiGravityEnabled(!isAntiGravityEnabled)}
                activeOpacity={0.7}>
                <RocketLaunch
                  size={28}
                  color={isAntiGravityEnabled ? '#00A86B' : '#9a6b4c'}
                  weight={isAntiGravityEnabled ? 'fill' : 'regular'}
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.headerTitle}>🎣 AnglerNotes</Text>
            <View style={styles.iconWrapperRight} />
          </View>
          <View style={styles.searchContainer}>
            <View style={styles.searchBox}>
              <View style={styles.searchIcon}>
                <MagnifyingGlass size={24} color="#9a6b4c" />
              </View>
              <TextInput
                placeholder="Cari tangkapan..."
                style={styles.searchInput}
                placeholderTextColor="#9a6b4c"
                value={search}
                onChangeText={setSearch}
              />
            </View>
            {/* Filter Chips */}
            <View style={styles.filterRow}>
              {[
                {key: 'all' as const, label: 'Semua'},
                {key: 'hasLocation' as const, label: '📍 Ada Lokasi'},
                {key: 'newest' as const, label: '🆕 Terbaru'},
              ].map(f => (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.filterChip,
                    filter === f.key && styles.filterChipActive,
                  ]}
                  onPress={() => setFilter(f.key)}
                  activeOpacity={0.8}>
                  <Text
                    style={[
                      styles.filterChipText,
                      filter === f.key && styles.filterChipTextActive,
                    ]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#1b130d" />
          </View>
        ) : filteredNotes.length === 0 ? (
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>
              Belum ada catatan mancing.{'\n'}Yuk catat tangkapanmu! 🐟
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <View style={{zIndex: 10}}>
              {filteredNotes.map((note, index) => (
                <NoteCard
                  key={note.id || index}
                  note={note}
                  isAntiGravityEnabled={isAntiGravityEnabled}
                  onPress={() => navigation.navigate('ViewNote', {id: note.id})}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
      <TouchableOpacity
        onPress={() => navigation.navigate('AddNote')}
        style={styles.fab}
        activeOpacity={0.85}>
        <Plus size={32} color="#fdf9f6" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    flexGrow: 1,
  },
  headerContainer: {
    backgroundColor: colors.background,
    zIndex: 50,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
    justifyContent: 'space-between',
  },
  iconWrapper: {
    width: 48,
  },
  iconWrapperRight: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  headerTitle: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
    letterSpacing: -0.015,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    height: 48,
    width: '100%',
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  searchIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 16,
    paddingRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: colors.accent,
    fontSize: 16,
    fontWeight: '400',
    paddingLeft: 8,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    width: '100%',
  },
  emptyText: {
    fontSize: 18,
    color: colors.accent,
    textAlign: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: colors.surface,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.ocean,
  },
  filterChipText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: colors.white,
  },
  listContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    backgroundColor: colors.ocean,
    borderRadius: 9999,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8, // shadow-lg
  },
});

export default HomeScreen;
