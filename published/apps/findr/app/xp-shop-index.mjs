const EXCLUDED=new Set(['garage','range','cargo','casepaint','caseblade']);
export const isShopItem=item=>!!item&&!EXCLUDED.has(item.slot);
const collator=new Intl.Collator('en-GB',{numeric:true,sensitivity:'base'});
const norm=value=>String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[−–—]/g,'-');
const cmp=(a,b)=>collator.compare(a.item.name,b.item.name)||collator.compare(a.item.id,b.item.id);
export function makeShopIndex(records,shelves){
 const all=records.filter(isShopItem).map(item=>({item,key:norm([item.name,item.id,item.description,item.pattern,item.edition,item.series,shelves[item.slot]].filter(Boolean).join(' ')),new:item.id.startsWith('foundry-')}));
 const cached=new Map(),shelvesIndex=new Map(),byId=new Map(all.map(row=>[row.item.id,row]));
 for(const row of all){const bucket=shelvesIndex.get(row.item.slot)??[];bucket.push(row);shelvesIndex.set(row.item.slot,bucket);}
 const foundry=all.filter(row=>row.new);
 const series=[...new Set(foundry.map(row=>row.item.series).filter(Boolean))].sort(collator.compare);
 const compare={
  'price-up':(a,b)=>a.item.cost-b.item.cost||cmp(a,b),
  'price-down':(a,b)=>b.item.cost-a.item.cost||cmp(a,b),
  name:cmp
 };
 function sorted(items,key,sort){if(sort==='featured'||!compare[sort])return items;const k=key+'|'+sort;if(!cached.has(k))cached.set(k,items.slice().sort(compare[sort]));return cached.get(k);}
 return Object.freeze({total:all.length,foundryTotal:foundry.length,series:Object.freeze(series),
  search({shelf='featured',sort='featured',query='',series:family='',access='all',owned=[],equipped={},budget=Infinity,featured=[]}={}){
   const terms=norm(query).trim().split(/\s+/).filter(Boolean).slice(0,14),ownedSet=new Set(owned);
   let rows;
   if(shelf==='owned'){rows=owned.map(id=>byId.get(id)).filter(Boolean);if(compare[sort])rows.sort(compare[sort]);}
   else if(shelf==='applied'){rows=Object.values(equipped).map(id=>byId.get(id)).filter(Boolean);if(compare[sort])rows.sort(compare[sort]);}
   else if(shelf==='break')rows=[];
   else if(shelf==='featured'&&!terms.length&&access==='all'){rows=featured.map(id=>byId.get(id)).filter(Boolean);if(compare[sort])rows.sort(compare[sort]);}
   else if(shelf==='foundry')rows=sorted(foundry,'foundry',sort);
   else if(shelf==='all'||shelf==='featured')rows=sorted(all,'all',sort);
   else rows=sorted(shelvesIndex.get(shelf)??[],shelf,sort);
   if(!terms.length&&!family&&access==='all')return rows.map(row=>row.item);
   return rows.filter(({item,key})=>terms.every(t=>key.includes(t))&&(!family||item.series===family)&&(access!=='unowned'||!ownedSet.has(item.id))&&(access!=='affordable'||!ownedSet.has(item.id)&&item.cost<=budget)).map(row=>row.item);
  }
 });
}
