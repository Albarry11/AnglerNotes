import {Gear, SignOut, UserFocus} from 'phosphor-react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, TouchableOpacity, View, ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import UserAvatar from '../../components/UserAvatar';
import db, {eq} from '../../db/db';
import {users} from '../../db/schema';
import {useAuth} from '../../utils/authContext';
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

const ProfileScreen = () => {
  const {user, logout} = useAuth();
  const navigation = useNavigation<NavigationProp>();
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      if (!user) {
        return;
      }
      const userRow = await db
        .select()
        .from(users)
        .where(eq(users.id, user.id))
        .get();
      if (userRow) {
        setUserData(userRow);
      }
    };
    fetchUser();
  }, [user]);

  const joinedDate = userData?.createdAt
    ? new Date(userData.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '-';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <UserAvatar uri={userData?.profileImage || ''} size={120} />
        <Text style={styles.username}>
          {userData?.username || 'Loading...'}
        </Text>
        <Text style={styles.joinedDate}>Bergabung sejak {joinedDate}</Text>
      </View>
      <ScrollView 
        style={styles.menuContainer}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Settings Button */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('Settings')}
          activeOpacity={0.8}>
          <View style={styles.menuIconWrapper}>
            <Gear size={28} color="#a97c5a" weight="fill" />
          </View>
          <Text style={styles.menuText}>Settings</Text>
        </TouchableOpacity>
        {/* Creator Profile Button */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('AlbarryProfile')}
          activeOpacity={0.8}>
          <View style={styles.menuIconWrapper}>
            <UserFocus size={28} color="#a97c5a" weight="fill" />
          </View>
          <Text style={styles.menuText}>Creator Profile</Text>
        </TouchableOpacity>
        {/* Pesan Kesan Button */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.navigate('KesanPesan')}
          activeOpacity={0.8}>
          <View style={styles.menuIconWrapper}>
            <Text style={{fontSize: 24}}>🎓</Text>
          </View>
          <Text style={styles.menuText}>Pesan Kesan</Text>
        </TouchableOpacity>
        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.menuButton, styles.logoutButton]}
          onPress={logout}
          activeOpacity={0.8}>
          <View style={[styles.menuIconWrapper, styles.logoutIconWrapper]}>
            <SignOut size={28} color="#ef4444" weight="bold" />
          </View>
          <Text style={styles.logoutText}>Logout</Text>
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
  header: {
    alignItems: 'center',
    paddingVertical: 48,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
  },
  username: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: '800',
    marginTop: 16,
    letterSpacing: -0.015,
  },
  joinedDate: {
    color: colors.accent,
    fontSize: 16,
    marginTop: 8,
  },
  menuContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 2, // shadow-sm
  },
  menuIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuText: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: 'auto',
    backgroundColor: '#fef2f2', // light red background
  },
  logoutIconWrapper: {
    backgroundColor: '#fee2e2',
  },
  logoutText: {
    color: colors.red500,
    fontSize: 18,
    fontWeight: '700',
  },
});

export default ProfileScreen;
