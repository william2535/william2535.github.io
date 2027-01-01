// A non-touch panel only shows its own LCD output. All navigation, editing
// and confirmations come from the controls on the simulated cabinet.
export function renderDisplay(t,s,v,esc){
 const title='<strong>'+esc(v.title)+'</strong>';
 const lines=v.lines.map((text,i)=>{
  const current=i===v.selectedRow?' aria-current="true"':'';
  if(t.id==='advanced-go'&&v.choices&&i===Math.floor(v.choices.cursor/v.choices.columns)){
   const start=i*v.choices.columns;
   const row=v.choices.labels.slice(start,start+v.choices.columns);
   return '<p>'+row.map((label,j)=>start+j===v.choices.cursor?
    '<span aria-current="true">['+esc(label)+']</span>':esc(label)).join(' ')+'</p>';
  }
  return '<p'+current+'>'+esc(text)+'</p>';
 });
 return title+lines.join('');
}
