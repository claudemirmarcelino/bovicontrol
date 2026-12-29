import { router } from 'expo-router';
import { AppText } from '@/components/AppText';
import { ManagedList } from '@/components/ManagedList';
import type { Lote } from '@/services/api';

export default function LotesScreen(){
  return <ManagedList<Lote> title="Lotes" path="/lotes" newLabel="Novo lote" empty="Nenhum lote cadastrado ainda."
    getTitle={l=>l.nome}
    summary={l=><>
      <AppText variant="body">Animais: {l.quantidadeAnimais}{l.capacidade!==null?' / '+l.capacidade:''}</AppText>
      <AppText variant="body">Localização: {l.localizacao||'Não informada'}</AppText>
    </>}
    onCreate={()=>router.push('/lotes/cadastro')}
    onEdit={id=>router.push({pathname:'/lotes/cadastro',params:{id:String(id)}})}
  />;
}
