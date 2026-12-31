// Safari may reject a late fetch even when the complete offline shell is
// present. Verify the exact bundled map before reading a cache fallback.
// Never accept a stale or foreign menu map, even from a different cache.
const hashes=Object.freeze({"galaxy-dimension":"7130c14eb9d08f5c78146a2fab546109d6bea977794d2944b1860988c2adfb5c","texecom-premier-elite":"a47f40ef7f4b30dfb14bbbbbb6ea01fc9178d4df3814e5a00684dbb8f22bff94","scantronic-ion":"fb23ee567b83f40da230541627ad02e6314b43132d9b03d7b70de2fa96d09476","orisec-cp":"cec3c77daa537cefcbcd1b44798a47fcb98569dc8b3933a23dc62e3e65c26919","menvier-mseries":"1570087d72ed53e165abfa8136886f7deaf89a8a6a4b01a9aa8a3ec3bac1adb2","pyronix-enforcer":"983726a0462371ebcab8c0fbd324e7f308ed76b70d2d9b788e56326da295d3c2","ade-accenta-optima":"066872cdd8fe55719702e7e4402b979dd360346398c774f8ecfd91656b2f1952","risco-lightsys2":"8b50d50226c495b4818cafae57a1978ba0f0e4baa2df4b9571c8f4330ee96573","hkc-quantum70":"7a6d6fdc6d0a7d845066b5d2ab2eba1d7ec60e40986152228c7775aee5e1f7b2"});
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
export async function loadVerifiedKeypadMap(id,{request=globalThis.fetch,storage=globalThis.caches}={}){
 if(!Object.hasOwn(hashes,id))throw Error('This keypad is outside the bundled practice catalogue.');
 const url=new URL('./data/menu-maps/'+id+'.json',import.meta.url),decode=async r=>{
  if(!r?.ok)return null;const b=await r.arrayBuffer();if(await digest(b)!==hashes[id])return null;
  const data=JSON.parse(new TextDecoder().decode(b));if(data.profileId!==id)return null;return data;
 };
 try{const map=await decode(await request(url));if(map)return map;}catch{}
 if(storage&&globalThis.crypto?.subtle){
  const prefixes=['findr-shell-','findr-shortcut-emulator-'+id+'-'];
  let names=[];try{names=await storage.keys();}catch{}
  for(const name of names.filter(n=>prefixes.some(p=>n.startsWith(p)))){
   try{const cache=await storage.open(name),map=await decode(await cache.match(url.href));if(map)return map;}catch{}
  }
 }
 throw Error('The verified keypad map could not load. Reconnect to refresh FINDR and try again.');
}
