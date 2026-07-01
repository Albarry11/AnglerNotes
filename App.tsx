import React, {useEffect} from 'react';
import {Platform, StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {
  House,
  Money,
  OpenAiLogo,
  User as UserIcon,
  GameController,
} from 'phosphor-react-native';
import {View} from 'react-native';
import notifee, {AndroidImportance} from '@notifee/react-native';

import {AuthProvider, useAuth} from './src/utils/authContext';
import {AntiGravityProvider} from './src/utils/antiGravityContext';
import {RootStackParamList, TabParamList} from './src/navigation/types';

// Screens
import LoginScreen from './src/login';
import RegisterPage from './src/register';
import HomeScreen from './src/(protected)/(tabs)/home';
import CurrencyExchangeScreen from './src/(protected)/(tabs)/currency-exchange';
import ChatTab from './src/(protected)/(tabs)/chatbot';
import MiniGameScreen from './src/(protected)/(tabs)/minigame';
import ProfileScreen from './src/(protected)/(tabs)/profile';
import AddNoteScreen from './src/(protected)/pages/addNote';
import EditNote from './src/(protected)/pages/editNote';
import ViewNoteScreen from './src/(protected)/pages/viewNote';
import SettingsScreen from './src/(protected)/pages/settings';
import SelectLocationModal from './src/(protected)/pages/modal.selectLocation';
import KesanPesanScreen from './src/(protected)/pages/kesanPesan';
import AlbarryProfile from './src/(protected)/pages/profile';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// Custom TabBarIcon component
const TabBarIcon = ({
  icon,
  color,
  focused,
}: {
  icon: React.ElementType;
  color: string;
  focused: boolean;
}) => {
  const IconComponent = icon;
  return (
    <View style={{alignItems: 'center', justifyContent: 'center'}}>
      <IconComponent
        size={24}
        color={color}
        weight={focused ? 'fill' : 'regular'}
      />
    </View>
  );
};

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#1b130d',
        tabBarInactiveTintColor: '#9a6b4c',
        tabBarStyle: {
          backgroundColor: '#fcfaf8',
          borderTopColor: '#f3ece7',
          height: 70,
          paddingBottom: 10,
        },
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          color: '#1b130d',
          fontSize: 14,
          fontWeight: 'bold',
        },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({color, focused}) => (
            <TabBarIcon icon={House} color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="CurrencyExchange"
        component={CurrencyExchangeScreen}
        options={{
          title: 'Tools',
          tabBarIcon: ({color, focused}) => (
            <TabBarIcon icon={Money} color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Chatbot"
        component={ChatTab}
        options={{
          headerShown: true,
          title: 'Chat',
          tabBarIcon: ({color, focused}) => (
            <TabBarIcon icon={OpenAiLogo} color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="MiniGame"
        component={MiniGameScreen}
        options={{
          title: 'Game',
          tabBarIcon: ({color, focused}) => (
            <TabBarIcon icon={GameController} color={color} focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({color, focused}) => (
            <TabBarIcon icon={UserIcon} color={color} focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function AuthNavigator() {
  const {user} = useAuth();

  // Setup notification channel for Android
  useEffect(() => {
    async function setupNotifications() {
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: 'default',
          name: 'Default',
          importance: AndroidImportance.HIGH,
          sound: 'default',
        });
      }
    }
    setupNotifications();
  }, []);

  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      {user ? (
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen
            name="AddNote"
            component={AddNoteScreen}
            options={{
              headerShown: true,
              title: 'Catat Tangkapan Baru',
              headerStyle: {backgroundColor: '#fcfaf8'},
              headerTitleStyle: {
                color: '#1b130d',
                fontSize: 24,
                fontWeight: 'bold',
              },
            }}
          />
          <Stack.Screen
            name="EditNote"
            component={EditNote}
            options={{
              headerShown: true,
              title: 'Edit Tangkapan',
              headerStyle: {backgroundColor: '#fcfaf8'},
              headerTitleStyle: {
                color: '#1b130d',
                fontSize: 24,
                fontWeight: 'bold',
              },
            }}
          />
          <Stack.Screen
            name="ViewNote"
            component={ViewNoteScreen}
            options={{
              headerShown: true,
              title: '',
              headerStyle: {backgroundColor: '#fcfaf8'},
              headerTitleStyle: {
                color: '#1b130d',
                fontSize: 24,
                fontWeight: 'bold',
              },
            }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              headerShown: true,
              title: 'Settings',
              headerStyle: {backgroundColor: '#fcfaf8'},
              headerTitleStyle: {
                color: '#1b130d',
                fontSize: 24,
                fontWeight: 'bold',
              },
            }}
          />
          <Stack.Screen
            name="SelectLocation"
            component={SelectLocationModal}
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
              headerShown: false,
              title: 'Pick Location',
            }}
          />
          <Stack.Screen
            name="KesanPesan"
            component={KesanPesanScreen}
            options={{
              headerShown: true,
              title: 'Impression & Messages',
              headerStyle: {backgroundColor: '#fcfaf8'},
              headerTitleStyle: {
                color: '#1b130d',
                fontSize: 24,
                fontWeight: 'bold',
              },
            }}
          />
          <Stack.Screen
            name="AlbarryProfile"
            component={AlbarryProfile}
            options={{
              headerShown: true,
              title: "Albarry's Profile",
              headerStyle: {backgroundColor: '#fcfaf8'},
              headerTitleStyle: {
                color: '#1b130d',
                fontSize: 24,
                fontWeight: 'bold',
              },
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterPage} />
        </>
      )}
    </Stack.Navigator>
  );
}

import {useGlobalPedometer} from './src/hooks/useGlobalPedometer';

function GlobalPedometer() {
  useGlobalPedometer();
  return null;
}

function App(): React.JSX.Element {
  return (
    <AntiGravityProvider>
      <AuthProvider>
        <GlobalPedometer />
        <StatusBar barStyle="dark-content" backgroundColor="#fcfaf8" />
        <NavigationContainer>
          <AuthNavigator />
        </NavigationContainer>
      </AuthProvider>
    </AntiGravityProvider>
  );
}

export default App;
