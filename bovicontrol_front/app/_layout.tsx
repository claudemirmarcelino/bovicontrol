import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';

function Routes(){
  const {user,loading}=useAuth();
  if(loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center'}}><ActivityIndicator size="large" /></View>;
  return <Stack screenOptions={{headerShown:false}}>
    <Stack.Screen name="index" />
    <Stack.Protected guard={!user}>
      <Stack.Screen name="login" />
      <Stack.Screen name="cadastro" />
    </Stack.Protected>
    <Stack.Protected guard={!!user}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="animais/index" />
      <Stack.Screen name="animais/cadastro" />
      <Stack.Screen name="lotes/cadastro" />
      <Stack.Screen name="eventos/cadastro" />
      <Stack.Screen name="modal" options={{presentation:'modal',title:'Modal'}} />
    </Stack.Protected>
  </Stack>;
}
export default function RootLayout(){
  const colorScheme=useColorScheme();
  return <ThemeProvider value={colorScheme==='dark'?DarkTheme:DefaultTheme}>
    <AuthProvider><Routes /></AuthProvider>
    <StatusBar style="auto" />
  </ThemeProvider>;
}
