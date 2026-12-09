// Local demo data only. The point key is scoped by site and panel instance.
export const servicePoint=Object.freeze({
  siteId:'training-library-v1',panelId:'mx5404-library-1',loop:'1',address:'022',
  subAddress:'0',zone:'0007',location:'LIBRARY READING ROOM',device:'Reading room detector',
  type:'SMOKE',fault:'DEVICE MISSING',
});
export const servicePointKey=[servicePoint.siteId,servicePoint.panelId,servicePoint.loop,
  servicePoint.address,servicePoint.subAddress].join(':');

export function setMx5PracticeFault(state,missing) {
  if(typeof missing!=='boolean'||state.site!=='library'||state.libraryMissing===missing||
     state.onTest.length||state.pointTest)return state;
  const [rawTime,rawDate]=state.clock;
  const entry=(state.libraryLog[0]?.entry??0)+1;
  const event={entry,time:rawTime.replace(/^(..)(..)$/,'$1:$2')+':00',
    date:rawDate.replace(/^(..)(..)(..)$/,'$1/$2/$3'),
    location:servicePoint,type:missing?'DEVICE MISSING':'DEVICE RESTORED'};
  return {...state,libraryMissing:missing,libraryLog:[event,...state.libraryLog].slice(0,50),
    screen:'home',faultIndex:0,eventIndex:0,entry:'',
    feedback:missing?'Fictional detector fault applied.':'Fictional detector restored. The event remains in the log.'};
}
