import { useState } from 'react';
import { Link } from 'expo-router';
import { ScrollView } from 'react-native';
import Screen from '@/components/Screen';
import { AppText } from '@/components/AppText';
import { AppInput } from '@/components/AppInput';
import { AppButton } from '@/components/AppButton';
import { useAuth } from '@/contexts/AuthContext';

export default function Cadastro(){
  const {register}=useAuth();
  const [nome,setNome]=useState('');
  const [username,setUsername]=useState('');
  const [email,setEmail]=useState('');
  const [senha,setSenha]=useState('');
  const [confirm,setConfirm]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  async function submit(){
    if(busy)return;
    if(!nome.trim()||!username.trim()||!email.trim()){setError('Preencha todos os campos.');return;}
    if(!/^[a-zA-Z0-9._-]{3,40}$/.test(username.trim())){setError('Usuário: 3 a 40 letras, números, ponto, hífen ou sublinhado.');return;}
    if(senha.length<8){setError('Use pelo menos 8 caracteres na senha.');return;}
    if(senha!==confirm){setError('As senhas não coincidem.');return;}
    setBusy(true);setError('');
    try{await register(nome.trim(),username.trim(),email.trim(),senha);}catch(e){setError((e as Error).message);}finally{setBusy(false);}
  }
  return <Screen><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom:20}}>
    <AppText variant="title">Criar conta</AppText>
    <AppInput label="Nome completo" value={nome} onChangeText={setNome} placeholder="Nome do produtor"/>
    <AppInput label="Usuário" value={username} onChangeText={setUsername} placeholder="usuario" autoCapitalize="none" autoCorrect={false}/>
    <AppInput label="Email" value={email} onChangeText={setEmail} placeholder="email@exemplo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false}/>
    <AppInput label="Senha" value={senha} onChangeText={setSenha} placeholder="Mínimo 8 caracteres" secureTextEntry autoCapitalize="none" autoCorrect={false}/>
    <AppInput label="Confirmar senha" value={confirm} onChangeText={setConfirm} secureTextEntry placeholder="Repita a senha" autoCapitalize="none" autoCorrect={false}/>
    {!!error&&<AppText variant="body" style={{color:'#B91C1C',marginBottom:10}} accessibilityRole="alert">{error}</AppText>}
    <AppButton label={busy?'Criando...':'Criar conta'} onPress={submit} disabled={busy}/>
    <Link href="/login" style={{marginTop:16}}>Já tenho conta</Link>
  </ScrollView></Screen>;
}
