import { ComponentType } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View } from 'react-native';
import ActivityNavigator from './ActivityNavigator';
import JournalNavigator from './JournalNavigator';
import PetsNavigator from './PetsNavigator';
import HomeScreen from '@/features/home/screens/HomeScreen';
import FeedScreen from '@/features/feed/screens/FeedScreen';
import MedicalScreen from '@/features/medical/screens/MedicalScreen';
import RemindersScreen from '@/features/reminders/screens/RemindersScreen';
import SettingsScreen from '@/features/settings/screens/SettingsScreen';
import TrainingScreen from '@/features/training/screens/TrainingScreen';
import ExploreScreen from '@/features/explore/screens/ExploreScreen';
import type { MainTabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const tabScreens: Array<{
  name: keyof MainTabParamList;
  component: ComponentType<any>;
  label: string;
  icon: string;
}> = [
  { name: 'Home', component: HomeScreen, label: 'Home', icon: '🏠' },
  { name: 'Activity', component: ActivityNavigator, label: 'Activity', icon: '🗺️' },
  { name: 'Journal', component: JournalNavigator, label: 'Journal', icon: '📔' },
  { name: 'Feed', component: FeedScreen, label: 'Feed', icon: '🧵' },
  { name: 'Pets', component: PetsNavigator, label: 'Pets', icon: '🐾' },
  { name: 'Settings', component: SettingsScreen, label: 'Settings', icon: '⚙️' },
];

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <View className="items-center">
      <Text className="text-lg">{icon}</Text>
      {focused ? (
        <View className="mt-1 h-1 w-4 rounded-pill bg-sky-brand" />
      ) : (
        <View className="mt-1 h-1 w-4 rounded-pill bg-transparent" />
      )}
    </View>
  );
}

function MainTabsNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#4ea8ff',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 10,
          textTransform: 'uppercase',
        },
        tabBarStyle: {
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          height: 72,
          paddingBottom: 10,
          paddingTop: 8,
          position: 'absolute',
          backgroundColor: '#ffffff',
          shadowColor: '#0f172a0d',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 4,
        },
        tabBarIcon: ({ focused }) => {
          const current = tabScreens.find((tab) => tab.name === route.name);
          return <TabIcon icon={current?.icon ?? '✨'} focused={focused} />;
        },
      })}
    >
      {tabScreens.map((screen) => (
        <Tab.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          options={{ tabBarLabel: screen.label }}
        />
      ))}
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
      <Stack.Screen name="Explore" component={ExploreScreen} />
      <Stack.Screen name="Reminders" component={RemindersScreen} />
      <Stack.Screen name="Medical" component={MedicalScreen} />
      <Stack.Screen name="Training" component={TrainingScreen} />
    </Stack.Navigator>
  );
}

export default AppNavigator;

