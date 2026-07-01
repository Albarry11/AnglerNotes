import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useEffect, useState} from 'react';
import {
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
import ImagePickerField from '../../components/ImagePickerField';
import LocationPickerField from '../../components/LocationPickerField';
import db, {eq} from '../../db/db';
import {notes} from '../../db/schema';
import {locationEventEmitter} from '../../services/locationEvents';
import {useAuth} from '../../utils/authContext';
import {copyImageToAppDir} from '../../utils/image';
import {reverseGeocode} from '../../utils/location';
import {RootStackParamList} from '../../navigation/types';
import {colors} from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type AddNoteRouteProp = RouteProp<RootStackParamList, 'AddNote'>;

const AddNoteScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AddNoteRouteProp>();
  const {user} = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [stepCount, setStepCount] = useState<number | null>(null);

  useEffect(() => {
    if (route.params?.capturedImage) {
      setImage(route.params.capturedImage);
    }
    if (route.params?.stepCount !== undefined) {
      setStepCount(route.params.stepCount);
    }
  }, [route.params?.capturedImage, route.params?.stepCount]);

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

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert('Error', 'Title is required.');
      return;
    }
    if (!image) {
      Alert.alert('Error', 'Image is required.');
      return;
    }
    if (!user) {
      Alert.alert('Error', 'User not found.');
      return;
    }
    const existing = await db
      .select()
      .from(notes)
      .where(eq(notes.title, trimmedTitle))
      .get();
    if (existing) {
      Alert.alert('Error', 'Title must be unique.');
      return;
    }

    try {
      await db.insert(notes).values({
        userId: user.id,
        imagePath: image,
        title: trimmedTitle,
        description,
        latitude,
        longitude,
        address,
        stepCount,
        createdAt: new Date().toISOString(),
      });
      navigation.goBack();
    } catch (_err) {
      Alert.alert('Error', 'Failed to save note.');
    }
  };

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

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.85}>
          <Text style={styles.saveButtonText}>Simpan Tangkapan</Text>
        </TouchableOpacity>
      </ScrollView>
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
  saveButton: {
    backgroundColor: colors.ocean,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 24,
    alignItems: 'center',
    elevation: 4, // shadow-md
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default AddNoteScreen;
