import { useState } from 'react';
import { Header } from '@/components/Header';
import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';
import { View } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/AuthContext';

export default function PerfilScreen(){
  const {user,logout}=useAuth();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const c=Colors[useColorScheme()??'light'];
  async function sair(){
    setBusy(true);setError('');
    try{await logout();}catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  return <View style={{flex:1,backgroundColor:c.background}}>
    <Header title="Perfil"/>
    <View style={{padding:16,gap:12}}>
      <AppText variant="title">{user?.nome}</AppText>
      <AppText variant="body">Usuário: {user?.username}</AppText>
      <AppText variant="body">Email: {user?.email}</AppText>
      {!!error&&<AppText variant="body" style={{color:'#B91C1C'}} accessibilityRole="alert">{error}</AppText>}
      <AppButton label={busy?'Saindo...':'Sair da conta'} variant="danger" onPress={sair} disabled={busy}/>
    </View>
  </View>;
}
