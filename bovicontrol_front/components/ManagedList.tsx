import { View, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useState, useCallback, ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';
import { Header } from '@/components/Header';
import { InfoCard } from '@/components/InfoCard';
import { AppButton } from '@/components/AppButton';
import { AppText } from '@/components/AppText';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/contexts/AuthContext';

type Props<T extends {id:number}> = {title:string;path:string;newLabel:string;empty:string;getTitle:(row:T)=>string;summary:(row:T)=>ReactNode;onCreate:()=>void;onEdit:(id:number)=>void};
export function ManagedList<T extends {id:number}>({title,path,newLabel,empty,getTitle,summary,onCreate,onEdit}:Props<T>){
  const {request}=useAuth();
  const c=Colors[useColorScheme()??'light'];
  const [rows,setRows]=useState<T[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [confirm,setConfirm]=useState<number|null>(null);
  const [deleting,setDeleting]=useState<number|null>(null);
  const load=useCallback(async(signal?:AbortSignal)=>{
    setLoading(true);setError('');
    try{const result=await request<T[]>(path,{signal});if(!signal?.aborted)setRows(result);}
    catch(e){if(!signal?.aborted)setError((e as Error).message);}
    finally{if(!signal?.aborted)setLoading(false);}
  },[path,request]);
  useFocusEffect(useCallback(()=>{const c=new AbortController();void load(c.signal);return ()=>c.abort();},[load]));
  async function remove(id:number){
    setDeleting(id);setError('');
    try{await request<void>(path+'/'+id,{method:'DELETE'});setRows(rows=>rows.filter(r=>r.id!==id));setConfirm(null);}
    catch(e){setError((e as Error).message);}finally{setDeleting(null);}
  }
  return <View style={{flex:1,backgroundColor:c.background}}>
    <Header title={title}/>
    <ScrollView contentContainerStyle={{padding:16,gap:14,paddingBottom:40}} refreshControl={<RefreshControl refreshing={loading} onRefresh={()=>void load()}/>}>
      <AppButton label={newLabel} onPress={onCreate}/>
      {!!error&&<><AppText variant="body" style={{color:'#B91C1C'}} accessibilityRole="alert">{error}</AppText><AppButton label="Atualizar lista" variant="secondary" onPress={()=>void load()}/></>}
      {loading&&<ActivityIndicator size="large" color={c.primary}/>}
      {!loading&&!error&&rows.length===0&&<AppText variant="body">{empty}</AppText>}
      {rows.map(row=><InfoCard key={row.id} title={getTitle(row)}>
        {summary(row)}
        <View style={{gap:8,marginTop:12}}>
          <AppButton label="Editar" variant="secondary" onPress={()=>onEdit(row.id)}/>
          {confirm===row.id?<><AppText variant="body">Excluir este registro permanentemente?</AppText>
            <AppButton label={deleting===row.id?'Excluindo...':'Confirmar exclusão'} variant="danger" disabled={deleting!==null} onPress={()=>void remove(row.id)}/>
            <AppButton label="Cancelar" variant="secondary" disabled={deleting!==null} onPress={()=>setConfirm(null)}/></>:
            <AppButton label="Excluir" variant="danger" disabled={deleting!==null} onPress={()=>setConfirm(row.id)}/>}
        </View>
      </InfoCard>)}
    </ScrollView>
  </View>;
}
