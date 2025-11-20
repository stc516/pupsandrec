import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PetsScreen from '@/features/pets/screens/PetsScreen';
import PetDetailScreen from '@/features/pets/screens/PetDetailScreen';
import type { PetsStackParamList } from './types';

const Stack = createNativeStackNavigator<PetsStackParamList>();

export function PetsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PetsList" component={PetsScreen} />
      <Stack.Screen name="PetDetail" component={PetDetailScreen} />
    </Stack.Navigator>
  );
}

export default PetsNavigator;


