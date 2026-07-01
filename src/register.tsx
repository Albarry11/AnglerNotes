import {Picker} from '@react-native-picker/picker';
import CryptoJS from 'crypto-js';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Eye, EyeSlash} from 'phosphor-react-native';
import React, {useState} from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import db, {eq} from './db/db';
import {users} from './db/schema';
import {useAuth} from './utils/authContext';
import {getAllTimezones} from './utils/location';
import {RootStackParamList} from './navigation/types';
import {colors} from './theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [timezone, setTimezone] = useState<string>('Asia/Jakarta');
  const [allTimezones] = useState<string[]>(getAllTimezones());
  const {login} = useAuth();
  const navigation = useNavigation<NavigationProp>();

  const handleRegister = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();
    const trimmedPassword2 = password2.trim();

    if (!trimmedUsername || !trimmedPassword || !trimmedPassword2) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }
    if (/\s/.test(trimmedUsername)) {
      Alert.alert('Error', 'Username cannot contain spaces.');
      return;
    }
    if (/\s/.test(trimmedPassword)) {
      Alert.alert('Error', 'Password cannot contain spaces.');
      return;
    }
    if (trimmedUsername.length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters.');
      return;
    }
    if (trimmedPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters.');
      return;
    }
    if (trimmedPassword !== trimmedPassword2) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      // Hash password
      const hash = CryptoJS.SHA256(trimmedPassword).toString();
      // Check if username exists
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.username, trimmedUsername))
        .get();
      if (existing) {
        Alert.alert('Error', 'Username already exists.');
        setLoading(false);
        return;
      }
      // Insert user
      await db.insert(users).values({
        username: trimmedUsername,
        password: hash,
        createdAt: new Date().toISOString(),
        timezone,
      });
      // Simpan session pakai context
      await login(trimmedUsername, trimmedPassword);
      Alert.alert('Success', 'Registration successful!');
      setUsername('');
      setPassword('');
      setPassword2('');
    } catch (_err) {
      console.error('Register Error:', _err);
      Alert.alert(
        'Error',
        'An unexpected error occurred: ' +
          (_err instanceof Error ? _err.message : String(_err)),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerImageContainer}>
        <Image
          source={require('../assets/images/backgroundImageSea.png')}
          style={styles.headerImage}
          resizeMode="cover"
        />
      </View>
      <View style={styles.formContainer}>
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholderTextColor="#a97c5a"
          />
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholderTextColor="#a97c5a"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(v => !v)}>
              {showPassword ? (
                <Eye size={24} color="#a97c5a" />
              ) : (
                <EyeSlash size={24} color="#a97c5a" />
              )}
            </TouchableOpacity>
          </View>
          <View style={styles.passwordContainer2}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Repeat Password"
              value={password2}
              onChangeText={setPassword2}
              secureTextEntry={!showPassword2}
              placeholderTextColor="#a97c5a"
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword2(v => !v)}>
              {showPassword2 ? (
                <Eye size={24} color="#a97c5a" />
              ) : (
                <EyeSlash size={24} color="#a97c5a" />
              )}
            </TouchableOpacity>
          </View>
          <View style={styles.timezoneContainer}>
            <Text style={styles.timezoneLabel}>Timezone</Text>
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
            style={styles.registerButton}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}>
            <Text style={styles.registerButtonText}>
              {loading ? 'Registering...' : 'Register'}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.8}>
          <Text style={styles.loginLinkText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerImageContainer: {
    width: '100%',
    height: 256,
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  formContainer: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  card: {
    width: '91.666%',
    maxWidth: 448,
    alignSelf: 'center',
    marginTop: -32,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 16,
    padding: 24,
    elevation: 24, // shadow-2xl
    alignItems: 'center',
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
  passwordContainer: {
    width: '100%',
    marginBottom: 14,
    position: 'relative',
  },
  passwordContainer2: {
    width: '100%',
    marginBottom: 24,
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 48,
    marginBottom: 0,
  },
  eyeIcon: {
    position: 'absolute',
    right: 14,
    top: '50%',
    transform: [{translateY: -12}],
  },
  timezoneContainer: {
    width: '100%',
    marginBottom: 14,
  },
  timezoneLabel: {
    color: colors.primary,
    marginBottom: 7,
  },
  pickerContainer: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  registerButton: {
    backgroundColor: colors.oceanLight,
    paddingVertical: 14,
    borderRadius: 9999,
    width: '100%',
    marginBottom: 7,
    elevation: 4,
  },
  registerButtonText: {
    color: colors.primary,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 20,
  },
  loginLink: {
    marginTop: 14,
    marginBottom: 48,
    alignItems: 'center',
  },
  loginLinkText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
