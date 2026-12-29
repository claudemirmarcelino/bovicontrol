import { useEffect,useState } from 'react';
import { View,ScrollView,ActivityIndicator } from 'react-native';
import { router,useLocalSearchParams } from 'expo-router';
import { Header } from '@/components/Header';
import { AppText } from '@/components/AppText';
import { AppInput } from '@/components/AppInput';
import { AppButton } from '@/components/AppButton';
import { SelectionField } from '@/components/SelectionField';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/AuthContext';
import type { Animal,Lote,Evento,EventoInput } from '@/services/api';
import { displayDate,isoDate } from '@/services/dates';

export default function CadastroEvento(){
  const p=useLocalSearchParams<{id?:string}>();
  const id=Array.isArray(p.id)?p.id[0]:p.id;
  const editing=!!id;
  const {request}=useAuth();
  const c=Colors[useColorScheme()??'light'];
  const [tipo,setTipo]=useState('');
  const [data,setData]=useState('');
  const [descricao,setDescricao]=useState('');
  const [animalId,setAnimalId]=useState('');
  const [loteId,setLoteId]=useState('');
  const [animals,setAnimals]=useState<Animal[]>([]);
  const [lotes,setLotes]=useState<Lote[]>([]);
  const [loading,setLoading]=useState(true);
  const [ready,setReady]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{
    const controller=new AbortController();setLoading(true);setReady(false);setError('');
    Promise.all([
      request<Animal[]>('/animais',{signal:controller.signal}),
      request<Lote[]>('/lotes',{signal:controller.signal}),
      id?request<Evento>('/eventos/'+id,{signal:controller.signal}):Promise.resolve(null),
    ]).then(([as,ls,e])=>{
      if(controller.signal.aborted)return;
      setAnimals(as);setLotes(ls);
      if(e){setTipo(e.tipo);setData(displayDate(e.data));setDescricao(e.descricao??'');setAnimalId(e.animalId===null?'':String(e.animalId));setLoteId(e.loteId===null?'':String(e.loteId));}
      setReady(true);
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[id,request]);
  async function submit(){
    if(saving||!ready)return;
    if(!tipo.trim()){setError('Informe o tipo do evento.');return;}
    const date=isoDate(data);
    if(!date){setError('Data inválida. Use DD/MM/AAAA.');return;}
    if(!animalId&&!loteId){setError('Vincule um animal ou um lote.');return;}
    const payload:EventoInput={tipo:tipo.trim(),data:date,descricao:descricao.trim()||null,animalId:animalId?Number(animalId):null,loteId:loteId?Number(loteId):null};
    setSaving(true);setError('');
    try{await request<Evento>(editing?'/eventos/'+id:'/eventos',{method:editing?'PUT':'POST',body:JSON.stringify(payload)});router.replace('/eventos');}
    catch(e){setError((e as Error).message);}finally{setSaving(false);}
  }
  return <View style={{flex:1,backgroundColor:c.background}}>
    <Header title={editing?'Editar Evento':'Cadastrar Evento'} showBack onBack={()=>router.back()}/>
    <ScrollView contentContainerStyle={{padding:16,gap:12,paddingBottom:50}} keyboardShouldPersistTaps="handled">
      {loading&&<ActivityIndicator size="large" color={c.primary}/>}
      {!!error&&<AppText variant="body" style={{color:'#B91C1C'}} accessibilityRole="alert">{error}</AppText>}
      {ready&&<>
        <AppInput label="Tipo do evento *" value={tipo} onChangeText={setTipo} placeholder="Ex: Pesagem" maxLength={80}/>
        <AppInput label="Data do evento *" value={data} onChangeText={setData} placeholder="DD/MM/AAAA"/>
        <AppInput label="Descrição" value={descricao} onChangeText={setDescricao} placeholder="Detalhes do evento" maxLength={1000}/>
        <SelectionField label="Animal vinculado" choices={animals.map(a=>({value:String(a.id),label:'Animal: '+a.brinco}))} value={animalId} onChange={setAnimalId} noneLabel="Sem animal" disabled={saving}/>
        <SelectionField label="Lote vinculado" choices={lotes.map(l=>({value:String(l.id),label:'Lote: '+l.nome}))} value={loteId} onChange={setLoteId} noneLabel="Sem lote" disabled={saving}/>
        <AppText variant="body">Selecione pelo menos um animal ou lote. A data pode ser passada ou futura.</AppText>
        <AppButton label={saving?'Salvando...':editing?'Salvar evento':'Cadastrar evento'} onPress={submit} disabled={saving}/>
      </>}
      {!loading&&!ready&&<AppButton label="Voltar à lista" variant="secondary" onPress={()=>router.replace('/eventos')}/>}
    </ScrollView>
  </View>;
}
