import { router } from 'expo-router';
import { AppText } from '@/components/AppText';
import { ManagedList } from '@/components/ManagedList';
import type { Evento } from '@/services/api';
import { displayDate } from '@/services/dates';

export default function EventosScreen(){
  return <ManagedList<Evento> title="Eventos" path="/eventos" newLabel="Novo evento" empty="Nenhum evento cadastrado ainda."
    getTitle={e=>e.tipo}
    summary={e=><>
      <AppText variant="body">Data: {displayDate(e.data)}</AppText>
      {e.descricao&&<AppText variant="body">{e.descricao}</AppText>}
      {e.animalBrinco&&<AppText variant="body">Animal: {e.animalBrinco}</AppText>}
      {e.loteNome&&<AppText variant="body">Lote: {e.loteNome}</AppText>}
    </>}
    onCreate={()=>router.push('/eventos/cadastro')}
    onEdit={id=>router.push({pathname:'/eventos/cadastro',params:{id:String(id)}})}
  />;
}
