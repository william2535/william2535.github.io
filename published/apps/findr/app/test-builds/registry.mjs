// A build is listed here only after its manual, image scope and interactive tests pass.
import {trainer as mxpro} from './mxpro5-standalone.mjs?findr_release=0.47.104';
import {trainer as id3000} from './notifier-id3000.mjs?findr_release=0.47.87';
import {trainer as veritas} from './veritas-r8.mjs?findr_release=0.47.0';
import {trainer as menvier} from './menvier-ts510.mjs?findr_release=0.47.91';
import {trainer as euroMini} from './pyronix-euro-mini.mjs?findr_release=0.47.2';
import {trainer as id2000} from './notifier-id2000.mjs?findr_release=0.47.98';
import {trainer as i9851} from './scantronic-9851.mjs?findr_release=0.47.93';
import {trainer as mxpro4} from './mxpro4-standalone.mjs?findr_release=0.47.104';
import {trainer as kentec} from './kentec-sigma-cpa.mjs?findr_release=0.46.98';
import {trainer as fike} from './fike-twinflexpro.mjs?findr_release=0.47.87';
import {trainer as cfpAlarmSense} from './c-tec-cfp-alarmsense.mjs?findr_release=0.46.97';
import {trainer as ts690} from './menvier-ts690.mjs?findr_release=0.47.90';
import {trainer as pearl} from './notifier-pearl.mjs?findr_release=0.47.98';
import {trainer as veritasPlus} from './veritas-r8-plus.mjs?findr_release=0.47.0';
import {trainer as esprit} from './haes-esprit.mjs?findr_release=0.47.92';
import {trainer as exgo} from './advanced-exgo.mjs?findr_release=0.47.3';
import {trainer as morleyDxc} from './morley-dx-connexion.mjs?findr_release=0.47.87';
import {trainer as protec6100} from './protec-6100.mjs?findr_release=0.47.92';
import {trainer as protec6300} from './protec-6300.mjs?findr_release=0.47.98';
import {trainer as agility4} from './risco-agility-4.mjs?findr_release=0.47.91';
import {trainer as axisEn} from './advanced-axis-en.mjs?findr_release=0.46.21';
import {trainer as sterling10} from './pyronix-sterling-10.mjs?findr_release=0.47.2';
import {trainer as duonet} from './fike-duonet.mjs?findr_release=0.47.98';
import {trainer as sentriOne} from './gent-sentri-one-standalone.mjs?findr_release=0.47.94';
import {trainer as orisecWcp40k} from './orisec-wcp40k.mjs?findr_release=0.47.6';
import {trainer as net2Plus} from './paxton-net2-plus.mjs?findr_release=0.47.6';
import {trainer as morleyDimension} from './morley-dimension-dx.mjs?findr_release=0.47.98';
import {trainer as protec6500} from './protec-6500.mjs?findr_release=0.47.87';
import {trainer as comelit125} from './comelit-ipnvr125a.mjs?findr_release=0.47.91';
import {trainer as lightsysAir} from './risco-lightsys-air.mjs?findr_release=0.47.2';
import {trainer as adventXt2} from './tynetec-advent-xt2-manager.mjs?findr_release=0.46.99';
import {trainer as castZfp} from './c-tec-cast-zfp-standalone.mjs?findr_release=0.47.104';
import {trainer as net2Nano} from './paxton-net2-nano.mjs?findr_release=0.47.0';
import {trainer as zitonZp3} from './ziton-zp3.mjs?findr_release=0.46.17-cabinet-practice';

import {trainer as castXfp} from './c-tec-cast-xfp.mjs?findr_release=0.46.19';

import {trainer as cf3000} from './eaton-cf3000.mjs?findr_release=0.47.93';

import {trainer as careAssist} from './tunstall-careassist.mjs?findr_release=0.47.7-careassist';

import {trainer as simplex105} from './simplex-4100es.mjs?findr_release=0.43.173-menu-map-simplex-deep-1';

import {trainer as axis106} from './axis-a1001.mjs?findr_release=0.47.98';

import {trainer as hik107} from './hikvision-ids7208hqhi-k2-4s.mjs?findr_release=0.47.98';

import {trainer as hoch108} from './hochiki-firenet-plus.mjs?findr_release=0.47.89';

import {trainer as spc109} from './acre-vanderbilt-spc-comfort-keypad.mjs?findr_release=0.43.109';

import {trainer as junior110} from './global-fire-junior-v4.mjs?findr_release=0.47.102';

import {trainer as ems111} from './ems-smartcell-control-panel.mjs?findr_release=0.47.89';

import {trainer as fc112} from './fireclass-fc501.mjs?findr_release=0.47.93';

import {trainer as dh113} from './dahua-nvr2108hs-8p-s3.mjs?findr_release=0.47.92';

import {trainer as zt114} from './zeta-smartconnect-smart10-64.mjs?findr_release=0.47.90';

import {trainer as ap115} from './ampac-firefinder-plus-en54.mjs?findr_release=0.47.7-ampac-logs';

import {trainer as ai116} from './aiphone-gt-dmb-n.mjs?findr_release=0.47.1';

import {trainer as bo117} from './bosch-avenar-panel-8000.mjs?findr_release=0.46.23';

import {trainer as ds118} from './dedicated-micros-digital-sprite-2.mjs?findr_release=0.47.91';

import {trainer as cy119} from './cygnus-smartnet-sn-cie20-a.mjs?findr_release=0.47.1';

import {trainer as fl120} from './fire-lite-es-200x.mjs?findr_release=0.46.22';

import {trainer as es121} from './edwards-est3-3-lcd.mjs?findr_release=0.47.7-est3-reports';

import {trainer as kf122} from './kilsen-kfp-af2.mjs?findr_release=0.47.7-kilsen-reports';

import {trainer as fm123} from './fermax-duox-veo-xs-9448.mjs?findr_release=0.47.4';

import {trainer as si124} from './siemens-fc361-za.mjs?findr_release=0.47.94';

import {trainer as ni126} from './nittan-evolution-1.mjs?findr_release=0.47.90';

import {trainer as hw127} from './honeywell-hrde4x4.mjs?findr_release=0.47.89';

import {trainer as ty128} from './tyco-minerva-mzx125.mjs?findr_release=0.47.11-mzx125-log';

import {trainer as vi129} from './videx-6256.mjs?findr_release=0.47.1';

import {trainer as ax130} from './axis-s3008-mk-ii.mjs?findr_release=0.47.92';

import {trainer as sv132} from './samsung-svr960c.mjs?findr_release=0.47.89';

import {trainer as aj133} from './ajax-hub-2-jeweller.mjs?findr_release=0.47.6';

import {trainer as be134} from './bell-system-bellagio.mjs?findr_release=0.47.4';

import {trainer as vp135} from './visonic-powermax-pro.mjs?findr_release=0.47.89';

import {trainer as po136} from './potter-pfc-6006.mjs?findr_release=0.47.94';

import {trainer as xt137} from './came-bpt-xts-7ip.mjs?findr_release=0.47.1';

import {trainer as hk138} from './hkc-securewave-10270-touch.mjs?findr_release=0.47.90';

import {trainer as es139} from './esser-iq8control-m.mjs?findr_release=0.47.89';

import {trainer as sk140} from './silent-knight-6808-legacy.mjs?findr_release=0.47.7-sk6808-info';

import {trainer as mir141} from './mircom-fx-2000-ds.mjs?findr_release=0.47.7-mircom-queues';

import {trainer as ade142} from './ade-accenta-gen4-lcd.mjs?findr_release=0.47.2';

import {trainer as gw143} from './gamewell-fci-7100-log.mjs?findr_release=0.47.7-gamewell-clock';

import {trainer as ats144} from './aritech-ats1110a-log.mjs?findr_release=0.47.89';

import {trainer as iq145} from './qolsys-iq-panel-2-plus-messages.mjs?findr_release=0.47.5';

import {trainer as apex146} from './entrotec-apex-type23.mjs?findr_release=0.47.4';

import {trainer as dmp147} from './dmp-xr550int-7872-events.mjs?findr_release=0.47.5';

import {trainer as ultra148} from './comelit-ultra-ut9270-directory.mjs?findr_release=0.47.4';

import {trainer as ac149} from './autocall-4007es-trouble-log.mjs?findr_release=0.47.7-autocall-reports';

import {trainer as esp150} from './paradox-esprit-646-troubles.mjs?findr_release=0.47.6';

import {trainer as vs151} from './ge-vigilant-vs2-history.mjs?findr_release=0.47.7-vs2-maintenance';

import {trainer as lyn152} from './honeywell-l5000-messages.mjs?findr_release=0.47.5';

import {trainer as pa153} from './paxton10-video-playback.mjs?findr_release=0.47.0';

import {trainer as cd154} from './cdvi-atrium-a22-events.mjs?findr_release=0.47.5';

import {trainer as far155} from './faraday-mpc6000-history.mjs?findr_release=0.47.7-faraday-lamps';

import {trainer as aba156} from './abacus-72-lcd-log.mjs?findr_release=0.47.5';

import {trainer as rad157} from './radionics-d7024-history.mjs?findr_release=0.47.7-radionics-status';

import {trainer as nap158} from './napco-firelink-event-history.mjs?findr_release=0.47.3';

import {trainer as tds159} from './tdsi-gardis-archived-events.mjs?findr_release=0.47.5';

import {trainer as fen160} from './fenwalnet-8000-ml-versions.mjs?findr_release=0.47.7-fenwal-readouts';

import {trainer as acc161} from './ademco-accord-led-log.mjs?findr_release=0.47.5';

import {trainer as sal162} from './salto-space-cu4000-audit.mjs?findr_release=0.47.98';

import {trainer as cas163} from './castle-care-tech-1600-log.mjs?findr_release=0.47.5';

import {trainer as nex164} from './lynteck-nexus-8-log.mjs?findr_release=0.47.6';

import {trainer as pac165} from './pac-511-dci-indicators.mjs?findr_release=0.47.6';

import {trainer as ven166} from './ventcroft-firetrax-p8-lamps.mjs?findr_release=0.47.3';

import {trainer as eat167} from './eaton-xdetect-event-log.mjs?findr_release=0.47.98';

import {trainer as tak168} from './kentec-taktis-view-devices-standalone.mjs?findr_release=0.47.92';

import {trainer as insp169} from './notifier-inspire-e10-history.mjs?findr_release=0.47.94';

import {trainer as vigilonPlus} from './gent-vigilon-plus.mjs?findr_release=0.47.105';
import {protecTrainers} from './protec-legacy.mjs?findr_release=0.47.105';
import {trainer as syncroAS} from './kentec-syncro-as.mjs?findr_release=0.47.104';
import {trainer as morleyZX} from './morley-ias-zx5se.mjs?findr_release=0.47.104';
import {trainer as flexV3} from './galaxy-flex-v3.mjs?findr_release=0.47.102';
import {trainer as radioHub} from './ems-firecell-radio-hub-rev3.mjs?findr_release=0.47.105';
import {trainer as go} from './advanced-go.mjs?findr_release=0.47.105';
import {trainer as neo} from './dsc-powerseries-neo-hs2032.mjs?findr_release=0.47.103';
export const trainers = Object.freeze([go,neo,radioHub,flexV3,morleyZX,syncroAS,...protecTrainers,vigilonPlus,insp169,tak168,eat167,ven166,pac165,nex164,cas163,sal162,acc161,fen160,tds159,nap158,rad157,aba156,far155,cd154,pa153,lyn152,vs151,esp150,ac149,ultra148,dmp147,apex146,iq145,ats144,gw143,ade142,mir141,sk140,es139,hk138,xt137,po136,vp135,be134,aj133,sv132,ax130,vi129,ty128,hw127,ni126,si124,fm123,kf122,es121,fl120,cy119,ds118,bo117,ai116,ap115,zt114,dh113,fc112,ems111,junior110,spc109,hoch108,hik107,axis106,simplex105,careAssist,cf3000,mxpro,id3000,veritas,menvier,euroMini,id2000,i9851,mxpro4,kentec,fike,cfpAlarmSense,ts690,pearl,veritasPlus,esprit,exgo,morleyDxc,protec6100,protec6300,agility4,axisEn,sterling10,duonet,sentriOne,orisecWcp40k,net2Plus,morleyDimension,protec6500,comelit125,lightsysAir,adventXt2,castZfp,castXfp,net2Nano,zitonZp3].sort((a,b) =>
  b.workflows.length-a.workflows.length || a.title.localeCompare(b.title,'en-GB')));
