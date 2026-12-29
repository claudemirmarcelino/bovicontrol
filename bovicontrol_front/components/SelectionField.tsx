import { View } from 'react-native';
import { AppText } from '@/components/AppText';
import { AppButton } from '@/components/AppButton';

export type Choice = {value:string;label:string};
export function SelectionField({label,choices,value,onChange,noneLabel,disabled=false}:{label:string;choices:Choice[];value:string;onChange:(value:string)=>void;noneLabel:string;disabled?:boolean}){
  return <View style={{gap:8}}>
    <AppText variant="label">{label}</AppText>
    <AppButton label={noneLabel} variant={value===''?'primary':'secondary'} onPress={()=>onChange('')} disabled={disabled}/>
    {choices.map(c=><AppButton key={c.value} label={c.label} variant={value===c.value?'primary':'secondary'} onPress={()=>onChange(c.value)} disabled={disabled}/>)}
    {choices.length===0&&<AppText variant="body">Nenhum registro disponível.</AppText>}
  </View>;
}
