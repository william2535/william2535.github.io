// The FINDR Virtual Sites launcher was retired. These compatibility exports
// keep existing emulator bookmarks and older offline shells working.
export const virtualSites=Object.freeze([]);
export function virtualSiteFor(){return null;}
export function virtualSiteHref(site){
  return (site?.shell==='lab'?'./test-builds/index.html':'./')+(site?.hash??'#emulator');
}
export function renderVirtualSites(root){
  root.innerHTML='<p>Virtual Sites has been removed from FINDR.</p><p><a class="back" href="#emulator">Open Emulators</a></p>';
}
export function mountVirtualContext(){
  document.querySelector('[data-virtual-context]')?.remove();
  document.body.classList.remove('is-virtual-site');
  return null;
}
export function bindVirtualExit(){}
export function clearStaleVirtualContext(shell){
  const url=new URL(location.href);
  if(url.searchParams.has('virtual-site'))url.searchParams.delete('virtual-site');
  if(shell==='main'&&/^#virtual-sites(?:\/|$)/.test(url.hash))url.hash='#emulator';
  if(url.href!==location.href)history.replaceState(history.state,'',url);
}
