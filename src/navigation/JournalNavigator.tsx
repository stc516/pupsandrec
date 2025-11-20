import { createNativeStackNavigator } from '@react-navigation/native-stack';
import JournalScreen from '@/features/journal/screens/JournalScreen';
import JournalEntryScreen from '@/features/journal/screens/JournalEntryScreen';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="JournalList" component={JournalScreen} />
      <Stack.Screen
        name="JournalEntry"
        component={JournalEntryScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}

export default JournalNavigator;


