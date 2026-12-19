const rows=[
 ['factory','Factory paint',null,'#e0bd68','#445671','Original factory shade.'],
 ['midnight-satin','Midnight Satin','two-tone','#202c45','#d4e0f9','Satin blue with a pearl shoulder.'],
 ['rally-creamsicle','Rally Creamsicle','racing','#ff773c','#fff0bb','Twin cream stripes on vivid burnt orange.'],
 ['glacier-track','Glacier Track','racing','#204b88','#52f4f2','Ice-blue stripes over deep motorsport blue.'],
 ['pearl-orchid','Pearl Orchid','gradient','#503781','#f7a7df','Violet that rolls into a pink pearl.'],
 ['gold-carbon','Black Gold','carbon','#182027','#eab965','Graphite weave and warm gold.'],
 ['neon-shards','Neon Shards','geometric','#405da8','#8bffd0','Faceted mint geometry over royal blue.'],
 ['graphite-camo','Graphite Camo','camo','#383d47','#a1b9a6','A muted camouflage finish.'],
 ['orchid-leopard','Orchid Leopard','leopard','#d577c0','#3d214e','Pink bodywork with deep plum rosettes.'],
 ['jade-prism','Jade Prism','prism','#227d72','#a5f3f1','Teal undercut with cold crystalline marks.'],
 ['signal-red','Signal Red','solid','#b92639','#e77b88','A clean metallic scarlet.'],
 ['champagne','Champagne Silk','solid','#b9a67f','#f7e0a7','A warm champagne metallic.'],
 ['afterglow','Afterglow','gradient','#a93a47','#ffb974','Deep red rising into a copper sunset.'],
 ['pit-lane','Pit Lane','checker','#24344a','#d3e6ff','A racing chequer pattern in blue and silver.'],
 ['starlight','Starlight','dots','#233364','#a5c4fb','Clusters of sky blue on a midnight base.'],
 ['heat-wave','Heat Wave','flames','#691536','#ff913c','Hot orange graphic flames over berry red.'],
 ['pcb-green','PCB Green','circuit','#12413c','#98e57e','Lime circuit traces on deep green.'],
 ['silver-forged','Silver Forged','metal','#627990','#ebeff9','A milled silver finish with bright reflected edges.'],
 ['copper-scales','Copper Scales','snake','#4f2f5e','#d19774','An overlapping scale pattern in copper and violet.']
];
export const VEHICLE_WRAPS=Object.freeze(Object.fromEntries(rows.map(([id,name,pattern,ink,accent,description])=>[id,Object.freeze({id,name,pattern,ink,accent,description})])));
export const wrapStyle=(id)=>Object.hasOwn(VEHICLE_WRAPS,id)?VEHICLE_WRAPS[id]:VEHICLE_WRAPS.factory;
export function wrapSwatch(id){
 const {pattern:p,ink,accent}=wrapStyle(id);
 if(p==='racing')return 'linear-gradient(90deg,'+ink+' 41%,'+accent+' 41% 47%,'+ink+' 47% 53%,'+accent+' 53% 59%,'+ink+' 59%)';
 if(p==='carbon')return 'repeating-linear-gradient(45deg,'+ink+' 0 3px,'+accent+' 3px 4px,'+ink+' 4px 7px)';
 if(p==='leopard')return 'radial-gradient(ellipse at 25% 25%,transparent 0 12%,'+accent+' 14% 21%,transparent 24%),radial-gradient(ellipse at 70% 68%,transparent 0 14%,'+accent+' 17% 23%,transparent 26%),'+ink;
 return 'linear-gradient('+(p==='two-tone'?'165deg,'+accent+' 0 35%,'+ink+' 36%':'135deg,'+ink+','+accent)+')';
}
