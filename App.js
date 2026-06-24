// App.js  (remplace ton App.js existant)
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

import { getSession } from './src/services/api';
import { COLORS } from './src/theme';

import LoginScreen      from './src/screens/LoginScreen';
import RegisterScreen   from './src/screens/RegisterScreen';
import HomeScreen       from './src/screens/HomeScreen';
import MesDonneesScreen from './src/screens/MesDonneesScreen';
import MesDemandesScreen from './src/screens/MesDemandesScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null); // null = chargement

  useEffect(() => {
    (async () => {
      const session = await getSession();
      setInitialRoute(session ? 'Home' : 'Login');
    })();
  }, []);

  if (!initialRoute) {
    // Splash / chargement
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.primary }}>
        <ActivityIndicator size="large" color={COLORS.accentLight} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login"        component={LoginScreen} />
        <Stack.Screen name="Register"     component={RegisterScreen} />
        <Stack.Screen name="Home"         component={HomeScreen} />
        <Stack.Screen name="MesDonnees"   component={MesDonneesScreen} />
        <Stack.Screen name="MesDemandes"  component={MesDemandesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}