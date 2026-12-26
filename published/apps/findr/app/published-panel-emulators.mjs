// Standalone simulators promoted from the Test Lab. Stable direct links also
// preserve old bookmarks and Menu Map Finder links. Course engines are separate.
export const PUBLISHED_PANELS = Object.freeze([
  ['gent-vigilon-plus','gent-vigilon-plus','GENT','Gent Vigilon Plus · VIGPLUS-24/72','gent-vigilon-plus.webp','Modern black cabinet · 4/6-loop','Open the modern fascia, explore active and historic events, labels, loop map, clock and a bounded fictional engineering zone test.'],
  ['mxpro4','advanced-mxpro4','Advanced','Advanced MxPro 4 · Mx-4200','advanced-mxpro-4.webp','Addressable · Mx-4200','Explore Engineer and Commission menus, loop devices and a silent demo walk test.'],
  ['mxpro5','advanced-mxpro5','Advanced','Advanced MxPro 5 · MX-5404','advanced-mxpro5.webp','Addressable · MX-5404','Practise zone tests and browse commissioning reports, loop history and meter readings.'],
  ['morley-dimension-dx','morley-dimension-dx','Morley-IAS','Morley-IAS Dimension DX · DX1e-20S','morley-ias-dimension-dx-series.webp','Addressable · 20-zone compact','Try a fictional walk test, a spare-device exercise and the demo clock.'],
  ['gent-sentri-one','gent-sentri-one','Gent','Gent SenTRI ONE','gent-sentri-one.webp','Addressable · SenTRI ONE','Try Customer zone tests, loop and device reports, and firmware lookups.'],
  ['notifier-pearl','notifier-pearl','NOTIFIER','NOTIFIER Pearl','notifier-pearl.webp','Addressable · Pearl 2-loop','Run a fictional zone walk test, check the LED and LCD patterns, and browse history.'],
  ['fike-duonet','fike-duonet','Fike','Fike Duonet','fike-duonet.webp','Addressable · Duonet V3 main panel','Check the simulated screen and lamps, browse current logs and filter history.'],
].map(([id,mapId,brand,title,image,scope,description]) => Object.freeze({
  id,mapId,brand,title,image,scope,description,route:'./test-builds/index.html#build/'+id,
})));
const ids = new Set(PUBLISHED_PANELS.map(panel=>panel.id));
export const isPublishedPanel = id => ids.has(id);
