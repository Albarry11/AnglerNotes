import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import {launchImageLibrary} from 'react-native-image-picker';
import {Picker} from '@react-native-picker/picker';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useEffect, useState} from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import UserAvatar from '../../components/UserAvatar';
import db, {eq} from '../../db/db';
import {users} from '../../db/schema';
import {useAuth} from '../../utils/authContext';
import {copyImageToAppDir} from '../../utils/image';
import {getAllTimezones} from '../../utils/location';
import {RootStackParamList} from '../../navigation/types';
import {colors} from '../../theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type UserData = {
  id: number;
  username: string;
  createdAt: string;
  profileImage: string | null;
  timezone: string;
};

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const {user, updateSavedUsername, refreshUser} = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [newUsername, setNewUsername] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPassword2, setNewPassword2] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('Asia/Jakarta');
  const [allTimezones] = useState<string[]>(getAllTimezones());

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      if (!user) {
        return;
      }
      const userRow = await db
        .select()
        .from(users)
        .where(eq(users.id, user.id))
        .get();
      if (userRow) {
        const {password, ...rest} = userRow;
        setUserData(rest);
        setNewUsername(rest.username);
        setProfileImage(rest.profileImage ?? null);
        setTimezone(rest.timezone ?? 'Asia/Jakarta');
      }
      setLoading(false);
    };
    fetchUser();
  }, [user]);

  const handlePickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 1,
    });
    if (!result.didCancel && result.assets && result.assets.length > 0) {
      const pickedUri = result.assets[0].uri;
      if (pickedUri) {
        try {
          const newPath = await copyImageToAppDir(pickedUri);
          setProfileImage(newPath);
        } catch (_e) {
          Alert.alert('Error', 'File system not available.');
        }
      }
    }
  };

  const handleSaveProfile = async () => {
    if (!user || !userData) {
      return;
    }
    const trimmed = newUsername.trim();
    if (!trimmed || trimmed.length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters.');
      return;
    }
    if (/\s/.test(trimmed)) {
      Alert.alert('Error', 'Username cannot contain spaces.');
      return;
    }
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.username, trimmed))
      .get();
    if (existing && existing.id !== user.id) {
      Alert.alert('Error', 'Username already exists.');
      return;
    }
    await db
      .update(users)
      .set({
        username: trimmed,
        profileImage: profileImage ?? '',
        timezone: timezone,
      })
      .where(eq(users.id, user.id));
    await updateSavedUsername(trimmed);
    await refreshUser();
    Alert.alert('Success', 'Profile updated!');
  };

  const handleChangePassword = async () => {
    if (!user || !userData) {
      return;
    }
    if (!oldPassword.trim() || !newPassword.trim() || !newPassword2.trim()) {
      Alert.alert('Error', 'Please fill all password fields.');
      return;
    }
    if (newPassword.trim().length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword.trim() !== newPassword2.trim()) {
      Alert.alert('Error', 'New passwords do not match.');
      return;
    }
    const oldHash = CryptoJS.SHA256(oldPassword.trim()).toString();
    const userRow = await db
      .select()
      .from(users)
      .where(eq(users.id, user.id))
      .get();
    if (!userRow || userRow.password !== oldHash) {
      Alert.alert('Error', 'Old password is incorrect.');
      return;
    }
    const newHash = CryptoJS.SHA256(newPassword.trim()).toString();
    await db
      .update(users)
      .set({password: newHash})
      .where(eq(users.id, user.id));
    setOldPassword('');
    setNewPassword('');
    setNewPassword2('');
    Alert.alert('Success', 'Password changed!');
  };



  if (loading || !userData) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={{padding: 16, paddingBottom: 48}}
        style={styles.scrollView}>
        <View style={styles.profileImageSection}>
          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8}>
            <UserAvatar uri={profileImage || ''} size={100} />
            <Text style={styles.changePhotoText}>Change photo</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Username</Text>
          <TextInput
            style={styles.input}
            value={newUsername}
            onChangeText={setNewUsername}
            placeholderTextColor="#a97c5a"
          />
          <View style={styles.marginTop}>
            <Text style={styles.cardTitle}>Timezone</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={timezone}
                onValueChange={setTimezone}
                style={{width: '100%', color: '#1b130d'}}>
                {allTimezones.map(tz => (
                  <Picker.Item key={tz} label={tz} value={tz} />
                ))}
              </Picker>
            </View>
          </View>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveProfile}
            activeOpacity={0.85}>
            <Text style={styles.buttonText}>Save Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Change Password</Text>
          <TextInput
            style={[styles.input, styles.marginBottomSmall]}
            placeholder="Old password"
            value={oldPassword}
            onChangeText={setOldPassword}
            secureTextEntry
            placeholderTextColor="#a97c5a"
          />
          <TextInput
            style={[styles.input, styles.marginBottomSmall]}
            placeholder="New password"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            placeholderTextColor="#a97c5a"
          />
          <TextInput
            style={[styles.input, styles.marginBottomSmall]}
            placeholder="Repeat new password"
            value={newPassword2}
            onChangeText={setNewPassword2}
            secureTextEntry
            placeholderTextColor="#a97c5a"
          />
          <TouchableOpacity
            style={[styles.saveButton, styles.marginTopSmall]}
            onPress={handleChangePassword}
            activeOpacity={0.85}>
            <Text style={styles.buttonText}>Change Password</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.primary,
    fontSize: 16,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  profileImageSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  changePhotoText: {
    color: colors.ocean,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '700',
  },
  card: {
    marginBottom: 16,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
  },
  cardTitle: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardTitleRow: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.primary,
  },
  marginTop: {
    marginTop: 8,
  },
  marginTopSmall: {
    marginTop: 4,
  },
  marginBottomSmall: {
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: colors.surfaceLight,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  saveButton: {
    backgroundColor: colors.ocean,
    marginTop: 12,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
