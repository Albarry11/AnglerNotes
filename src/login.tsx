import AsyncStorage from '@react-native-async-storage/async-storage';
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
import {useAuth} from './utils/authContext';
import {RootStackParamList} from './navigation/types';
import {colors} from './theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [hasSavedUsername, setHasSavedUsername] = useState(false);
  const navigation = useNavigation<NavigationProp>();
  const {login} = useAuth();

  React.useEffect(() => {
    (async () => {
      const savedUsername = await AsyncStorage.getItem('saved_username');
      if (savedUsername) {
        setUsername(savedUsername);
        setHasSavedUsername(true);
      }
    })();
  }, []);



  const handleLogin = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      Alert.alert('Error', 'Username and password are required.');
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
    setLoading(true);
    try {
      const success = await login(trimmedUsername, trimmedPassword);
      if (!success) {
        Alert.alert('Error', 'Invalid username or password.');
        setLoading(false);
        return;
      }
      Alert.alert('Success', 'You are now logged in!');
      setUsername('');
      setPassword('');
    } catch (_err) {
      Alert.alert('Error', 'An unexpected error occurred.');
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
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}>
              <Text style={styles.loginButtonText}>
                {loading ? 'Logging in...' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          style={styles.registerLink}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.8}>
          <Text style={styles.registerLinkText}>
            Don&apos;t have an account? Sign up
          </Text>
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
  buttonRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  loginButton: {
    backgroundColor: colors.oceanLight,
    paddingVertical: 14,
    borderRadius: 9999,
    flex: 1,
    elevation: 4,
    marginRight: 7,
  },
  loginButtonText: {
    color: colors.primary,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 20,
  },

  registerLink: {
    marginTop: 14,
    marginBottom: 48,
    alignItems: 'center',
  },
  registerLinkText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
