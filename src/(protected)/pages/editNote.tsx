import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {launchImageLibrary, launchCamera} from 'react-native-image-picker';
import {SafeAreaView} from 'react-native-safe-area-context';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import ImagePickerField from '../../components/ImagePickerField';
import LocationPickerField from '../../components/LocationPickerField';
import ReminderList from '../../components/ReminderList';
import db, {eq} from '../../db/db';
import {notes, reminders} from '../../db/schema';
import {locationEventEmitter} from '../../services/locationEvents';
import {useAuth} from '../../utils/authContext';
import {copyImageToAppDir} from '../../utils/image';
import {reverseGeocode} from '../../utils/location';
import {RootStackParamList} from '../../navigation/types';
import {colors} from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type EditNoteRouteProp = RouteProp<RootStackParamList, 'EditNote'>;

const EditNoteScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<EditNoteRouteProp>();
  const {user} = useAuth();
  const id = route.params.id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [locLoading, setLocLoading] = useState(false);
  const [stepCount, setStepCount] = useState<number | null>(null);

  const [reminderList, setReminderList] = useState<Date[]>([]);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const result = await db
          .select()
          .from(notes)
          .where(eq(notes.id, Number(id)))
          .get();
        if (result) {
          setTitle(result.title);
          setDescription(result.description);
          setImage(result.imagePath);
          setAddress(result.address || '');
          setLatitude(result.latitude || null);
          setLongitude(result.longitude || null);
          setStepCount(result.stepCount || null);
        } else {
          Alert.alert('Error', 'Note not found.');
          navigation.goBack();
        }
        const reminderRows = await db
          .select()
          .from(reminders)
          .where(eq(reminders.noteId, Number(id)))
          .all();
        setReminderList(reminderRows.map(r => new Date(r.reminderAt)));
      } catch (_err) {
        Alert.alert('Error', 'Failed to fetch note.');
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchNote();
    }
  }, [id, navigation]);

  useEffect(() => {
    const handleLocationSelected = async (loc: {
      latitude: number;
      longitude: number;
    }) => {
      setLocLoading(true);
      setLatitude(loc.latitude);
      setLongitude(loc.longitude);
      const addr = await reverseGeocode({
        latitude: loc.latitude,
        longitude: loc.longitude,
      });
      setAddress(addr);
      setLocLoading(false);
    };

    locationEventEmitter.on('locationSelected', handleLocationSelected);
    return () => {
      locationEventEmitter.off('locationSelected', handleLocationSelected);
    };
  }, []);

  const handlePickImage = async () => {
    Alert.alert('Photo Options', 'Choose photo source', [
      {
        text: 'Camera',
        onPress: async () => {
          const result = await launchCamera({
            mediaType: 'photo',
            quality: 1,
            saveToPhotos: true,
          });
          if (!result.didCancel && result.assets && result.assets.length > 0) {
            const pickedUri = result.assets[0].uri;
            if (pickedUri) {
              try {
                const newPath = await copyImageToAppDir(pickedUri);
                setImage(newPath);
              } catch (_e) {
                Alert.alert('Error', 'File system not available.');
              }
            }
          }
        },
      },
      {
        text: 'Gallery',
        onPress: async () => {
          const result = await launchImageLibrary({
            mediaType: 'photo',
            quality: 1,
          });
          if (!result.didCancel && result.assets && result.assets.length > 0) {
            const pickedUri = result.assets[0].uri;
            if (pickedUri) {
              try {
                const newPath = await copyImageToAppDir(pickedUri);
                setImage(newPath);
              } catch (_e) {
                Alert.alert('Error', 'File system not available.');
              }
            }
          }
        },
      },
      {text: 'Cancel', style: 'cancel'},
    ]);
  };

  const handlePickLocation = async () => {
    if (Platform.OS === 'android') {
      navigation.navigate('SelectLocation', {
        latitude: latitude?.toString(),
        longitude: longitude?.toString(),
      });
    } else {
      Alert.alert('Not Supported', 'Map is only available on Android.');
    }
  };

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };
  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };
  const handleConfirmDate = (date: Date) => {
    setReminderList(prev => [...prev, date]);
    hideDatePicker();
  };
  const handleRemoveReminder = (idx: number) => {
    setReminderList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle || !image) {
      Alert.alert('Error', 'Title and image are required.');
      return;
    }
    const existing = await db
      .select()
      .from(notes)
      .where(eq(notes.title, trimmedTitle))
      .get();
    if (existing && existing.id !== Number(id)) {
      Alert.alert('Error', 'Title must be unique.');
      return;
    }

    try {
      await db
        .update(notes)
        .set({
          title: trimmedTitle,
          description,
          imagePath: image,
          latitude,
          longitude,
          address,
        })
        .where(eq(notes.id, Number(id)));

      await db.delete(reminders).where(eq(reminders.noteId, Number(id)));
      for (const rem of reminderList) {
        await db.insert(reminders).values({
          noteId: Number(id),
          reminderAt: rem.toISOString(),
          createdAt: new Date().toISOString(),
        });
      }
      Alert.alert('Success', 'Note updated!');
      (navigation as any).navigate('Main');
    } catch (_err) {
      Alert.alert('Error', 'Failed to update note.');
    }
  };

  const handleDelete = async () => {
    Alert.alert('Delete', 'Are you sure you want to delete this note?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await db.delete(reminders).where(eq(reminders.noteId, Number(id)));
            await db.delete(notes).where(eq(notes.id, Number(id)));
            (navigation as any).navigate('Main');
          } catch (_e) {
            Alert.alert('Error', 'Failed to delete note.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1b130d" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={{padding: 24, paddingBottom: 48}}
        style={styles.scrollView}>
        <ImagePickerField image={image} onPick={handlePickImage} />

        <Text style={styles.label}>Nama Ikan / Judul</Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: Ikan Bawal 2kg"
          placeholderTextColor="#a97c5a"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Cerita Memancing</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Ceritakan pengalaman mancingmu..."
          placeholderTextColor="#a97c5a"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        {stepCount !== null && stepCount !== undefined && (
          <View style={styles.stepContainer}>
            <Text style={styles.stepLabel}>Langkah Trekking</Text>
            <Text style={styles.stepValue}>
              {stepCount} langkah ke spot mancing
            </Text>
          </View>
        )}

        <LocationPickerField
          address={address}
          loading={locLoading}
          onPick={handlePickLocation}
        />

        <View style={styles.reminderSection}>
          <Text style={styles.label}>Reminders</Text>
          <ReminderList
            reminders={reminderList}
            onRemove={handleRemoveReminder}
            removable={true}
          />
          <TouchableOpacity
            style={styles.addReminderButton}
            onPress={showDatePicker}
            activeOpacity={0.8}>
            <Text style={styles.addReminderText}>+ Add Reminder</Text>
          </TouchableOpacity>
        </View>

        <DateTimePickerModal
          isVisible={isDatePickerVisible}
          mode="datetime"
          onConfirm={handleConfirmDate}
          onCancel={hideDatePicker}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.85}>
          <Text style={styles.saveButtonText}>Update Tangkapan</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          activeOpacity={0.85}>
          <Text style={styles.deleteButtonText}>Hapus Tangkapan</Text>
        </TouchableOpacity>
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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    width: '100%',
    fontSize: 16,
    color: colors.primary,
  },
  textArea: {
    minHeight: 128,
    textAlignVertical: 'top',
  },
  stepContainer: {
    marginBottom: 14,
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 12,
  },
  stepLabel: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 4,
  },
  stepValue: {
    color: colors.accent,
    fontSize: 16,
  },
  reminderSection: {
    marginBottom: 16,
  },
  addReminderButton: {
    marginTop: 8,
    padding: 12,
    backgroundColor: colors.surfaceLight,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.oceanLight,
    alignItems: 'center',
  },
  addReminderText: {
    color: colors.oceanDark,
    fontWeight: '600',
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: colors.ocean,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 24,
    alignItems: 'center',
    elevation: 4,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.red500,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 14,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: colors.red500,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default EditNoteScreen;
