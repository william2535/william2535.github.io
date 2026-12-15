const guide='https://www.lowvoltageinstaller.com/sites/default/files/2023-11/FenwalNet_8000-ML_Installation_Operation_Manual.pdf';
const screens={
 list:{title:'List',lines:['List','6: Voltages','7: List Versions','Read-only practice selection'],mark:1},
 versions:{title:'List Versions',lines:['LIST VERSIONS','1: MAIN CPU','2: CPC','4: CONTROL MODULES'],mark:1},
 volts:{title:'Voltages',lines:['Voltages','3: Battery Charge'],mark:1},
 chargePick:{title:'Battery Charge',lines:['Voltages','3: Battery Charge ↵','Enter to view sample values'],mark:1},
 battery:{title:'Battery Data',lines:['Battery Data · Sample','OCBV: 25.80 V','BCC: 0.38 A','BCV: 27.20 V'],mark:0},
 cpc:{title:'CPC',lines:['CPC','CPC App Version: 0.5.0','CPC Boot Version: 0.6.0','EXAMPLE VALUES'],mark:0},
 modules:{title:'Control Modules',lines:['CONTROL MODULES','1: MAIN DISPLAY'],mark:1},
 cpu:{title:'Main CPU',lines:['Main CPU','Main CPU App Version: 0.1.0','Main CPU Boot Version: 0.2.0','EXAMPLE VALUES'],mark:0},
 display:{title:'Main Display',lines:['Main Display','Main Display App Version: 0.3.0','Main Display Boot Version: 0.4.0','EXAMPLE VALUES'],mark:0},
};
const initialState=()=>({screen:'list'});
const transitions={
 list:{'6':'volts','7':'versions'},volts:{'3':'chargePick',back:'list'},chargePick:{enter:'battery',back:'volts'},battery:{back:'volts'},
 versions:{'1':'cpu','2':'cpc','4':'modules',back:'list'},modules:{'1':'display',back:'versions'},cpu:{back:'versions'},cpc:{back:'versions'},display:{back:'modules'}
};
const press=(s,key)=>Object.hasOwn(transitions[s.screen],key)?{screen:transitions[s.screen][key]}:s;
const view=s=>({...s,...screens[s.screen],note:'A branch of the List menu has been opened for practice. Battery supervision is assumed for this fictional exercise. Values are illustrative, not pass/fail thresholds. No real logins, system changes or live controls.'});
export const trainer={
 id:'fenwalnet-8000-ml-versions',menuMapId:'fenwalnet-8000-ml-versions',title:'FenwalNET 8000-ML',category:'Fire',packId:'fenwal-fire',
 fascia:'fenwalnet-8000-ml-versions',image:'fenwal-fenwalnet-8000-ml.webp',illustration:'fenwalnet-8000-ml-training.svg',
 source:{title:'Kidde-Fenwal FenwalNET 8000-ML IOM · 06-237041-001',url:guide},
 scope:'Read and compare the example application and boot version numbers for the Main CPU, CPC and Main Display, or view the sample battery voltage and current report. The safe List branch is already open.',
 controls:[...['1','2','3','4','6','7'].map(id=>({id,label:id})),{id:'back',label:'Backspace'},{id:'enter',label:'Enter'}],
 workflows:[{label:'Compare application and boot versions',description:'Press 7 for List Versions and 1 for Main CPU. Use Backspace to return, then 4 for Control Modules and 1 for Main Display.',pdfPage:113,sourceUrl:guide+'#page=113'},
 {label:'Read CPC versions',description:'Open List Versions with 7, then choose CPC with 2 to compare fictional application and boot versions.',pdfPage:113,sourceUrl:guide+'#page=113'},
 {label:'View battery voltage and charge current',description:'Choose 6 for Voltages, then 3 for Battery Charge and press Enter. Read the three example values. This is a report, not a battery test.',pdfPage:113,sourceUrl:guide+'#page=113'},
 ],
 initialState,press,view,
};
