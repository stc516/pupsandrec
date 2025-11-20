import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ActivityOverviewScreen from '@/features/activity/screens/ActivityOverviewScreen';
import StartWalkScreen from '@/features/activity/screens/StartWalkScreen';
import ActivityHistoryScreen from '@/features/activity/screens/ActivityHistoryScreen';
import type { ActivityStackParamList } from './types';

const Stack = createNativeStackNavigator<ActivityStackParamList>();

export function ActivityNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ActivityOverview" component={ActivityOverviewScreen} />
      <Stack.Screen
        name="StartWalk"
        component={StartWalkScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen name="ActivityHistory" component={ActivityHistoryScreen} />
    </Stack.Navigator>
  );
}

export default ActivityNavigator;


