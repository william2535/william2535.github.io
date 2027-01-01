import {ionReportIds} from "./scantronic-demo-devices.mjs?findr_release=0.47.102";
// Standalone entry points. Keys come only from this file, never from a URL.
// All starts are local, already-authorised practice contexts. The map owns
// edition, model, role and page citations. The tests replay each named path.
const mx4='menu enter', mx5='menu enter down down enter';
const advancedCommission='practice-role:al3', advancedPage2=advancedCommission+' down down enter';
const setup4=advancedPage2+' down enter',setup5=advancedPage2+' right down enter';
const print4='demo-printer-option menu down right enter',tools5='menu down right right enter';
const print5='demo-printer-option '+tools5+' right enter';
const log4=mx4+' right right right right enter', log5=mx5+' down right enter';
const panel5=mx5+' enter', software5=panel5+' right enter', hardware5=panel5+' enter';
const testMenu='menu down enter',testList=testMenu+' enter enter';
const circuit5=i=>hardware5+' down'.repeat(i);
const sentri='menu-select menu-select', active=sentri+' menu-select';
const user='menu-select cycle menu-select', loop=user+' cycle cycle cycle menu-select';
const zoneForm=user+' cycle menu-select', sentriStart=zoneForm+' cycle cycle plus menu-select';
const weeklyPrompt=user+' menu-select cycle cycle menu-select menu-select';
const weeklyActive=weeklyPrompt+' cycle menu-select';
const dx='demo-menu five', pearl='practice-role:al2 open-view';
const dxTest='practice-role:al2 two', volts=dx+' down seven';
const pearlTest='practice-role:al2 open-main two',lcd=pearlTest+' digit-5', opal=pearl+' two two one two digit-0 select';
const duo='supervisor-demo digit-3 enter', events=duo+' digit-5 enter', types=events+' digit-2 enter';
const deviceTypes=events+' digit-3 enter', network=events+' digit-6 enter';
const dxEngineer='practice-role:al3', dxLoop=dxEngineer+' three', dxLearn=dxLoop+' two';
const pearlZones=pearlTest+' one select', pearlTab=pearlZones+' change-tab';
export const reports={
 'gent-vigilon-plus':{
  "modify":["practice-role:al2 menu f2 f4 enter f4 f1", "Modify", "home", "menu"],
  "edit-label":["practice-role:al2 menu f2 f4 enter f4 f1 f1", "Modify Label", "home", "menu"],
  "edit-device":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f3", "Edit device label", "home", "menu"],
  "edit-device-loop":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f3 digit-1 digit-2 f2", "Edit device loop", "home", "menu"],
  "edit-device-text":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f3 digit-1 digit-2 f2 digit-1 f2", "Edit label", "home", "menu"],
  "edit-io-line":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f2", "Edit I/O line", "home", "menu"],
  "edit-io-device":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f2 digit-2 f3", "Edit I/O device", "home", "menu"],
  "edit-io-loop":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f2 digit-2 f3 digit-2 digit-1 f2", "Edit I/O loop", "home", "menu"],
  "edit-io-text":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f2 digit-2 f3 digit-2 digit-1 f2 digit-2 f2", "Edit label", "home", "menu"],
  "edit-zone":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f4 f1", "Edit zone label", "home", "menu"],
  "edit-zone-text":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f4 f1 digit-2 f2", "Edit label", "home", "menu"],
  "edit-local":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f4 f2", "Edit local label", "home", "menu"],
  "edit-local-text":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f4 f2 f2", "Edit label", "home", "menu"],
  "edit-custom":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f4 f3", "Edit custom label", "home", "menu"],
  "edit-custom-text":["practice-role:al2 menu f2 f4 enter f4 f1 f1 f4 f3 f2", "Edit label", "home", "menu"],
  "active-node":["practice-role:al2 menu f3 f1 f4", "Active on node", "home", "menu"],
  "history-node":["practice-role:al2 menu f3 f2 digit-1 f4", "Historic node", "home", "menu"],
  "control":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1", "Control", "home", "menu"],
  "control-customer":["demo-scenario:healthy practice-role:al2 menu f1 f4 enter", "Control · Customer", "home", "menu"],
  "control-sensing-disable":["demo-scenario:healthy practice-role:al2 menu f1 f4 enter f2 f1", "Disable sensing", "home", "menu"],
  "control-sensing-enable":["demo-scenario:healthy practice-role:al2 menu f1 f4 enter f1 f1", "Enable sensing", "home", "menu"],
  "control-zone-disable":["demo-scenario:healthy practice-role:al2 menu f1 f4 enter f2 f4 f2", "Disable zone", "home", "menu"],
  "control-zone-enable":["demo-scenario:healthy practice-role:al2 menu f1 f4 enter f1 f4 f2", "Enable zone", "home", "menu"],
  "control-menu":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter", "Control \u00b7 Engineer", "home", "menu"],
  "control-disable":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter f2", "Disable", "home", "menu"],
  "control-enable":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter f1", "Enable", "home", "menu"],
  "control-sector":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter f2 f4 f1", "Sector", "home", "menu"],
  "control-sector-loop":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter f2 f4 f1 digit-5 f2", "Sector loop", "home", "menu"],
  "control-master":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter f2 f4 f4 f2", "Disable MAlarm", "home", "menu"],
  "control-master-enable":["practice-role:al3 demo-scenario:service demo-authorise-service menu f1 f4 enter f1 f4 f4 f2", "Enable MAlarm", "home", "menu"],
  "eng-loop":["practice-role:al3 demo-scenario:service demo-authorise-service menu f4 f4 enter f1", "Loop", "home", "menu"],
  "loop-stop":["practice-role:al3 demo-scenario:service demo-authorise-service menu f4 f4 enter f1 f2", "Stop loop", "home", "menu"],
  "loop-allocate":["practice-role:al3 demo-scenario:service demo-authorise-service menu f4 f4 enter f1 f1", "Allocate loop", "home", "menu"],
  "fire-status":["demo-scenario:fire", "Fire events", "home", "demo-scenario:healthy"],
  "main":["practice-role:al2 menu", "Main menu", "home", "menu"],
  "info":["practice-role:al2 menu f3", "Info", "home", "menu"],
  "active-entry":["practice-role:al2 menu f3 f1", "Active events", "home", "menu"],
  "active-report":["demo-scenario:mixed practice-role:al2 menu f3 f1 f2", "Active events", "home", "menu"],
  "active-card":["practice-role:al2 menu f3 f1 f3", "Active on card", "home", "menu"],
  "active-card-report":["demo-scenario:mixed practice-role:al2 menu f3 f1 f3 digit-2 f2", "Active events", "home", "menu"],
  "history-entry":["practice-role:al2 menu f3 f2", "Historic events", "home", "menu"],
  "history-report":["practice-role:al2 menu f3 f2 digit-1 f2", "Historic events", "home", "menu"],
  "label":["practice-role:al2 menu f3 f4 f2", "Label", "home", "menu"],
  "device-entry":["practice-role:al2 menu f3 f4 f2 f3", "Device label", "home", "menu"],
  "device-label":["practice-role:al2 menu f3 f4 f2 f3 digit-1 digit-2 f2 digit-1 f2", "Device label", "home", "menu"],
  "zone-label":["practice-role:al2 menu f3 f4 f2 f4 f1 digit-2 f2", "Zone label", "home", "menu"],
  "io-label":["practice-role:al2 menu f3 f4 f2 f2 digit-1 f2 digit-2 digit-1 f2 digit-2 f2", "I/O line label", "home", "menu"],
  "local-label":["practice-role:al2 menu f3 f4 f2 f4 f2 f2", "Local panel label", "home", "menu"],
  "info-authorised":["practice-role:al2 menu f3 f4 f4 enter", "Info · Customer access", "home", "menu"],
  "plus-loop-map":["practice-role:al2 menu f3 f4 f4 enter f3", "Loop Map", "home", "menu"],
  "plus-loop-map-report":["practice-role:al2 menu f3 f4 f4 enter f3 digit-2 f3", "Loop Map · Loop 2", "home", "menu"],
  "setup":["practice-role:al2 menu f2", "Set Up", "home", "menu"],
  "clock":["practice-role:al2 menu f2 f4 enter f1", "Set Clock", "home", "menu"],
  "save-confirm":["practice-role:al2 menu f2 f4 enter f4 f3", "Save", "home", "menu"],
  "test-eng":["practice-role:al2 menu f4", "Test/Eng", "home", "menu"],
  "display-test":["practice-role:al2 menu f4 f1", "Display test", "home", "menu"],
  "eng-first":["practice-role:al3 menu f4 f4 enter", "Test/Eng · Engineer", "home", "menu"],
  "eng-tests":["practice-role:al3 menu f4 f4 enter f4 f2", "Test", "home", "menu"],
  "test-mode":["practice-role:al3 menu f4 f4 enter f4 f2 f4", "Zone Test", "home", "menu"],
  "test-zone-on":["practice-role:al3 menu f4 f4 enter f4 f2 f4 f2", "Zone Test On", "home", "menu"],
  "test-zone-off":["practice-role:al3 menu f4 f4 enter f4 f2 f4 f2 digit-1 f2 f1", "Zone Test Off", "home", "menu"],
 },
 'advanced-mxpro5':{
  'operator-tools':[tools5,'Tools','main'],
  'operator-clock':[tools5+' right right enter','Set Time/Date','tools'],
  'operator-print':[print5,'Print Menu','tools'],
  'operator-print-inputs':[print5+' enter','INPUTS','printMenu'],
  'operator-print-outputs':[print5+' right enter','OUTPUTS','printMenu'],
  'operator-print-faults':[print5+' right right enter','2 Zones in Fault','printMenu'],
  'operator-print-log':[print5+' down enter','Print Log','printMenu'],
  'commission-root':[advancedCommission,'Commission Menu 1','home'],
  'commission-view':[advancedCommission+' down enter','View Menu 1','commission1'],
  'commission-time':[advancedPage2+' enter','Set Time/Date','commission2'],
  'commission-setup-network':[setup5+' enter','Setup · Network','setup'],
  'commission-setup-zone':[setup5+' down enter','Setup · Panel Zone','setup'],
  'commission-setup-service':[setup5+' down down enter','Setup · Service Number','setup'],
  'commission-setup-due':[setup5+' down down down enter','Next Service Due','setup'],
  'commission-setup-config':[setup5+' down'.repeat(8)+' enter','Setup · Config Data','setup'],
  'commission-display':[advancedPage2+' right right down enter enter','Adjust Contrast','displayOptions'],
  'commission-test':[advancedPage2+' down down enter right enter','Test Menu','commission3'],
  'commission-loop-zone':[advancedCommission+' enter enter enter right','Loop 1 Devices','loopMenu'],
  'commission-loop-more':[advancedCommission+' enter enter enter right right','Loop 1 Devices','loopMenu'],
  'commission-loop-test':[advancedCommission+' enter right right enter enter digit-0 digit-2 digit-0 enter','Test This Device','loopList'],
  'commission-loops':['practice-role:al3 enter','Select Loop','commission1'],
  'commission-loop-view':['practice-role:al3 enter enter enter','Loop 1 Devices','loopMenu'],
  'commission-zones':['practice-role:al3 right enter','Commission Zones','commission1'],
  'commission-history':['practice-role:al3 enter enter down enter','History Lp 1','loopMenu'],
  'commission-meter':['practice-role:al3 enter enter down right enter','Meter · Loop 1','loopMenu'],
  'commission-setup':['practice-role:al3 down down enter right down enter','Setup','commission2'],
  'commission-panel':['practice-role:al3 down down enter down down enter right right enter','Panel · Internal Circuits','commission3'],
  'status-fire':['practice-role:al1 demo-fire-multi','Level 1 · Fire alarm','home'],
  'status-fire-zone-list':['practice-role:al1 demo-fire-multi more-alarms','2 Zones in Fire','home'],
  'status-fire-point-list':['practice-role:al1 demo-fire-multi more-alarms more-alarms right','Fires in Zone 0012','conditionZones'],
  'status-fire-detail':['practice-role:al1 demo-fire-multi more-alarms more-alarms right down right','Point detail','conditionPoints'],
  'status-multiple':['practice-role:al1 demo-mixed-status','Level 1 · Multiple conditions','home'],
  'status-alarm':['practice-role:al1 demo-mixed-status right','1 Zone in Alarm','home'],
  'status-supervisory':['practice-role:al1 demo-mixed-status down right','1 Zone in Supervisory','home'],
  'status-fault':['practice-role:al1 demo-mixed-status down down right','2 Zones in Fault','home'],
  'operator-main':['menu','Level 2 Menu','home'],
  'operator-test':[testMenu,'Test Menu','main'],
  fires:[mx4+' enter','View Menu 1','main'],
  alarms:[mx4+' right right enter','View Menu 1','main'],
  supervisory:[mx5+' down enter','View Menu 2','main'],
  'finish-zone-test':[testList+' enter sample-detector esc','End zone test','testZones'],
  disabled:[mx4+' down enter','Disabled Inputs','view1'],
  inputs:[mx4+' down right enter','Inputs','view1'],
  'input-points':[mx4+' down right enter right','Inputs in Zone','browseZones'],
  outputs:[mx4+' down right right enter','Outputs','view1'],
  'output-points':[mx4+' down right right enter right','Outputs in Zone','browseZones'],
  'output-detail':[mx4+' down right right enter right right','Outputs in Zone','browsePoint'],
  warnings:[mx5+' right right enter','Warnings','view2'],
  panel:[panel5,'Panel Information','view2'],
  'local-hardware':[hardware5,'Panel Circuits','view2'],
  'sounder-readings':[circuit5(4),'Panel Circuits','view2'],
  'charger-readings':[circuit5(7),'Panel Circuits','view2'],
  'loop-readings':[circuit5(13),'Panel Circuits','view2'],
  'network-hardware':[panel5+' down enter','Hardware','panelInfo'],
  'network-circuits':[panel5+' down enter right','Network Panel Circuits','networkHardware'],
  software:[software5,'Software','panelInfo'],
  'panel-software':[software5+' enter','Software','software'],
  'display-software':[software5+' right enter','Software','software'],
  'loop-software':[software5+' right right enter','Software','software'],
  'network-software':[software5+' down enter','Software','software'],
  'psu-software':[software5+' down right enter','Software','software'],
  'peripheral-software':[software5+' down right right enter','Software','software'],
  'printer-software':[software5+' down down enter','Software','software'],
  'operator-test-display':[testMenu+' right enter','LCD & KEY TEST','testMenu'],
  'zone-test':[testList,'0 Zones in Test','testMenu'],
  'view-one':[mx4,'View Menu 1','main'],
  'view-two':[mx5,'View Menu 2','main'],
  faults:[mx4+' right enter','Zones in Fault','view1'],
  'fault-inputs':[mx4+' right enter right','Faults in Zone','faultZones'],
  'fault-detail':[mx4+' right enter right right','Point detail','faultInputs'],
  network:[mx5+' right enter','Network','view2'],
  log:[log5,'View Log','view2'],
  'all-events':[log5+' enter','View All Events','view2'],
  'fire-only':[log5+' down enter','View Fire Events','view2'],
  counter:[log5+' down down enter','View Alarm Counter','view2'],
 },
 'advanced-mxpro4':{
  'operator-print':[print4,'Print Menu','main'],
  'operator-print-inputs':[print4+' enter','INPUTS','printMenu'],
  'operator-print-outputs':[print4+' right enter','OUTPUTS','printMenu'],
  'operator-print-faults':[print4+' right right enter','2 Zones in Fault','printMenu'],
  'operator-print-disabled':['demo-disable-example '+print4+' right right right enter','2 Zone(s) with Inputs Disabled','printMenu'],
  'operator-print-log':[print4+' down enter','Print Log','printMenu'],
  'commission-root':[advancedCommission,'Commission Menu 1','home'],
  'commission-view':[advancedCommission+' down right right enter','View Menu','commission1'],
  'commission-time':[advancedCommission+' down right enter','SET TIME/DATE','commission1'],
  'commission-setup-service':[setup4+' down'.repeat(3)+' enter','Setup · Service Number','commissionSetup'],
  'commission-setup-due':[setup4+' down'.repeat(4)+' enter','Next Service Due','commissionSetup'],
  'commission-program-checksum':[setup4+' down'.repeat(11)+' right','Program ID · Checksum','commissionSetup'],
  'commission-config-checksum':[setup4+' down'.repeat(12)+' right','Config Data · Checksum','commissionSetup'],
  'commission-loop-zone':[advancedCommission+' enter enter enter right','Loop 1 Devices','loopMenu'],
  'commission-loop-extra':[advancedCommission+' enter enter enter right right right','Loop 1 Devices','loopMenu'],
  'commission-loops':['practice-role:al3 enter','Select Loop','commission1'],
  'commission-loop-view':['practice-role:al3 enter enter enter','Loop 1 Devices','loopMenu'],
  'commission-zones':['practice-role:al3 right enter','Commission Zones','commission1'],
  'commission-driver':['practice-role:al3 enter enter down enter','Loop 1 Driver','loopMenu'],
  'commission-setup':['practice-role:al3 down down enter down enter','Setup','commission2'],
  'commission-panel':['practice-role:al3 down down enter right enter','Commission Panel','commission2'],
  'general-fire':['practice-role:al1 demo-fire-example','Level 1 · Fire alarm','home'],
  'general-fire-detail':['practice-role:al1 demo-fire-example right right','Fires in Zone','conditionZones'],
  'general-disabled':['practice-role:al1 demo-disable-example','Level 1 · Disablement','home'],
  'general-disabled-input':['practice-role:al1 demo-disable-example right right right','Inputs in Zone','conditionZoneText'],
  'general-disabled-output':['practice-role:al1 demo-disable-example right esc right','Outputs in Zone','conditionZones'],
  'general-alarm':['practice-role:al1 demo-alarm-example right','1 Zone in Alarm','home'],
  operator:['menu','Level 2 Menu','home'],
  'operator-view-output-detail':[mx4+' down right enter right','Outputs in Zone','viewZones'],
  'operator-view-panel-inputs':[mx4+' down right right enter'+' down'.repeat(14),'Panel Circuits','viewMenu'],
  'operator-view-panel-outputs':[mx4+' down right right enter'+' down'.repeat(22),'Panel Circuits','viewMenu'],
  'operator-view-fire':[mx4+' enter','View Menu','main'],
  'operator-view-disabled':[mx4+' right right right enter','View Menu','main'],
  'operator-test-zone-finished':[testList+' enter sample-detector esc','End zone test','testZones'],
  'operator-view-alarm':[mx4+' right right enter','View Alarms','viewMenu'],
  'operator-view-inputs':[mx4+' down enter','Zones with Inputs','viewMenu'],
  'operator-view-input-zone-text':[mx4+' down enter right','Zone 0008 Location','viewZones'],
  'operator-view-input-detail':[mx4+' down enter right right right','View Input detail','viewPoints'],
  'operator-view-outputs':[mx4+' down right enter','Zones with Outputs','viewMenu'],
  'operator-view-panel':[mx4+' down right right enter','Panel Circuits','viewMenu'],
  'operator-view-panel-circuits':[mx4+' down right right enter down down','Panel Circuits','viewMenu'],
  'operator-view-log-entry':[log4+' enter digit-4 digit-3 enter','View All Events','viewMenu'],
  'operator-test':[testMenu,'Test Menu','main'],
  'operator-test-zone':[testMenu+' enter','Test Zones','testMenu'],
  'operator-test-zone-list':[testList,'0 Zones in Test','testMenu'],
  'operator-test-display':[testMenu+' right enter','LCD & KEY TEST','testMenu'],
  'operator-view':[mx4,'View Menu','main'],
  'operator-view-fault':[mx4+' right enter','Zones in Fault','viewMenu'],
  'operator-view-network':[mx4+' down right right right enter','Network','viewMenu'],
  'operator-view-log':[log4,'View Log','viewMenu'],
  'operator-view-log-all':[log4+' enter','View All Events','viewMenu'],
  'operator-view-log-fire':[log4+' down enter','View Fire Events','viewMenu'],
  'operator-view-log-counter':[log4+' down down enter','View Alarm Counter','viewMenu'],
 },
 'gent-sentri-one':{
  normal:['practice-role:al1 demo-normal','Normal status','status'],
  status:['practice-role:al1 demo-fault','Fault status','status'],
  'system-day-night':[user+' menu-select cycle menu-select','Day Mode Control','user-system'],
  'system-mode':['demo-day-snapshot '+user+' menu-select cycle menu-select','Day Mode Control','user-system'],
  'zone-readout':[zoneForm+' minus','Zone','user'],
  settings:['menu-select cycle cycle menu-select','Settings','menu'],
  'settings-system':['menu-select cycle cycle menu-select menu-select','System','settings'],
  'settings-clock':['menu-select cycle cycle menu-select menu-select menu-select','System Clock','settings-system'],
  engineering:['menu-select cycle cycle cycle menu-select','Engineering','menu'],
  'engineering-system':['menu-select cycle cycle cycle menu-select menu-select','System','engineering'],
  'engineering-versions':['menu-select cycle cycle cycle menu-select menu-select menu-select','Versions','engineering-system'],
  'engineering-firmware':['menu-select cycle cycle cycle menu-select menu-select menu-select menu-select','Firmware Version Numbers','engineering-versions'],
  'engineering-site':['menu-select cycle cycle cycle menu-select menu-select menu-select cycle menu-select','Site Data Version Details','engineering-versions'],
  menu:['menu-select','Menu','status'],
  user:[user,'User','menu'],
  systems:[user+' menu-select','System','user'],
  'system-display':[user+' menu-select menu-select','Display Test','status','sentri-display-finished'],
  'weekly-test':[user+' menu-select cycle cycle menu-select','Weekly Test','user-system'],
  zone:[zoneForm,'Zone','user'],
  'zone-test':[zoneForm+' cycle cycle','Zone','user'],
  'finish-zone-test':[sentriStart+' menu-select demo-sentri-detector cycle cycle','Zone','user'],
  'weekly-start':[weeklyPrompt,'Start Weekly Fire Test','weekly-menu'],
  'weekly-stop':[weeklyActive+' quit menu-select','Stop Weekly Fire Test','weekly-menu'],
  'weekly-active':[weeklyActive,'Weekly Fire Test','weekly-menu'],
  'alarm-sector-state':[user+' cycle cycle menu-select menu-select','Sector','user-alarms'],
  'weekly-start-stop':[user+' menu-select cycle cycle menu-select menu-select','Start Weekly Fire Test','weekly-menu'],
  alarms:[user+' cycle cycle menu-select','Alarms','user'],
  'alarm-sectors':[user+' cycle cycle menu-select menu-select','Sector','user-alarms'],
  'alarm-other':[user+' cycle cycle menu-select cycle menu-select','Alarms Status','user-alarms'],
  loop:[loop,'Loop','user'],
  'loop-map':[loop+' menu-select','Loop Map','user-loop'],
  'loop-device-detail':[loop+' menu-select menu-select','Device details','loop-map'],
  'loop-channels':[loop+' cycle menu-select','Channels','user-loop'],
  'loop-status':[loop+' cycle cycle menu-select','Loop status','user-loop'],
  'active-fire':[active+' menu-select','Active Fire Events','active-kind'],
  'active-fault':[active+' cycle menu-select','Active Fault Events','active-kind'],
  'active-disablement':[active+' cycle cycle menu-select','Active Disablement Events','active-kind'],
  'test-log':[active+' cycle cycle cycle menu-select','Active Test Events','active-kind'],
  logs:[sentri,'Logs','menu'],
  historic:[sentri+' cycle menu-select','Historic Events','logs'],
  'historic-view':[sentri+' cycle menu-select menu-select','Event Log','menu'],
  active:[active,'Active','logs'],
  'active-fire-view':[active+' menu-select menu-select','Fire Log','menu'],
  'active-fault-view':[active+' cycle menu-select menu-select','Fault Log','menu'],
  'active-disablement-view':[active+' cycle cycle menu-select menu-select','Disablement Log','menu'],
  'test-log-view':[active+' cycle cycle cycle menu-select menu-select','Test Log','menu'],
 },
 'morley-dimension-dx':{
  status:['practice-role:al1','Normal display','normal'],
  commission:[dxEngineer,'Commission','normal'],
  setup:[dxEngineer+' one','Setup','commission'],
  loop:[dxLoop,'Loop','commission'],
  'edit-devices':[dxLoop+' one','Edit Devices','loopMenu'],
  learn:[dxLearn,'Loop · Learn Devices?','loopMenu'],
  'learn-summary':[dxLearn+' nine','LEARN','loopMenu'],
  'learn-modules':[dxLearn+' nine down','Learn Details · Modules','loopMenu'],
  'learn-sensors':[dxLearn+' nine up','Learn Details · Sensors','loopMenu'],
  'normal-exit':[dxEngineer+' five','Level 2 menu','normal'],
  'zones-label':[dxEngineer+' four','Zone Text','commission'],
  'edit-device-text':[dxLoop+' one right right','Edit Device Location Text','deviceText'],
  'edit-zone-text':[dxEngineer+' four right','Edit Zone Text','zoneText'],
  'fault-zone':['demo-fault','Zone fault','summary'],
  'disabled-summary':['demo-disabled nine','Disablement summary','summary'],
  'disabled-panel':['demo-disabled nine right','Panel disablements','summary'],
  'disabled-zones':['demo-disabled nine down','Zone disablements','summary'],
  'disabled-points':['demo-disabled nine down down right','Point disablements','summary'],
  'disabled-sample':['demo-disabled '+dx+' four','View Disablements','view'],
  clock:['practice-role:al2 three','Clock','userMenu'],
  'clock-time':['practice-role:al2 three one','Enter New Time','clock'],
  'clock-date':['practice-role:al2 three two','Enter New Date','clock'],
  'date-format':['practice-role:al3 one','Setup','commission'],
  'level-two':['practice-role:al2','Level 2 menu','normal'],
  test:[dxTest,'Test','userMenu'],
  'led-test':[dxTest+' one','LED Test','testMenu'],
  'lcd-test':[dxTest+' two','LCD Test','testMenu'],
  zones:[dxTest+' three','Zones','testMenu'],
  'test-stop':[dxTest+' three one right enter demo-detector back two','Stop all Zones in Walk Test?','zonesMenu'],
  'test-zone':[dxTest+' three one','WALK TEST','zonesMenu'],
  disabled:[dx+' four','View Disablements','view'],
  ...Object.fromEntries(['battery','charger','ac','wiring','input-2','input-1','sounder-2','sounder-1','earth']
    .map((key,i)=>['volt-'+key,[volts+' down'.repeat(i),'Voltages','viewMore']])),
  view:[dx,'View Mode','readMenu'],
  devices:[dx+' one','View Devices','view'],
  log:[dx+' two','Event Log','view'],
  faults:[dx+' three','View Faults','view'],
  service:[dx+' five','Service Info','view'],
  count:[dx+' down six','Alarm Count','viewMore'],
  volts:[dx+' down seven','Voltages','viewMore'],
  version:[dx+' down eight','Version','viewMore'],
 },
 'notifier-pearl':{
  'zone-test-status':[pearlTab,'Zone 1','test-zones','change-tab'],
  clock:['practice-role:al2 open-main three','Enter Time','clock-date'],
  'fire-tab':['practice-role:al1 demo-fire','Fire summary','status'],
  'fire-zone-summary':['practice-role:al2 demo-fire show-more-zones','Zones in FIRE','status'],
  'display-tab-navigation':['practice-role:al2 demo-multi-fault change-tab','Main Menu','status','change-tab'],
  'zone-display-test-states':[pearlZones,'Test Zone','test-menu'],
  'zone-walk-test-finish-display':[pearlTab+' demo-pearl-detector change-tab select','Test Zone','test-menu'],
  'multi-zone-test-display':[pearlZones+' two select change-tab','Zone 2','test-zones','change-tab'],
  'device-walk-test-result':[pearlTab+' demo-pearl-detector-b','Zone 1','test-zones','change-tab'],
  'lcd-grey-screen':[lcd+' select','LCD Test','test-menu'],
  'context-help':['practice-role:al2 open-main help','Information · Main Menu','main'],
  'normal-status':['practice-role:al1 demo-normal','Status Normal','status'],
  'fault-tab':['practice-role:al2 demo-multi-fault','Fault summary','status'],
  'fault-list':['practice-role:al2 demo-multi-fault select','Current faults','status'],
  'fault-location':['practice-role:al2 demo-multi-fault select down select','Fault detail','fault-list'],
  'fault-zones':['practice-role:al2 demo-multi-fault down select','Zones in fault','status'],
  'fault-zone-detail':['practice-role:al2 demo-multi-fault down select select','Zone 4 faults','fault-zones'],
  main:['practice-role:al2 open-main','Main Menu','status'],
  tests:[pearlTest,'Test Menu','main'],
  zones:[pearlTest+' one','Test Zone','test-menu'],
  'led-test-display':[pearlTest+' digit-4','LED Test','test-menu'],
  lcd:[lcd,'LCD Test','test-menu'],
  'lcd-pattern':[lcd+' select','LCD Test','test-menu'],
  'lcd-inverse-pattern':[lcd+' select down','LCD Test','test-menu'],
  buzzer:[pearlTest+' digit-6','Buzzer Test','test-menu'],
  'device-status':[pearl+' two','Select Loop','view'],
  'select-loop':[pearl+' two','Select Loop','view'],
  'select-type':[pearl+' two two','Select device type','loop'],
  'select-address':[pearl+' two two one','Enter device address','type'],
  'historic-newest':[pearl+' one','View Historic Log','view'],
  'historic-counter':[pearl+' one up','View Historic Log','view'],
  'historic-time':[pearl+' one up select','View Entry Detail','log'],
  'device-snapshot':[opal+' refresh','Loop 2 Sensor 20','address'],
  'opal-analogue':[opal,'Loop 2 Sensor 20','address'],
  'opal-isolator':[opal,'Loop 2 Sensor 20','address'],
  'clip-pw':[pearl+' two one two digit-5 two select','Loop 1 Module 52','address'],
  'nearby-address-display':[pearl+' two one two digit-5 one select right','Loop 1 Module 52','address'],
  'installation-alarm-total':[pearl+' three','Alarm Count','view'],
  'opal-status':[opal,'Loop 2 Sensor 20','address'],
  'opal-identity':[opal+' down','Loop 2 Sensor 20','address'],
  'clip-status':[pearl+' two one two digit-5 two select','Loop 1 Module 52','address'],
  'unconfigured-address':[opal+' right','Loop 2 Sensor 21','address'],
  'view-status':[pearl,'View Status Menu','status'],
  'historic-log':[pearl+' select','View Historic Log','view'],
  'historic-detail':[pearl+' select select','View Entry Detail','log'],
  'alarm-count':[pearl+' three','Alarm Count','view'],
 },
 'fike-duonet':{
  'engineer-menu':['practice-role:engineer','Engineer menu',null],
  'engineer-view-logs':['practice-role:engineer digit-1 enter','View Logs','engineer'],
  'engineer-display':['practice-role:engineer digit-2 enter','Test Display','engineer'],
  'engineer-clock':['practice-role:engineer digit-4 enter','Set Time & Date','engineer'],
  'engineer-day-night':['practice-role:engineer digit-6 enter','Day / Night Mode','engineer'],
  'engineer-controls':['practice-role:engineer digit-7 enter','Engineer Controls','engineer'],
  'engineer-attributes':['practice-role:engineer digit-7 enter digit-2 enter','View / Edit Attributes','engineer-controls'],
  'engineer-programmed-count':['practice-role:engineer digit-7 enter digit-2 enter digit-6 enter','Devices Programmed','engineer-attrs'],
  'engineer-last-init-count':['practice-role:engineer digit-7 enter digit-2 enter digit-7 enter','Devices in Last Init','engineer-attrs'],
  supervisor:['supervisor-demo','Supervisor menu',null],
  'user-display-reference':['practice-role:user','User menu',null],
  'user-display-test-label':['practice-role:user digit-2 enter','Test Display','user'],
  'test-display':['supervisor-demo digit-2 enter','Test Display','supervisor'],
  'set-clock':['supervisor-demo digit-5 enter','Set Time & Date','supervisor'],
  'find-device':['supervisor-demo digit-8 enter','Find Device','supervisor'],
  'test-modes':['supervisor-demo digit-6 enter','Test Modes','supervisor'],
  'silent-test':['supervisor-demo digit-6 enter digit-1 enter','FINDR · Silent Test practice','supervisor-tests'],
  'local-test':['supervisor-demo digit-6 enter digit-2 enter','FINDR · Local Audible Test practice','supervisor-tests'],
  'system-test':['supervisor-demo digit-6 enter digit-3 enter','FINDR · System Test practice','supervisor-tests'],
  'day-night-view-group':['supervisor-demo digit-7 enter','Day / Night Mode','supervisor'],
  'view-day-night-settings':['supervisor-demo digit-7 enter digit-4 enter','View Day / Night settings','day-night'],
  'view-logs':[duo,'View Logs','supervisor'],
  'current-warnings':[duo+' enter','Current Warnings','logs'],
  'current-faults':[duo+' down enter','Current Faults','logs'],
  'current-disablements':[duo+' down down enter','Current Disablements','logs'],
  'current-tests':[duo+' down down down enter','Current Tests','logs'],
  'by-device-type':[deviceTypes,'By Device Type','filters'],
  'multipoint-with-sounder':[deviceTypes+' digit-1 enter','Multipoint with sounder','device-types'],
  multipoint:[deviceTypes+' digit-2 enter','Multipoint','device-types'],
  'call-point-with-sounder':[deviceTypes+' digit-3 enter','Manual Call Point with sounder','device-types'],
  'manual-call-point':[deviceTypes+' digit-4 enter','Manual Call Point','device-types'],
  'sounders-strobes':[deviceTypes+' digit-5 enter','Sounders & Strobes','device-types'],
  'io-modules':[deviceTypes+' digit-6 enter','Input / Output Modules','device-types'],
  'conventional-zone-module':[deviceTypes+' digit-7 enter','Conventional Zone Module','device-types'],
  'by-loop-device':[events+' digit-4 enter','By Loop No – Device No','filters'],
  'by-date':[events+' digit-5 enter','By Date','filters'],
  'network-events':[network,'Network Events','filters'],
  'network-all':[network+' enter','Network Events · All Events','network'],
  'network-type':[network+' down enter','Network Events · By Event Type','network'],
  'network-panel':[network+' down down enter','Network Events · By Panel','network'],
  'network-date':[network+' down down down enter','Network Events · By Date','network'],
  'event-logs':[events,'Event Logs','logs'],
  'all-events':[events+' enter','All Events','filters'],
  'by-event-type':[types,'By Event Type','filters'],
  'user-action':[types+' enter','User Action','types'],
  'panel-event':[types+' down enter','Panel Event','types'],
  'fire-event':[types+' down down enter','Fire Event','types'],
  'fault-event':[types+' down down down enter','Fault Event','types'],
 },
};
export function reportFor(model,id){
 const group=reports[model];
 return group&&Object.hasOwn(group,id)?group[id]:null;
}
export function openReport(trainer,state,id){
 const entry=reportFor(trainer.menuMapId,id);
 if(!entry)return null;
 const [path,title]=entry;
 const result=path.split(' ').reduce((s,key)=>trainer.press(s,key),state);
 if(trainer.resolveReport)return trainer.resolveReport(id,result,title);
 const actual=trainer.view(result).title;
 // MxPro 5's existing operator fault report has a count-dependent heading.
 // Match only the actual fault-zone screen, including zero/one/many zones.
 if(trainer.menuMapId==='advanced-mxpro5'&&id==='faults')
  return result.screen==='faultZones'&&/^\d+ Zones? in Fault$/.test(actual)?result:null;
 return actual.startsWith(title)?result:null;
}

// Each group is exercised with the model's own key mapping. Entries with
// static labels, uncertain firmware, editors and protected actions stay out.
export const keypadChecks={
 'galaxy-dimension':{
  'log previous':'galaxy-22','zones next':'galaxy-21','status next':'galaxy-23',
  'walk-results next':'galaxy-31.1.1',walk:'galaxy-31.2.1.1 galaxy-31.2.2.1',
 },
 'texecom-premier-elite':{
  'log next':'util-log-1 um-log',log:'util-log-2 util-log-3','zones next':'arm-status',
 },
 'scantronic-ion':{
  'log next':'i-log-all-events i-log-mandatory-events user-v7-view-log',log:'i-log-non-mand-events',
  'zones next':'i-test-zone-resistances',walk:'i-walk-system u-test-walk-test',
 },
 'orisec-cp':{
  // INS008 p69. These are left/right positions, not separate submenus.
  filter:'logs-view-event-log-all-events logs-view-event-log-alarms logs-view-event-log-tampers logs-view-event-log-faults logs-view-event-log-open-close logs-view-event-log-tests logs-view-event-log-restore',
  'log next':'logs-view-event-log user-logs-view-event-log',
  log:'logs-view-mandatory-log logs-view-chime-log user-logs-view-mandatory-log user-logs-view-chime-log',
  'status next':'tests-view-inactive-zones tests-view-system-devices tests-wireless-status about user-tests-view-inactive-zones',
  'status right':'tests-view-module-status user-tests-view-module-status',
  'zones next':'tests-view-zone-status user-tests-view-zone-status',walk:'tests-walk-test-zones user-tests-walk-test-zones',
 },
 'menvier-mseries':{
  'log previous':'m-e2.8.1 m-u2.9.1',log:'m-e2.8.3 m-u2.9.3','zones next':'m-e2.1 m-e2.7.3.4 m-u2.1',
  'status next':'m-e2.7.3.3 m-e2.7.3.5 m-e2.7.3.6',walk:'m-u1.1.2',
 },
 'pyronix-enforcer':{
  'log area-d':'py-log-panel pm-log-panel',log:'py-log-access pm-log-access',
  'zones right':'py-diag-endstation-inputs',
 },
 'ade-accenta-optima':{
  'log next':'a-eC-lcd a-user1-log-lcd a-user2-log-lcd','status next':'a-e3-3',walk:'a-e0 a-user1-walk a-user2-walk',
 },
 'risco-lightsys2':{
  'log next':'r-u-log r-s-log', log:'r-u-alarm-memory r-s-alarm',
  'zones next':'r-u-zone-status r-s-zone-status r-s-resistance',walk:'r-u-walk-full r-s-walk-full',
 },
 'hkc-quantum70':{
  'log next':'h-e1.2.1 h-u-log h-m-log','status next':'h-e1.1 h-e1.3.4 h-e1.3.7 h-e1.3.8.1 h-e9.1 h-e9.7.1',
  walk:'h-e1.3.3 h-u-walk',
 },
};
// Selectors and sequential readouts use different return paths from a
// single menu item. Each group has an independent assertion in main-readouts.
export const readouts={
 'hkc-quantum70':{
  hBattery:'h-e1.3.8.2',
  openInputs:'h-open-zones h-open-tampers',
  radioTest:'h-e1.3.6.1 h-e1.3.6.2',
  radioStatus:'h-e1.3.1.1 h-e1.3.1.2 h-e1.3.1.3 h-e1.3.1.4 h-e1.3.1.6',
 },
 'risco-lightsys2':{
  rInfo:'r-u-level r-u-version r-u-serial r-u-panel-id r-s-version r-u-ip r-s-ip r-s-installer-info',
  rWireless:'r-s-diag-wireless-1142 r-s-diag-wireless-1143',
  trouble:'r-u-fault r-s-trouble',
  partition:'r-u-partition-status r-s-partition-status',
  quickWalk:'r-u-walk-quick r-s-walk-quick',
  singleIndicator:'r-u-sounder-test r-u-strobe-test r-s-siren r-s-strobe',
 },
 'ade-accenta-optima':{
  aTest:'a-e2',
  aLamps:'a-e2-o1 a-e2-o2 a-e2-o3 a-e2-o4 a-e2-o5',
  bells:'a-e1 a-user1-alarm a-user2-alarm',
  indicator:'a-e1-o1 a-e1-o2 a-e1-o3',
 },
 'orisec-cp':{
  userInactive:'user-tests-view-inactive-zones-over-15-minutes user-tests-view-inactive-zones-over-30-minutes user-tests-view-inactive-zones-over-1-hour user-tests-view-inactive-zones-over-12-hours user-tests-view-inactive-zones-over-1-day user-tests-view-inactive-zones-over-1-week user-tests-view-inactive-zones-over-1-month',
  inactive:'tests-view-inactive-zones-over-15-minutes tests-view-inactive-zones-over-30-minutes tests-view-inactive-zones-over-1-hour tests-view-inactive-zones-over-12-hours tests-view-inactive-zones-over-1-day tests-view-inactive-zones-over-1-week tests-view-inactive-zones-over-1-month',
  bells:'tests-test-bell-strobe user-tests-test-bell-strobe',
  indicator:'tests-test-bell-strobe-bell tests-test-bell-strobe-strobe tests-test-bell-strobe-speaker tests-test-bell-strobe-user-outputs tests-test-bell-strobe-bell-back-light',
 },
 'scantronic-ion':{
  iUser:'user-v7-outputs-on-off',
  iWarning:'ext-radio-sirens wired-sirens loudspeakers wired-keypads key-rkpz key-ras internal-sounders'.split(' ').map(id=>'i-test-sirens-sounders-'+id).join(' '),
  iOutputs:'radio wired plug-by expander'.split(' ').map(id=>'i-test-outputs-'+id+'-outputs').join(' '),
  areaWalk:'i-walk-partitions i-walk-expanders',
  selectWalk:'i-walk-zones',
  zoneMap:'i-about-zone-mapping-zone-numbers i-about-zone-mapping-zone-addresses',
  iAbout:'u-about-panel u-about-expanders u-about-keypads',
 },
 'texecom-premier-elite':{
  txEngineer:'util-bell-1 util-bell-2 util-bell-3 util-bell-4 util-bell-8 util-bell-9',
  txUser:'um-tests-1 um-tests-2 um-tests-3 um-tests-4 um-tests-5',
  zoneCircuit:'util-zone-status util-zone-status-1 util-zone-status-4',
  txSystem:'util-system-1 util-system-2 util-system-4',
  areaWalk:'util-walk um-walk',
 },
 'galaxy-dimension':{
  gOutput:'galaxy-32',
  gDiagnostic:'galaxy-61.1.2 galaxy-61.1.3 galaxy-61.1.4 galaxy-61.1.5 galaxy-61.1.6 galaxy-61.1.7 galaxy-61.1.8',
  gMux:'galaxy-61.1.6.mux',
  gSupply:Array.from({length:7},(_,i)=>'galaxy-61.1.4.display'+(i+1)).join(' '),
  gSaved:Array.from({length:7},(_,i)=>'galaxy-61.2.1.'+(i+2)).join(' '),
  gWhen:Array.from({length:9},(_,i)=>'galaxy-61.2.2.'+(i+1)).join(' '),
  gRecord:'galaxy-61.2.3',
  system:Array.from({length:14},(_,i)=>'galaxy-23.field'+i).join(' '),
  selectWalk:'galaxy-31.2.1.2 galaxy-31.2.2.2',
  walkHistory:'galaxy-31.1.2',
  quick:'galaxy-quick.3 galaxy-quick.4',
 },
 'menvier-mseries':{
  mManager:'m-u1.1.1 m-u1.1.3 m-u1.1.4',
  mPanel:'m-e2.7.2.1',
  mBanks:'m-e2.7.2.2 m-e2.7.2.3',
  mEquipment:'m-e2.7.2.4',
  mRevision:'m-e2.7.3.1',
  power:'m-power-1 m-power-2 m-power-3 m-power-4 m-power-5 m-power-6 m-power-7',
  inputs:'m-system-input-1 m-system-input-2 m-system-input-3 m-system-input-4 m-system-input-5',
  fuses:'m-fuse-1 m-fuse-2 m-fuse-3 m-fuse-4',
  instruments:'m-e2.7.3.9 m-e2.7.6',
 },
 'pyronix-enforcer':{
  wireless:'py-diag-wireless-inputs py-diag-input-signal py-diag-bell-signal py-diag-station-signal py-diag-input-battery py-diag-bell-battery py-diag-station-battery',
  wired:'py-diag-zem-inputs py-diag-tablet-ip',
  supply:'py-diag-volts-panel py-diag-volts-zem py-diag-volts-output py-diag-volts-keypad py-diag-volts-reader',
  comms:'py-diag-wi-fi-strength py-diag-wi-fi-ip-address py-diag-wi-fi-subnet-mask py-diag-wi-fi-router-address py-diag-pstn-line-status py-diag-app-status py-diag-arc-status py-diag-last-app-contact py-diag-last-polled-cloud py-diag-last-polled-arc',
  ethernet:'py-diag-lan-ip-address py-diag-lan-subnet-mask py-diag-lan-gateway',
  cellular:'py-diag-gprs-signal',
  firmware:'py-software-panel-software py-software-hub-software py-software-internal-wi-fi py-software-modem-software',
  detector:'py-test-walk pm-walk pu-walk',
 },
};
// These routes have a directory replay, map replay and a model-specific
// result and exit check in tests/main-keypad-routes.test.mjs.
export const keypadRoutes={
 'galaxy-dimension':{navigation:'galaxy-20'},
 'texecom-premier-elite':{navigation:'util-log util-system'},
 'scantronic-ion':{navigation:'i-log u-about'},
 'orisec-cp':{navigation:'user-logs user-tests tests'},
 'risco-lightsys2':{navigation:'r-u-view r-u-info'},
 'hkc-quantum70':{navigation:'h-e1 h-e1.3 h-e1.3.8'},
 'menvier-mseries':{
  navigation:'m-e2 m-u1 m-u2 m-e2.7 m-e2.7.1 m-e2.7.2 m-e2.7.3 m-e2.7.4 m-e2.7.5 m-e2.8 m-u1.1 m-u2.9',
  mClock:'m-e2.2 m-e2.2.1 m-e2.2.2 m-u2.2 m-u2.2.1 m-u2.2.2',
  mChime:'m-u1.5 m-u2.5',
 },
 'ade-accenta-optima':{
  chimeZones:'a-day a-day-chime a-day-chime-z1 a-day-chime-z2 a-day-chime-z3 a-day-chime-z4 a-day-chime-z5 a-day-chime-z6 a-day-chime-z7 a-day-chime-z8',
  navigation:'a-eC a-user1-log a-user2-log',
  adeClock:'a-e4 a-e4-time a-e4-date a-user1-clock a-user1-clock-time a-user1-clock-date a-user2-clock a-user2-clock-time a-user2-clock-date',
 },
 'pyronix-enforcer':{
  tones:'py-tests py-test-sounds py-test-sounds-v-chime py-test-sounds-v-chime-follow py-test-sounds-v-exit py-test-sounds-v-exit-fault py-test-sounds-v-entry py-test-sounds-v-tech-fault py-test-sounds-v-tamper py-test-sounds-v-alarm py-test-sounds-v-pa py-test-sounds-v-fire pm-sounds pm-sounds-none',
  load:'py-test-battery',
  indicators:'py-test-siren pm-siren pu-siren',
  functions:'py-test-outputs',
  histories:'py-logs pm-logs pu-logs',
  navigation:'py-diagnostics py-diag-wireless py-diag-wired py-diag-wired-inputs py-diag-comms py-diag-tablets py-diag-psus py-software',
  wifi:'py-comms-wifi-signal pm-wifi-signal',
 },
};
// These report screens are replayed in tests/keypad-diagnostics.test.mjs.
// Their positions and test switches are not extra menu destinations.
export const keypadDiagnostics={
 'risco-lightsys2':{
  system:'r-s-diagnostics r-s-diag-main r-s-diag-ip r-s-diag-gsm r-s-diag-keypad',
  readings:'r-s-diag-main-1144 r-s-diag-main-1145 r-s-diag-ip-1139 r-s-diag-ip-1140 r-s-diag-ip-1141 r-s-diag-gsm-1136 r-s-diag-gsm-1137 r-s-diag-gsm-1138',
  controls:'r-u-chime r-u-keypad-chime r-u-partition-chime r-e2.1.2.4.3'},
 'hkc-quantum70':{bells:'h-e1.3.9 h-u-bell',controls:'h-u-chime h-e8.6.6 h-e8.6.7 h-e3.3'},
 'scantronic-ion':{hardware:ionReportIds.join(' ')},
 'menvier-mseries':{print:'m-e2.8.2 m-e2.8.4 m-u2.9.2 m-u2.9.4'},
 'galaxy-dimension':{doors:'galaxy-25 galaxy-25.1 galaxy-25.2 galaxy-25.3 galaxy-25.4'},
 'texecom-premier-elite':{network:'util-rkp util-exp'},
 'pyronix-enforcer':{radio:'py-diag-frequency py-diag-channel py-diag-frequency-status py-diag-first-sf'},
};
// Dedicated keypad call-outs covered in tests/keypad-callouts.test.mjs.
const calloutRoutes={
 'texecom-premier-elite':{confirm:'util-confirm util-confirm-1 util-confirm-2 util-confirm-3'},
 'galaxy-dimension':{standby:'galaxy-51.36 galaxy-51.37'}
};
export const keypadIds=id=>[calloutRoutes[id],keypadChecks[id],readouts[id],keypadRoutes[id],keypadDiagnostics[id]].flatMap(part=>Object.values(part||{})).flatMap(group=>group.split(' '));
const checked=new Map(Object.keys(keypadChecks).map(id=>[id,new Set(keypadIds(id))]));
export const checkedKeypad=(id,node)=>checked.get(id)?.has(node)===true;

// These routes use existing standalone hint engines, never a course.
export const guidedReports={
 'gent-vigilon':'safe-select-device enable-device disable-device enable-zone disable-zone edit-device edit-io edit-zone edit-local edit-custom save info history active info-events info-status-reference diag-fault diag-disable diag-warning diag-histfire diag-test diag-card-status view-zone view-device view-io view-local view-map test-eng zone-test-mode zone-test-on zone-test-off clock printer',
 'gent-nano':'day-night zones sectors other-alarms loop-repair clock user user-system weekly-menu user-loop engineering engineering-system versions logs-active logs-disablement view-disablement firmware site-data view-fire view-fault view-test view-historic logs logs-fire logs-fault logs-test logs-historic display-test weekly-start-stop loop-map device-details channels loop-status',
 xfp:'network comms-mode panel-number loop-learn find-new assign day-night dst sounder-mode earth root1 root2 root3 commissioning engineer fire-events fault-events disabled-events fitted test-events lamps alarm-counter history versions psu event-log database current test-device test-outputs test-sounders test-relays walk-test monitor blink disablements disable-zones disable-devices disable-sounders disable-relays disable-outputs disable-fault disable-delays time-date',
 twinflex:'root panel-details peripheral pb-config time-date events-fires events-faults events-disables pb-baud pb-rate events-warnings test-lcd test-leds test-buzzer log-all log-fire log-fault log-panel software events tests test-controls test-keyboard test-zones test-zone-silent test-zone-audible test-zone-system logs enable-disable disable-remote disable-sounders disable-delays disable-zone activate-outputs activate-fire-relay activate-fault-relay activate-monitored-1 activate-monitored-2 test-inputs test-input-prog-1 test-input-prog-2 test-input-monitored',
 minerva:'main status status-point status-input status-output isolate isolate-point isolate-input isolate-output time event-log view-print service maintenance configuration change-text accept status-point-loop status-point-rbus status-point-local status-input-loop status-input-rbus status-input-local status-output-loop status-output-rbus status-output-local status-zone isolate-point-loop isolate-point-rbus isolate-point-local isolate-input-loop isolate-input-rbus isolate-input-local isolate-output-loop isolate-output-rbus isolate-output-local isolate-zone-detectors isolate-zone-callpoints isolate-zone-alarm-inputs isolate-zone-sounders isolate-zone-controls isolate-zone-extinguish isolate-all-extinguish isolate-all-fault-signalling isolate-all-alarm-signalling isolate-all-sounders time-set time-season event-view event-print event-filter isolated-points untested point-values faults loop-counters loop-details loop-scan walk-test alarm-count maintenance-request battery project versions menu-points text-point text-zone text-sector text-panel text-info lamp-test',
};
const faultSamples={
 'indications-fire':'fire-zone-1','indications-power':'normal','indications-fault':'zone-fault',
 'indications-power-fault':'power-fault','indications-sounder-fault':'sounder-fault',
 'indications-test':'test-zone-sample',
};
export const indicatorSamples={
 'c-tec-cfp-standard':{...faultSamples,'indications-accessed':'access-sample','indications-general-disablement':'disabled-zone','indications-remote-output':'fire-zone-1','indications-repeater-fault':'repeater-fault-sample'},
 'kentec-sigma-cp':{...faultSamples,'indications-disablement':'disabled-zone','indications-buzzer-silenced':'zone-fault'},
};
export const conventionalOperations={
 'c-tec-cfp-standard':{'operations-lamp-test':'TOGGLE','operations-fault':'BUZZER','operations-alarm':'ALARM','operations-access':'ACCESS'},
 'kentec-sigma-cp':{'operations-zone-test':'ZONE_TEST','operations-lamps':'LAMP_TEST','operations-fault':'BUZZER','operations-alarm':'ALARM','operations-access':'ACCESS'},
};
const sharedControls={
 'front-controls-buzzer':'BUZZER','front-controls-keyswitch':'KEYSWITCH',
 'front-controls-sounders':'SOUNDERS','front-controls-reset':'RESET',
};
export const conventionalControlKeys={
 'c-tec-cfp-standard':{...sharedControls,'front-controls-toggle':'TOGGLE'},
 'kentec-sigma-cp':{...sharedControls,'front-controls-lamp-test':'LAMP_TEST'},
};
export const frontControls=Object.fromEntries(Object.entries(conventionalControlKeys).map(([id,keys])=>[id,Object.keys(keys)]));
// Each experimental shortcut names an exact guide on this model's fresh
// standalone screen. Never infer a guide from a similar label or list index.
// The tests replay these paths on the matching model and its rendered controls.
export const labGuidePaths={
 'ems-firecell-radio-hub-rev3':{
  'point-fault':'push push push push',
  'point-signal':'push push push next next next push',
  'point-battery':'push push push next next push',
  'point-id':'push push push prev prev push',
  'unit-fault':'push prev prev prev push prev push next push push',
  'unit-signal':'push prev prev prev push prev push next push next push',
  'assignment':'push prev push next push push',
  'batteries':'push prev push next next push',
  'signals':'push prev push next next next push',
  'path':'push prev push next next next next next next push push',
  'point-wait':'push push push next next next next push',
  'unit-wait':'push prev prev prev push prev push next push next next push'
 },
 'kentec-syncro-as':{
  'test-zones':'menu down down right right right enter',
  'restore-test':'menu down down right down right',
  'disable-zones':'menu right right',
  'restore-iso':'menu right up right',
  'disable-point':'menu right down right',
  "by-loop": "menu down right right right",
  "contamination": "menu up up right",
  "event-log": "menu up right down down right",
  "loop-data-test": "menu up right up right right right"
},
 'morley-ias-zx5se':{
  "view-log": "shift 7 2",
  "view-faults": "shift 7 3",
  "view-devices": "shift 7 1 1 0 0 2",
  "view-system": "shift 7 6",
  "view-disabled-zones": "shift 7 5 1",
  "test-zones": "shift 2 3 no 3 enter 3 enter",
  "test-led": "shift 2 1"
},
 'galaxy-flex-v3':{
  "flex-20": "2 0 ent",
  "flex-21": "2 1 ent",
  "flex-22": "2 2 ent",
  "flex-23": "2 3 ent",
  "flex-30": "3 0 ent",
  "flex-31": "3 1 ent",
  "flex-31.2": "3 1 ent 2 ent",
  "flex-31.2.1": "3 1 ent 2 ent 1 ent",
  "flex-31.2.1.1": "3 1 ent 2 ent 1 ent 1 ent",
  "flex-31.2.1.2": "3 1 ent 2 ent 1 ent 2 ent",
  "flex-31.2.2": "3 1 ent 2 ent 2 ent",
  "flex-31.2.2.1": "3 1 ent 2 ent 2 ent 1 ent",
  "flex-31.2.2.2": "3 1 ent 2 ent 2 ent 2 ent",
  "flex-60": "6 0 ent",
  "flex-61": "6 1 ent",
  "flex-61.1": "6 1 ent 1 ent",
  "flex-61.1.3": "6 1 ent 1 ent 3 ent",
  "flex-61.1.4": "6 1 ent 1 ent 4 ent",
  "flex-61.1.7": "6 1 ent 1 ent 7 ent",
  "flex-61.1.9": "6 1 ent 1 ent 9 ent",
  "flex-61.1.12": "6 1 ent 1 ent 1 2 ent",
  "flex-61.1.12.1": "6 1 ent 1 ent 1 2 ent 1 ent",
  "flex-61.1.12.2": "6 1 ent 1 ent 1 2 ent 2 ent",
  "flex-61.2": "6 1 ent 2 ent",
  "flex-61.2.1": "6 1 ent 2 ent 1 ent",
  "flex-61.2.1.7": "6 1 ent 2 ent 1 ent 7 ent",
  "flex-61.2.1.9": "6 1 ent 2 ent 1 ent 9 ent",
  "flex-61.2.2": "6 1 ent 2 ent 2 ent",
  "flex-61.2.2.2": "6 1 ent 2 ent 2 ent 2 ent",
  "flex-61.2.2.5": "6 1 ent 2 ent 2 ent 5 ent",
  "flex-61.2.2.6": "6 1 ent 2 ent 2 ent 6 ent",
  "flex-61.3": "6 1 ent 3 ent",
  "flex-61.3.1": "6 1 ent 3 ent 1 ent",
  "flex-61.3.2": "6 1 ent 3 ent 2 ent",
  "flex-61.3.3": "6 1 ent 3 ent 3 ent",
  "flex-61.4": "6 1 ent 4 ent"
},
 'global-fire-junior-v4':{
  "values": "demo-service enter enter",
  "sounder-choice": "demo-service enter down enter",
  "test-zones": "demo-service enter up enter"
},

 'cast-zfp':{'eng-loop-break':'demo-loop-open engineering find-loop-break break-loop-1 break-go','eng-walk':'practice-engineer engineering walk-test','eng-clear-test':'practice-engineer engineering walk-test zone-1 fixture-1 back clear-tests','lamps': 'menu lamp-test', 'alarm-counter': 'menu counter'},
 'simplex-4100es':{'ip-info': 'menu system-info ip-info', 'ip-gateway': 'menu system-info ip-gateway', 'software-revisions': 'menu system-info software-revisions'},
 'eaton-cf3000':{'faults': 'faults-tab', 'pre-alarm': 'pre-alarm-tab', 'active-fires': 'fires-tab'},
 'fire-lite-es-200x':{'zones-installed': 'enter digit-1 digit-2 digit-1', 'timers': 'enter digit-1 down digit-2'},
 'kentec-taktis':{'device-details': 'view-devices sel-101 more', 'event-log': 'event-log', 'panel-tests': 'panel-tests', 'board-firmware': 'system-info more-info', 'alarm-counter': 'system-info more-info more-info', 'event-detail': 'event-log event-kind:Fault event-detail:e1'},
 'ziton-zp3':{'archives': 'menu digit-1 digit-2 digit-3', 'point-status': 'menu digit-1 digit-2 digit-1', 'version': 'menu digit-1 digit-2 digit-2'},
 'morley-dx-connexion':{'zone-test': 'select digit-5 digit-1 digit-4', 'led-test': 'select digit-5 digit-1 digit-1', 'faults': 'select two', 'disabled-overview': 'select three', 'log': 'select digit-5 digit-4 two', 'device-detail': 'select digit-5 digit-4 digit-1 select', 'disabled': 'select digit-5 digit-4 digit-4', 'alarm-count': 'select digit-5 digit-4 digit-6', 'voltages': 'select digit-5 digit-4 digit-7', 'system-info': 'select digit-5 digit-4 digit-8'},
 'protec-6500':{'history-faults': 'main-menu main-history types type-2 today accept', 'history-date': 'main-menu main-history types date', 'all-fires': 'main-menu main-history all-fires', 'all-non-fires': 'main-menu main-history all-non-fires', 'device-detail': 'main-menu main-system device-detail card-1 loop-1 device-001', 'algo-data': 'main-menu main-system device-detail card-1 loop-1 device-021 algo-data', 'panel-summary': 'main-menu main-system panel-summary', 'firmware-report': 'main-menu main-settings software-versions software-panel-1', 'service-info': 'access-preview service-info'},
 'notifier-id3000':{'walk': 'change-tabs digit-1 digit-1', 'event-log': 'change-tabs digit-3 digit-3', 'lamp': 'change-tabs digit-1 digit-3', 'alarm-count': 'change-tabs digit-5', 'device-list': 'change-tabs digit-3 digit-1 digit-1 select right'},
 'c-tec-cast-xfp':{'lamps': 'menu down down accept', 'count': 'menu down down down accept'},
 'notifier-inspire-e10-history':{'event-detail': 'menu event-history filter-fault event-706', 'loop-module': 'menu system-information loop-module'},
 'ampac-firefinder-plus-en54':{'fault': 'digit-1', 'alarm': 'digit-0', 'system': 'digit-3'},
 'radionics-d7024-history':{'history': 'history'},
 'kentec-sigma-cpa':{'lamp-test': 'lamp-test'},
 'tynetec-advent-xt2-manager':{'event-log': 'event-log'},
 'autocall-4007es-trouble-log':{'trouble-log': 'menu trouble-log'},
 'gamewell-fci-7100-log':{'display-log': 'menu 6 1', 'info': 'menu 7'},
 'hkc-securewave-10270-touch':{'user-log': 'yes', 'walk-test': 'next yes'},
 'paxton10-video-playback':{'timeline': 'seek-motion', 'playback': 'seek-motion toggle-play'},
 'aiphone-gt-dmb-n':{'unit-list': 'up', 'number-lookup': 'digit-2 digit-0 digit-5'},
 'videx-6256':{'call-tone': 'volume-high volume-medium'},
 'came-bpt-xts-7ip':{'call-register': 'calls', 'video-recording': 'recordings', 'preview': 'calls play-sample'},
 'silent-knight-6808-legacy':{'event-history': 'enter 3', 'about-panel': 'enter 8 1', 'ethernet-info': 'enter 8 5'},
 'edwards-est3-3-lcd':{'details': 'next details'},
 'cygnus-smartnet-sn-cie20-a':{'faults': 'tab-faults', 'other-events': 'tab-other', 'on-test': 'tab-on-test'},
 'scantronic-9851':{'log': 'five', 'timestamp': 'five timestamp', 'walk-test': 'nine'},
 'menvier-ts510':{'walk-test': 'digit-2'},
 'menvier-ts690':{'walk-test': 'ent two', 'view-circuits': 'ent ent one', 'view-log': 'ent ent nine', 'print-system-log': 'ent ent seven zero zero two ent'},
 'pyronix-sterling-10':{'walk-test': 'func down func'},
 'ade-accenta-gen4-lcd':{'lcd-log': 'prog chime 1'},
 'risco-agility-4':{'system-status': 'older', 'event-log': 'back newer enter', 'walk-test': 'back enter enter enter'},
 'protec-6100':{'zone-options': 'enter right right right right enter down down', 'general-log': 'enter left left enter', 'faults': 'enter enter', 'disablements': 'enter right enter', 'fire-log': 'enter left left left enter', 'alarm-count': 'enter left left left left enter', 'clock': 'enter left left left left left enter', 'lamp-test': 'enter right right right enter'},
 'esser-iq8control-m':{'info': 'f1 f4', 'same-priority-messages': 'down f1 right'},
 'kilsen-kfp-af2':{'faults': 'f1 down down press', 'alarms': 'f1 press', 'conditions': 'f1 down down down press'},
 'siemens-fc361-za':{'faults': 'menu right down right', 'counter': 'menu down right'},
 'ge-vigilant-vs2-history':{'all': 'menu enter enter enter enter', 'alarm': 'menu enter enter down enter enter', 'all-devices': 'menu enter down down enter enter enter'},
 'faraday-mpc6000-history':{'history': 'm4 m4 m4 m2', 'lamp-test': 'm4 m4 m4 m1'},
 'fenwalnet-8000-ml-versions':{'cpu': '7 1', 'battery-charge': '6 3'},
 'ventcroft-firetrax-p8-lamps':{'lamp-test': 'test-lamps'},
 'napco-firelink-event-history':{'history': 'history', 'full': 'history full'},
 'comelit-ipnvr125a':{'device-log': 'device-log', 'stream': 'stream', 'hdd': 'storage'},
 'dedicated-micros-digital-sprite-2':{'review': 'play play', 'frame': 'play pause forward'},
 'honeywell-hrde4x4':{'timeline': 'search down sel', 'minute': 'search down sel sel sel', 'preview': 'search down sel sel sel sel', 'event-list': 'search sel sel sel sel', 'go-to': 'search down down sel', 'go-first': 'search down down down sel', 'go-last': 'search down down down down sel', 'log': 'search down down down down down sel sel'},
 'samsung-svr960c':{'thumbnail': 'search open-thumbnail', 'results': 'search open-thumbnail search', 'select': 'search open-thumbnail search enter', 'time': 'search open-time', 'time-play': 'search open-time search', 'calendar': 'search open-calendar', 'event': 'search open-event', 'event-results': 'search open-event search'},
 'entrotec-apex-type23':{'call': '2 7 call', 'cancel': '2 7 call cancel'},
 'bell-system-bellagio':{'call': 'digit-2 digit-7 bell', 'reception': 'reception'},
 'comelit-ultra-ut9270-directory':{'results': 'letter-R letter-O'},
 'aritech-ats1110a-log':{'all': 'menu 3 1', 'record': 'menu 3 1 enter', 'mandatory': 'menu 3 2', 'non-mandatory': 'menu 3 3', 'installer': 'menu 3 4', 'access': 'menu 3 5', 'dialer': 'menu 3 6'},
 'dmp-xr550int-7872-events':{'last': 'carousel-down events select lst', 'first': 'carousel-down events select frst'},
 'qolsys-iq-panel-2-plus-messages':{'alerts': 'open-center alerts', 'messages': 'open-center messages'},
 'ademco-accord-led-log':{'log': '0'},
 'castle-care-tech-1600-log':{'log': '3 0 hash', 'time-date': '3 0 hash 0'},
 'abacus-72-lcd-log':{'log': '3 1', 'view': '3 1 yes'},
 'honeywell-l5000-messages':{'message': 'messages', 'play': 'messages sample-0 play'},
 'tdsi-gardis-archived-events':{'get': 'archive get'},
 'tyco-minerva-mzx125':{'scroll': 'up', 'category': 'f5'},
 'lynteck-nexus-8-log':{'log': 'yes'},
 'paradox-esprit-646-troubles':{'tbl': 'tbl', 'current': 'tbl 2nd'},
 'axis-a1001':{'event-log':'event-log','alarm-log':'alarm-log'},
 'salto-space-cu4000-audit':{audit:'audit-trail',source:'audit-trail filter-source',operation:'audit-trail filter-operation',advanced:'audit-trail advanced',when:'audit-trail advanced edit-when'},
 'cdvi-atrium-a22-events':{detailed:'events detailed-view',details:'events detailed-view event-104 inspect'},
 'mircom-fx-2000-ds':{trouble:'trouble-queue',alarm:'alarm-queue',supervisory:'sup-queue'},
 'potter-pfc-6006':{history:'enter one down'},
 'ajax-hub-2-jeweller':{hub:'devices hub'},
 'bosch-avenar-8000':{history:'diagnostics history all','module-status':'diagnostics modules by-number slot-1 module-status',passport:'diagnostics passport'},
 'advanced-axis-en':{'operator-walk':'menu down enter enter','operator-view':'menu enter'},
 'protec-6300':{
  'walk-test':'menu previous previous select previous select',
  'history-detail':'menu previous previous select select select select',
  analogue:'menu previous previous select next select',
  faults:'menu select',disablements:'menu next select',clock:'menu next next select',
  'view-text':'menu previous previous select next next select',
  'isolate-address':'menu previous select select','isolate-zone':'menu previous select next select',
 },
 'notifier-id2000':{'set-clock':'digit-3','test-zone':'digit-0 digit-0','lamp-test':'digit-0 digit-2',events:'select select down select','alarm-count':'digit-5',sensor:'digit-2 digit-0 digit-0 digit-0 select up select select'},
 'eaton-xdetect-event-log':{'view-log':'event-log view-log','filter-fault':'event-log view-log filter-fault','filter-test':'event-log view-log filter-test','system-details':'data-menu system-details',weekly:'tests weekly confirm','led-test':'tests led-test confirm'},
 'fireclass-fc501':{
  'view-walk-test':'key-2 key-4','view-devices-in-test':'key-2 key-7','view-current-faults':'key-2 key-5',
  devices:'key-1 key-2 enter enter',log:'key-3',firmware:'key-1 key-9',zones:'key-1 key-3',outputs:'key-1 key-4',
  network:'key-1 key-5',communicator:'key-1 key-6',options:'key-1 key-7',loop:'key-1 key-1',panel:'key-1 key-0',faults:'key-3 key-5'
 },
 'dahua-nvr2108hs-8p-s3':{
  search:'maintenance log search',details:'maintenance log search row-d4 details',disk:'maintenance system-info disk',
  record:'maintenance system-info record',bps:'maintenance system-info bps',version:'maintenance system-info version',
  playback:'playback',calendar:'playback channel-2 date-15','record-type':'playback record-type-all record-type-motion'
 },
 'hikvision-ids7208hqhi-k2-4s':{playback:'playback',timeline:'playback clip-0',camera:'playback toggle-channel:2 clip-0','play-pause':'playback clip-0 toggle-play',toolbar:'playback clip-0 faster','custom-result-playback':'playback custom-search search result:1-0','custom-results':'playback custom-search search result:1-0 back'},
 'axis-s3008-mk-ii':{playback:'playback',timeline:'playback next','recording-controls':'playback next toggle',cameras:'cameras camera-office','stream-details':'cameras camera-office context stream-details',calendar:'cameras camera-office playback date-15'},
};
export function labGuidePath(model,node){
 if(!Object.hasOwn(labGuidePaths,model)||!Object.hasOwn(labGuidePaths[model],node))return null;
 return labGuidePaths[model][node];
}
export function verifiedPath(family,node){
 if(!family||!node?.sourceRefs?.length||(node.simulationStatus&&node.simulationStatus!=='implemented'))return null;
 const {id,route}=family;
 if(family.kind==='test-lab')return node.simulationStatus==='implemented'&&labGuidePath(id,node.id)?route+'/guide/'+node.id:null;
 // Conventional maps describe the physical fascia as references. Only
 // explicitly exercised controls may link through to the highlighted key.
 if(Object.hasOwn(indicatorSamples[id]||{},node.id)&&node.simulationStatus==='implemented')return route+'/indication/'+node.id;
 if(Object.hasOwn(conventionalOperations[id]||{},node.id)&&node.simulationStatus==='implemented')return route+'/indication/'+node.id;
 if(frontControls[id]?.includes(node.id)&&node.simulationStatus==='implemented')return route+'/control/'+node.id;
 // The two documented factory Quick Menu slots are aliases to real readers.
 const boundReference=id==='galaxy-dimension'&&['galaxy-quick.3','galaxy-quick.4'].includes(node.id)
   ||id==='hkc-quantum70'&&(node.id==='h-e1.3.8.2'||keypadDiagnostics[id].bells.split(' ').includes(node.id))
   ||id==='risco-lightsys2'&&(readouts[id].rWireless.split(' ').includes(node.id)||keypadDiagnostics[id].readings.split(' ').includes(node.id));
 if(node.kind==='reference'&&!boundReference)return null;
 if(checkedKeypad(id,node.id))return route+'/'+encodeURIComponent(node.id);
 if(reportFor(id,node.id))return route+'/menu/'+node.id;
 // Reuse the existing coach's documented device selection, without launching a lesson.
 if(id==='gent-vigilon'&&node.id==='path-set-up-set-up-device-safe-105a696a'&&node.hintsRoute==='#gent/coach/gent-safe-address')return route+'/sample/safe-select-device';
 // Two indexed references lead to the same Zone Test selection.
 if(id==='gent-vigilon'&&node.id==='path-test-eng-test-test-6d04dff4')return null;
 const target=node.hintsRoute?.split('/').at(-1);
 return guidedReports[id]?.split(' ').includes(target)&&node.hintsRoute===route+'/guided/'+target?route+'/sample/'+target:null;
}
export function mainStatus(family,node){
 if(!family)return '';
 if(family.kind==='test-lab')return verifiedPath(family,node)?'Playable · experimental guide':'';
 if(verifiedPath(family,node))return 'Playable · fictional panel';
 if(node.simulationStatus==='conflict')return 'Source conflict';
 if(node.simulationStatus==='version-limited')return 'Other version reference';
 if(node.simulationStatus==='conditional')return 'Configuration dependent';
 if(node.kind==='reference'||node.simulationStatus==='reference-only')return 'Reference only';
 return 'Mapped · playback unverified';
}

// One in-memory return target per normal click from a documented sample entry.
// Deep links/new tabs fall back to the model map, not a different session.
let pendingSampleOrigin=null;
export function rememberSampleOrigin(family,node){
 const launch=verifiedPath(family,node);
 pendingSampleOrigin=launch?.includes('/sample/')?{launch,back:'#menus/'+encodeURIComponent(family.id)+'/'+encodeURIComponent(node.id)}:null;
}
export function takeSampleOrigin(launch,familyId){
 const origin=pendingSampleOrigin;
 pendingSampleOrigin=null;
 return origin?.launch===launch?origin.back:'#menus/'+encodeURIComponent(familyId);
}
