import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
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
import { DUO } from '@/theme/duolingoStyle';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

// ─── Tab bar icons ────────────────────────────────────────────────────────────

const TAB_CONFIG: Record<
  Exclude<keyof MainTabParamList, 'Log'>,
  { emoji: string; label: string }
> = {
  Home: { emoji: '🏠', label: 'Home' },
  Explore: { emoji: '🗺️', label: 'Explore' },
  Feed: { emoji: '📱', label: 'Feed' },
  Pack: { emoji: '🐾', label: 'Pack' },
};

function TabIcon({
  name,
  focused,
}: {
  name: Exclude<keyof MainTabParamList, 'Log'>;
  focused: boolean;
}) {
  return (
    <Text style={[styles.tabIcon, { opacity: focused ? 1 : 0.45 }]}>
      {TAB_CONFIG[name].emoji}
    </Text>
  );
}

// Stable icon factory — avoids react/no-unstable-nested-components
function makeTabIcon(name: Exclude<keyof MainTabParamList, 'Log'>) {
  return function TabIconRenderer({ focused }: { focused: boolean; color: string; size: number }) {
    return <TabIcon name={name} focused={focused} />;
  };
}

// ─── Log (center) tab button ──────────────────────────────────────────────────

function LogTabButton({ onPress }: BottomTabBarButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityLabel="Log activity"
      accessibilityRole="button"
      style={styles.logButtonWrapper}
    >
      <View style={styles.logButton}>
        <Text style={styles.logButtonPlus}>+</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Placeholder — Log tab never renders a real screen ───────────────────────

function LogPlaceholder() {
  return null;
}

// ─── Tab navigator ────────────────────────────────────────────────────────────

function MainTabsNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#FF6B3D',
        tabBarInactiveTintColor: DUO.mutedLight,
        tabBarLabelStyle: {
          fontFamily: 'Nunito_800ExtraBold',
          fontSize: 10,
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#F0EDE8',
          height: 80,
          paddingBottom: 20,
          paddingTop: 8,
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowOffset: { width: 0, height: -3 },
          shadowRadius: 12,
          elevation: 8,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: TAB_CONFIG.Home.label,
          tabBarIcon: makeTabIcon('Home'),
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarLabel: TAB_CONFIG.Explore.label,
          tabBarIcon: makeTabIcon('Explore'),
        }}
      />
      <Tab.Screen
        name="Log"
        component={LogPlaceholder}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            // Navigate to StartWalk via the root stack → Activity stack
            navigation.getParent()?.navigate('Activity', { screen: 'StartWalk' });
          },
        })}
        options={{
          tabBarLabel: () => null,
          tabBarButton: (props) => <LogTabButton {...props} />,
        }}
      />
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{
          tabBarLabel: TAB_CONFIG.Feed.label,
          tabBarIcon: makeTabIcon('Feed'),
        }}
      />
      <Tab.Screen
        name="Pack"
        component={PetsNavigator}
        options={{
          tabBarLabel: TAB_CONFIG.Pack.label,
          tabBarIcon: makeTabIcon('Pack'),
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root stack ───────────────────────────────────────────────────────────────

export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
      <Stack.Screen name="Activity" component={ActivityNavigator} />
      <Stack.Screen name="Journal" component={JournalNavigator} />
      <Stack.Screen name="Reminders" component={RemindersScreen} />
      <Stack.Screen name="Medical" component={MedicalScreen} />
      <Stack.Screen name="Training" component={TrainingScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

export default AppNavigator;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 22,
    marginBottom: 0,
  },
  logButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Extend hit area above the tab bar
    marginTop: -16,
  },
  logButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF6B3D',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B3D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },
  logButtonPlus: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '300',
    lineHeight: 34,
    marginTop: -2,
  },
});
