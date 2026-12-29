import { useEffect,useState } from 'react';
import { View,ScrollView,ActivityIndicator } from 'react-native';
import { router,useLocalSearchParams } from 'expo-router';
import { Header } from '@/components/Header';
import { AppText } from '@/components/AppText';
import { AppInput } from '@/components/AppInput';
import { AppButton } from '@/components/AppButton';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/AuthContext';
import type { Lote,LoteInput } from '@/services/api';

export default function CadastroLote(){
  const p=useLocalSearchParams<{id?:string}>();
  const id=Array.isArray(p.id)?p.id[0]:p.id;
  const editing=!!id;
  const {request}=useAuth();
  const c=Colors[useColorScheme()??'light'];
  const [nome,setNome]=useState('');
  const [localizacao,setLocalizacao]=useState('');
  const [capacidade,setCapacidade]=useState('');
  const [loading,setLoading]=useState(editing);
  const [ready,setReady]=useState(!editing);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{
    if(!id)return;
    const controller=new AbortController();
    setLoading(true);setReady(false);setError('');
    request<Lote>('/lotes/'+id,{signal:controller.signal}).then(l=>{
      if(controller.signal.aborted)return;
      setNome(l.nome);setLocalizacao(l.localizacao??'');setCapacidade(l.capacidade===null?'':String(l.capacidade));setReady(true);
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[id,request]);
  async function submit(){
    if(saving||!ready)return;
    if(!nome.trim()){setError('Informe o nome do lote.');return;}
    const cap=capacidade.trim()?Number(capacidade):null;
    if(cap!==null&&(!Number.isSafeInteger(cap)||cap<=0||cap>2147483647)){setError('A capacidade deve ser um número inteiro positivo.');return;}
    const data:LoteInput={nome:nome.trim(),localizacao:localizacao.trim()||null,capacidade:cap};
    setSaving(true);setError('');
    try{await request<Lote>(id?'/lotes/'+id:'/lotes',{method:id?'PUT':'POST',body:JSON.stringify(data)});router.replace('/lotes');}
    catch(e){setError((e as Error).message);}finally{setSaving(false);}
  }
  return <View style={{flex:1,backgroundColor:c.background}}>
    <Header title={editing?'Editar Lote':'Cadastrar Lote'} showBack onBack={()=>router.back()}/>
    <ScrollView contentContainerStyle={{padding:16,gap:12,paddingBottom:50}} keyboardShouldPersistTaps="handled">
      {loading&&<ActivityIndicator size="large" color={c.primary}/>}
      {!!error&&<AppText variant="body" style={{color:'#B91C1C'}} accessibilityRole="alert">{error}</AppText>}
      {ready&&<>
        <AppInput label="Nome do lote *" value={nome} onChangeText={setNome} placeholder="Ex: Lote norte" maxLength={100}/>
        <AppInput label="Localização" value={localizacao} onChangeText={setLocalizacao} placeholder="Ex: Pasto 3" maxLength={200}/>
        <AppInput label="Capacidade (animais)" value={capacidade} onChangeText={setCapacidade} placeholder="Ex: 40" keyboardType="number-pad"/>
        <AppButton label={saving?'Salvando...':editing?'Salvar lote':'Cadastrar lote'} onPress={submit} disabled={saving}/>
      </>}
      {!loading&&!ready&&<AppButton label="Voltar à lista" variant="secondary" onPress={()=>router.replace('/lotes')}/>}
    </ScrollView>
  </View>;
}
