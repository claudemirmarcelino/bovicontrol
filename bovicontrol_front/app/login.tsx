import Screen from '@/components/Screen';
import { AppText } from '@/components/AppText';
import { AppInput } from '@/components/AppInput';
import { AppButton } from '@/components/AppButton';
import { useState } from 'react';
import { Link } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export default function Login(){
  const {login}=useAuth();
  const [username,setUsername]=useState('');
  const [senha,setSenha]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function submit(){
    if(busy)return;
    if(!username.trim()||!senha){setError('Informe seu usuário e senha.');return;}
    setBusy(true);setError('');
    try{await login(username.trim(),senha);}catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  return <Screen>
    <AppText variant="title">BoviControl</AppText>
    <AppText variant="label" style={{marginTop:4,marginBottom:16}}>Acesse sua conta</AppText>
    <AppInput label="Email ou usuário" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="seu@email" />
    <AppInput label="Senha" value={senha} onChangeText={setSenha} placeholder="Sua senha" secureTextEntry onSubmitEditing={submit} autoCapitalize="none" autoCorrect={false}/>
    {!!error&&<AppText variant="body" style={{color:'#B91C1C',marginBottom:10}} accessibilityRole="alert">{error}</AppText>}
    <AppButton label={busy?'Entrando...':'Entrar'} onPress={submit} disabled={busy} />
    <Link href="/cadastro" style={{marginTop:16}}>Criar conta</Link>
  </Screen>;
}
