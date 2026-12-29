import { lazy, Suspense, useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { Header } from '@/components/Header';
import { AppText } from '@/components/AppText';
import { AppInput } from '@/components/AppInput';
import { AppButton } from '@/components/AppButton';
import { SelectionField } from '@/components/SelectionField';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router, useLocalSearchParams } from 'expo-router';
import { Image } from 'expo-image';
import { useAuth } from '@/contexts/AuthContext';
import type { Animal, AnimalInput, Lote } from '@/services/api';
import { isoDate, displayDate } from '@/services/dates';
const CameraView = lazy(() => import('@/components/CameraView').then(m => ({ default: m.CameraView })));

async function photoData(uri:string):Promise<string>{
  if(uri.startsWith('data:image/'))return uri;
  const response=await fetch(uri);
  const blob=await response.blob();
  if(blob.size>2_000_000)throw new Error('A foto deve ter até 2 MB.');
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>typeof reader.result==='string'?resolve(reader.result):reject(new Error('Foto inválida.'));
    reader.onerror=()=>reject(new Error('Não foi possível ler a foto.'));
    reader.readAsDataURL(blob);
  });
}
export default function CadastroAnimal(){
  const params=useLocalSearchParams<{id?:string}>();
  const id=Array.isArray(params.id)?params.id[0]:params.id;
  const editing=!!id;
  const {request}=useAuth();
  const c=Colors[useColorScheme()??'light'];
  const [showCamera,setShowCamera]=useState(false);
  const [loading,setLoading]=useState(true);
  const [ready,setReady]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const [brinco,setBrinco]=useState('');
  const [dataNascimento,setDataNascimento]=useState('');
  const [especie,setEspecie]=useState('');
  const [raca,setRaca]=useState('');
  const [peso,setPeso]=useState('');
  const [loteId,setLoteId]=useState('');
  const [lotes,setLotes]=useState<Lote[]>([]);
  const [photoUri,setPhotoUri]=useState<string|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true);setReady(false);setError('');
    Promise.all([
      request<Lote[]>('/lotes',{signal:controller.signal}),
      id?request<Animal>('/animais/'+id,{signal:controller.signal}):Promise.resolve(null),
    ]).then(([ls,a])=>{
      if(controller.signal.aborted)return;
      setLotes(ls);
      if(a){
        setBrinco(a.brinco);setDataNascimento(displayDate(a.dataNascimento));
        setEspecie(a.especie);setRaca(a.raca);setPeso(a.peso===null?'':String(a.peso));
        setLoteId(a.loteId===null?'':String(a.loteId));setPhotoUri(a.fotoBase64);
      }
      setReady(true);
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[id,request]);
  async function submit(){
    if(saving||!ready)return;
    if(!brinco.trim()||!especie.trim()||!raca.trim()){setError('Preencha todos os campos obrigatórios.');return;}
    const date=isoDate(dataNascimento);
    if(!date){setError('Data inválida. Use DD/MM/AAAA.');return;}
    const weight=peso.trim()?Number(peso.replace(',','.')):null;
    if(weight!==null&&(!Number.isFinite(weight)||weight<=0)){setError('Informe um peso positivo.');return;}
    const lot=loteId.trim()?Number(loteId):null;
    if(lot!==null&&(!Number.isSafeInteger(lot)||lot<=0)){setError('Informe um ID de lote inteiro positivo.');return;}
    setSaving(true);setError('');
    try{
      const photo=photoUri?await photoData(photoUri):null;
      const data:AnimalInput={brinco:brinco.trim(),dataNascimento:date,especie:especie.trim(),raca:raca.trim(),peso:weight,loteId:lot,fotoBase64:photo};
      await request<Animal>(editing?'/animais/'+id:'/animais',{method:editing?'PUT':'POST',body:JSON.stringify(data)});
      router.replace('/animais');
    }catch(e){setError((e as Error).message);}finally{setSaving(false);}
  }
  if(showCamera)return <Suspense fallback={<ActivityIndicator size="large" color={c.primary}/>}><CameraView onPhotoTaken={uri=>{setPhotoUri(uri);setShowCamera(false);}} onCancel={()=>setShowCamera(false)}/></Suspense>;
  return <View style={{flex:1,backgroundColor:c.background}}>
    <Header title={editing?'Editar Animal':'Cadastrar Animal'} showBack onBack={()=>router.back()}/>
    <ScrollView contentContainerStyle={{padding:16,gap:12,paddingBottom:50}} keyboardShouldPersistTaps="handled">
      {loading&&<ActivityIndicator size="large" color={c.primary}/>}
      {!!error&&<AppText variant="body" style={{color:'#B91C1C'}} accessibilityRole="alert">{error}</AppText>}
      {ready&&<>
        <AppText variant="label">Foto do animal (opcional, até 2 MB)</AppText>
        {photoUri&&<Image source={{uri:photoUri}} style={{width:'100%',height:180,borderRadius:10}} contentFit="cover"/>}
        <AppButton label={photoUri?'Trocar foto':'Tirar foto'} variant="secondary" onPress={()=>setShowCamera(true)} disabled={saving}/>
        {photoUri&&<AppButton label="Remover foto" variant="secondary" onPress={()=>setPhotoUri(null)} disabled={saving}/>}
        <AppInput label="Brinco *" value={brinco} onChangeText={setBrinco} placeholder="Ex: 12345" autoCapitalize="none"/>
        <AppInput label="Data de Nascimento *" value={dataNascimento} onChangeText={setDataNascimento} placeholder="DD/MM/AAAA" autoCapitalize="none"/>
        <AppInput label="Espécie *" value={especie} onChangeText={setEspecie} placeholder="Ex: Bovino"/>
        <AppInput label="Raça *" value={raca} onChangeText={setRaca} placeholder="Ex: Nelore"/>
        <AppInput label="Peso (kg)" value={peso} onChangeText={setPeso} placeholder="Ex: 350,5" keyboardType="decimal-pad"/>
        <SelectionField label="Lote (opcional)" choices={lotes.map(l=>({value:String(l.id),label:l.nome}))} value={loteId} onChange={setLoteId} noneLabel="Sem lote" disabled={saving}/>
        <AppButton label={saving?'Salvando...':editing?'Salvar alterações':'Cadastrar Animal'} onPress={submit} disabled={saving}/>
      </>}
      {!loading&&!ready&&<AppButton label="Voltar à lista" variant="secondary" onPress={()=>router.replace('/animais')}/>}
    </ScrollView>
  </View>;
}
