import { View, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Header } from '@/components/Header';
import { InfoCard } from '@/components/InfoCard';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/AuthContext';
import type { Animal } from '@/services/api';

export default function AnimaisScreen(){
  const c=Colors[useColorScheme()??'light'];
  const {request}=useAuth();
  const [animais,setAnimais]=useState<Animal[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [confirm,setConfirm]=useState<number|null>(null);
  const [deleting,setDeleting]=useState<number|null>(null);
  const load=useCallback(async(signal?:AbortSignal)=>{
    setLoading(true);setError('');
    try{const rows=await request<Animal[]>('/animais',{signal});if(!signal?.aborted)setAnimais(rows);}
    catch(e){if(!signal?.aborted)setError((e as Error).message);}
    finally{if(!signal?.aborted)setLoading(false);}
  },[request]);
  useFocusEffect(useCallback(()=>{const controller=new AbortController();void load(controller.signal);return ()=>controller.abort();},[load]));
  async function remove(id:number){
    setDeleting(id);setError('');
    try{await request<void>('/animais/'+id,{method:'DELETE'});setAnimais(rows=>rows.filter(a=>a.id!==id));setConfirm(null);}
    catch(e){setError((e as Error).message);}finally{setDeleting(null);}
  }
  return <View style={{flex:1,backgroundColor:c.background}}>
    <Header title="Animais" showBack onBack={()=>router.back()}/>
    <ScrollView contentContainerStyle={{padding:16,gap:14,paddingBottom:40}}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={()=>void load()}/>}>
      <AppButton label="Novo animal" onPress={()=>router.push('/animais/cadastro')}/>
      {!!error&&<><AppText variant="body" style={{color:'#B91C1C'}} accessibilityRole="alert">{error}</AppText><AppButton label="Tentar novamente" variant="secondary" onPress={()=>void load()}/></>}
      {loading&&<ActivityIndicator size="large" color={c.primary}/>}
      {!loading&&!error&&animais.length===0&&<AppText variant="body">Nenhum animal cadastrado ainda.</AppText>}
      {animais.map(animal=><InfoCard key={animal.id} title={'Brinco: '+animal.brinco}>
        <AppText variant="body">Espécie: {animal.especie}</AppText>
        <AppText variant="body">Raça: {animal.raca}</AppText>
        <AppText variant="body">Nascimento: {animal.dataNascimento.split('-').reverse().join('/')}</AppText>
        <AppText variant="body">Lote: {animal.loteNome||"Sem lote"}</AppText>
        {animal.peso!==null&&<AppText variant="body">Peso: {animal.peso} kg</AppText>}
        <View style={{gap:8,marginTop:12}}>
          <AppButton label="Editar" variant="secondary" onPress={()=>router.push({pathname:'/animais/cadastro',params:{id:String(animal.id)}})}/>
          {confirm===animal.id?
            <><AppText variant="body">Excluir este animal permanentemente?</AppText>
            <AppButton label={deleting===animal.id?'Excluindo...':'Confirmar exclusão'} variant="danger" disabled={deleting!==null} onPress={()=>void remove(animal.id)}/>
            <AppButton label="Cancelar" variant="secondary" disabled={deleting!==null} onPress={()=>setConfirm(null)}/></>:
            <AppButton label="Excluir" variant="danger" disabled={deleting!==null} onPress={()=>setConfirm(animal.id)}/>}
        </View>
      </InfoCard>)}
    </ScrollView>
  </View>;
}
