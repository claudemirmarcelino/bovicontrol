export function isoDate(value:string):string|null {
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if(!m)return null;
  const iso=m[3]+'-'+m[2]+'-'+m[1],d=new Date(iso+'T00:00:00Z');
  return !isNaN(d.valueOf())&&d.toISOString().slice(0,10)===iso?iso:null;
}
export function displayDate(iso:string):string{return iso.split('-').reverse().join('/');}
