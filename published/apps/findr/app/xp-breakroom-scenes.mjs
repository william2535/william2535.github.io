const ITEMS=[
 ['chocolate-muffin','Chocolate Muffin',32,'🧁','A bite of chocolate muffin','Nothing left but crumbs.','bite','snack'],
 ['blueberry-scone','Blueberry Scone',24,'🫐','Break a blueberry scone','Save a few crumbs for the birds.','break','snack'],
 ['cheese-toastie','Cheese Toastie',40,'🥪','Pull apart a cheese toastie','That cheese stretch was worth it.','pull','snack'],
 ['sausage-roll','Sausage Roll',30,'🥐','A bite of sausage roll','Flaky pastry everywhere.','bite','snack'],
 ['iced-doughnut','Iced Doughnut',28,'🍩','A bite of pink iced doughnut','One pink sprinkle survived.','bite','snack'],
 ['crisps','Salt & Vinegar Crisps',20,'🥔','Open a packet of crisps','A little crinkle at the bottom.','crinkle','snack'],
 ['buttered-toast','Buttered Toast',19,'🍞','A bite of buttered toast','Corner-first. A sound choice.','bite','snack'],
 ['apple','Granny Smith',18,'🍏','A bite of green apple','Properly sharp.','bite','snack'],
 ['banana','Banana',19,'🍌','Peel a banana','Quick pit stop.','peel','snack'],
 ['milk-choc','Chocolate Bar',26,'🍫','Snap a bar of milk chocolate','A clean break this time.','break','snack'],
 ['jelly-sweets','Jelly Sweets',23,'🍬','Tip out a few jelly sweets','Colour-coded, naturally.','tip','snack'],
 ['builders-tea','Builder’s Tea',20,'🫖','Sip a mug of builder’s tea','Brew break done.','sip','drink'],
 ['flat-white','Flat White',34,'☕','Sip a flat white','Foam moustache optional.','sip','drink'],
 ['orange-can','Orange Fizz',26,'🥤','Crack open a can of orange fizz','That’s your fizzy fix.','fizz','drink'],
 ['water-flask','Cold Water Flask',13,'💧','Drink from a water flask','Refilled and ready.','sip','drink'],
 ['choc-shake','Chocolate Shake',35,'🥤','Sip a chocolate shake','A little left in the straw.','straw','drink'],
 ['green-slush','Lime Slush',37,'🧊','Sip a lime slush','Brain freeze incoming.','straw','drink'],
 ['dispo-vape','Dispo Vape',31,'🌫️','Fictional vape animation','Simulation over.','mist','prop'],
 ['hand-warmer','Pocket Hand Warmer',21,'🔥','Click a pocket hand warmer','Gloves can wait.','heat','prop'],
 ['fidget-cube','Fidget Cube',28,'🎲','Twist a desk fidget cube','Click-click. Back to it.','spin','prop'],
];
export const BREAK_SCENES=Object.freeze(Object.fromEntries(ITEMS.map(([id,name,cost,icon,action,end,motion,area])=>[id,Object.freeze({name,cost,icon,action,end,motion,area})])));

const bites=(name,shape)=>`<g fill="url(#br-accent)" stroke="#281b18" stroke-width="4" stroke-linejoin="round">${shape}</g>`;
const dots=(x,y,col='#502b20')=>`<g fill="${col}"><circle cx="${x}" cy="${y}" r="4"/><circle cx="${x+24}" cy="${y-13}" r="3"/><circle cx="${x-13}" cy="${y+12}" r="3"/><circle cx="${x+40}" cy="${y+2}" r="4"/></g>`;
const shadedMug=(drink,decor)=>`<path d="M137 65q53-8 39 34-8 18-34 14" fill="none" stroke="url(#br-accent)" stroke-width="12"/><path d="M65 62h89l-10 62q-2 17-16 18H91q-13 0-16-18Z" fill="url(#br-accent)" stroke="#172429" stroke-width="3"/><ellipse cx="109" cy="62" rx="44" ry="12" fill="${drink}" stroke="#d8d4c1" stroke-width="3"/>${decor}`;
const carryCup=(top,liquid,straw)=>`<path d="M${straw} 23l-14 55" stroke="#e9e5c9" stroke-width="6" stroke-linecap="round"/><path d="M71 65h79l-14 72H87Z" fill="${liquid}" stroke="#20252f" stroke-width="3"/><ellipse cx="110" cy="65" rx="40" ry="9" fill="${top}" stroke="#dfe7e8" stroke-width="3"/><path d="M89 83l9 38m39-43-4 19" stroke="#fff9e5" opacity=".45" stroke-width="4" fill="none"/>`;
const ART={
 'chocolate-muffin':['#cf8048','#673312',bites('', '<path d="M64 90h92l-14 50H80z" fill="#8c4b29"/><path d="M82 101l7 33m5-34 5 34m9-35 2 36m10-35-1 35m14-36-4 35m14-36-6 35" fill="none" stroke="#f3b76c" stroke-width="2"/><path d="M60 89c-14-8-4-29 9-33 7-17 26-23 41-17 17-10 35 0 39 14 18 4 27 24 15 35-10 9-23-4-31 4-12 10-20-5-31 0-18 9-25-6-42-3Z"/>') + dots(83,58,'#25140b')],
 'blueberry-scone':['#e0a454','#974b36',bites('', '<path d="M49 104Q58 72 95 53q31-18 75 29l10 19-14 27H69Z"/><path d="M58 107q37 6 113-7" fill="none" stroke="#f0db99" stroke-width="3"/>')+dots(83,84,'#585983')],
 'cheese-toastie':['#e99c42','#9d4d21','<path d="M55 101 89 55q5-8 12 0l66 47z" fill="#9a5d27" stroke="#4c2215" stroke-width="3"/><path d="m57 100 28-35q8-10 19 0l61 36Z" fill="#f1bb68"/><path d="M62 103h99l-13 9-23-2-13 27-9-27-25 3z" fill="#ffcd42"/><path d="M53 114h116l-11 17H63Z" fill="url(#br-accent)" stroke="#4c2215" stroke-width="3"/>'],
 'sausage-roll':['#f2ae58','#945025','<path d="M83 61h76c36 0 38 67 2 67H69c-34 0-38-67 14-67Z" fill="url(#br-accent)" stroke="#4f311c" stroke-width="3"/><ellipse cx="75" cy="94" rx="28" ry="34" fill="#cc853c" stroke="#f7bb72" stroke-width="5"/><ellipse cx="75" cy="94" rx="17" ry="24" fill="#944836"/><path d="m107 72 16 15m10-16 17 15m-25 22 17 12" stroke="#fbd38b" stroke-width="3" fill="none"/>'],
 'iced-doughnut':['#f780b7','#98315d','<path d="M158 94a48 44 0 1 1-96 0 48 44 0 1 1 96 0Zm-32 0a16 14 0 1 0-32 0 16 14 0 1 0 32 0Z" fill="#cb823b" fill-rule="evenodd"/><path d="M157 88a47 39 0 1 1-94 0 47 39 0 1 1 94 0Zm-31 3a16 13 0 1 0-32 0 16 13 0 1 0 32 0Z" fill="url(#br-accent)" fill-rule="evenodd"/><path d="m80 66 7 3m39-9 4 6m16 21 2 5m-67 20 5-5m45 14 4-5" stroke="#fae797" stroke-width="3" stroke-linecap="round"/>'],
 crisps:['#aacd45','#466b1f','<path d="M63 47h95l-5 17 9 68-13 9H69l-10-12 8-64z" fill="url(#br-accent)" stroke="#456735" stroke-width="3"/><path d="M67 57h86m-86 70h86" stroke="#ebec9a" stroke-width="3" stroke-dasharray="3 2"/><ellipse cx="111" cy="93" rx="24" ry="16" fill="#ead77a" transform="rotate(-27 111 93)"/><path d="M88 104q18-26 43-17" fill="none" stroke="#f4e5a9" stroke-width="5"/>'],
 'buttered-toast':['#dfa65c','#97613a','<path d="M66 79q-20-12 5-32 40-22 75-1 26 14 9 34v50q0 8-10 8H79q-13 0-13-11z" fill="#9c5a30" stroke="#5e351c" stroke-width="4"/><path d="M75 76q-15-11 6-23 33-17 60 0 17 11 6 24v46q0 8-8 8H84q-9 0-9-8z" fill="url(#br-accent)"/><path d="m88 86 47-8 8 26-48 9Z" fill="#f4d548" transform="rotate(-11 110 94)"/>'],
 apple:['#c0e861','#4b821e','<path d="M114 63q-3-18 6-29" fill="none" stroke="#76502b" stroke-width="5" stroke-linecap="round"/><path d="M120 50q8-19 30-13-11 17-30 13" fill="#70a646"/><path d="M112 66Q74 41 64 78c-10 33 21 68 43 62l6-2 7 2c18 4 41-22 44-51 2-33-30-45-52-23Z" fill="url(#br-accent)" stroke="#406620" stroke-width="3"/><path d="M79 92q-1-16 12-20" fill="none" stroke="#e3ff99" stroke-width="6" stroke-linecap="round"/>'],
 banana:['#f5dc54','#ac751e','<path d="M59 62q25 62 90 32 19-10 26-35l9 2q-3 32-31 51-62 36-102-33l-3-14z" fill="url(#br-accent)" stroke="#916829" stroke-width="3"/><path d="M60 75q32 60 95 22" fill="none" stroke="#fff1a1" stroke-width="4"/><path d="m169 65 5-16 10 2 1 10" fill="#77613a"/>'],
 'milk-choc':['#ad6c45','#543024','<g transform="rotate(-12 111 92)"><rect x="73" y="36" width="76" height="110" rx="8" fill="url(#br-accent)" stroke="#45261c" stroke-width="4"/><path d="M80 70h62m-62 35h62m-32-60v93" stroke="#613c31" stroke-width="4"/><path d="M80 60V45h23m13 14V45h25m-61 50V80h23m13 16V80h24" stroke="#d6946d" opacity=".6" fill="none" stroke-width="3"/></g>'],
 'jelly-sweets':['#e3a1dd','#6450b9','<g transform="rotate(-9 110 95)"><path d="M60 62h101l-8 17 5 52H64l6-52Z" fill="url(#br-accent)" stroke="#675496" stroke-width="3"/><path d="M66 68h89m-84 55h80" stroke="#f2c6f3" stroke-width="3" stroke-dasharray="4 3"/><rect x="78" y="83" width="63" height="27" rx="8" fill="#ffe6fb"/><circle cx="90" cy="96" r="6" fill="#f75276"/><circle cx="108" cy="96" r="6" fill="#7dbc5c"/><circle cx="126" cy="96" r="6" fill="#f1a836"/></g>'],
 'builders-tea':['#4199ae','#1c4d72',shadedMug('#b57343','<path d="M89 98h42m-42 6h42" stroke="#a8dfec" stroke-width="3"/><g fill="none" stroke="#f7ead4" stroke-width="2" opacity=".5"><path d="M99 54q-9-10 0-19t0-14m18 33q-9-10 0-19t0-14"/></g>')],
 'flat-white':['#e9c5a2','#a85c46',shadedMug('#e9ac72','<path d="M109 69c-25-5-19-18-4-13 18-10 35 4 4 13Z" fill="#fff0d5"/><path d="M93 91h33" stroke="#c88870" stroke-width="3"/>')],
 'orange-can':['#ff9e43','#cc4b22','<rect x="77" y="52" width="70" height="84" rx="12" fill="url(#br-accent)" stroke="#bd5229" stroke-width="3"/><ellipse cx="112" cy="53" rx="29" ry="8" fill="#bcc8d1" stroke="#f6f7ec" stroke-width="3"/><path d="M110 52h14" stroke="#3a4248" stroke-width="4" stroke-linecap="round"/><path d="M78 110q36-39 68-37" fill="none" stroke="#ffe9a1" stroke-width="7"/><path d="M89 72v30" stroke="#fbe2bc" opacity=".6" stroke-width="4"/>'],
 'water-flask':['#6fc9f4','#126887','<path d="M91 65V48h42v17q20 6 20 20v42q0 13-13 13H84q-13 0-13-13V85q0-14 20-20Z" fill="url(#br-accent)" stroke="#15374e" stroke-width="3"/><rect x="87" y="40" width="51" height="16" rx="5" fill="#162d44"/><path d="M73 112q26-11 78 4v11q0 12-11 12H84q-11 0-11-12Z" fill="#a1eeff" opacity=".56"/><path d="M83 82v33" stroke="#bcf4ff" stroke-width="4"/>'],
 'choc-shake':['#e5b291','#835144',carryCup('#f2d0ad','#93604c',137)],
 'green-slush':['#b9f576','#4d971f',carryCup('#e1f897','#70be46',123)+'<path d="m96 80 4 5 5-5 6 6 7-6 6 5" fill="none" stroke="#d9ffae" stroke-width="3"/>'],
 'dispo-vape':['#8f98ad','#424c62','<g transform="rotate(-26 118 102)"><rect x="99" y="65" width="33" height="69" rx="10" fill="url(#br-accent)" stroke="#263140" stroke-width="3"/><path d="M105 66V53q0-6 5-6h12q6 0 6 6v13" fill="#394051"/><path d="M106 78v31" stroke="#cbd2df" opacity=".6" stroke-width="3"/></g>'],
 'hand-warmer':['#ffae73','#952848','<rect x="68" y="61" width="85" height="74" rx="22" transform="rotate(-10 110 93)" fill="url(#br-accent)" stroke="#632948" stroke-width="3"/><circle cx="121" cy="103" r="10" fill="#ebc5ab" opacity=".7"/><path d="M89 109q-7-10 0-18t0-18m14 32q-7-10 0-18t0-18" stroke="#fee9d3" stroke-width="2" fill="none"/>'],
 'fidget-cube':['#79aaf2','#7046a1','<path d="m72 73 42-25 43 24-43 24z" fill="#d0daf6" stroke="#28334e" stroke-width="3"/><path d="M72 73v42l42 26V96z" fill="#7388c7" stroke="#28334e" stroke-width="3"/><path d="M114 96v45l43-26V72z" fill="url(#br-accent)" stroke="#28334e" stroke-width="3"/><circle cx="114" cy="73" r="6" fill="#616e9b"/><ellipse cx="95" cy="103" rx="4" ry="7" fill="#e8e2fa"/><ellipse cx="138" cy="107" rx="4" ry="7" fill="#cdd8f5"/>']
};

const fx = {
 bite:'<g class="br-fx br-crumb" fill="#efba7d"><circle cx="129" cy="65" r="4"/><circle cx="148" cy="57" r="3"/><circle cx="159" cy="71" r="3"/><circle cx="141" cy="78" r="4"/></g>',
 break:'<g class="br-fx br-crack" fill="none" stroke="#ffe1a1" stroke-width="3"><path d="m126 53 10 13-2 9 11 10m3-32 5-12m6 23 10-5"/></g>',
 pull:'<path class="br-fx br-cheese" d="M103 83q4 63 13 29t12-5q4 18 14 16" fill="none" stroke="#ffda62" stroke-width="5" stroke-linecap="round"/>',
 crinkle:'<g class="br-fx br-crack" fill="none" stroke="#dcef94" stroke-width="3"><path d="m57 53-7-8m118 7 9-10m-5 25 12-2m-125 0-12-2"/></g>',
 peel:'<g class="br-fx br-peel"><path d="M55 66q26 76 78 33-21 52-76 37-35-13-36-38 8 2 13 6 12 14 30 18z" fill="#f9d64e" stroke="#ad7a24" stroke-width="3"/></g>',
 tip:'<g class="br-fx br-candy"><ellipse cx="155" cy="68" rx="6" ry="4" fill="#ff8dab"/><ellipse cx="168" cy="81" rx="7" ry="5" fill="#f8ad59"/><ellipse cx="176" cy="60" rx="5" ry="4" fill="#aaed81"/></g>',
 sip:'<g class="br-fx br-steam" fill="none" stroke="#edf1df" stroke-width="3" stroke-linecap="round"><path d="M92 47q-8-10 0-17t0-12m16 27q-8-10 0-17t0-12m16 27q-8-10 0-17t0-12"/></g>',
 fizz:'<g class="br-fx br-bubbles" fill="none" stroke="#ffe1a5" stroke-width="2"><circle cx="119" cy="36" r="4"/><circle cx="127" cy="24" r="3"/><circle cx="113" cy="17" r="3"/><circle cx="133" cy="43" r="3"/></g>',
 straw:'<g class="br-fx br-bubbles" fill="#f7f0b6"><circle cx="100" cy="97" r="2"/><circle cx="112" cy="113" r="4"/><circle cx="124" cy="91" r="3"/><circle cx="126" cy="118" r="2"/></g>',
 mist:'<g class="br-fx br-steam" filter="url(#br-blur)" fill="#a6bcce"><ellipse cx="100" cy="37" rx="24" ry="15"/><ellipse cx="122" cy="23" rx="30" ry="19"/><ellipse cx="142" cy="32" rx="25" ry="14"/></g>',
 heat:'<g class="br-fx br-steam" fill="none" stroke="#ffd4a7" stroke-width="3"><path d="M78 64q-12-12 0-25t0-16m24 35q-12-12 0-25t0-16m24 33q-12-12 0-25t0-16"/></g>',
 spin:'<g class="br-fx br-crack" fill="none" stroke="#bbcbff" stroke-width="2"><path d="M62 72q-25 26 9 45m91-52q26 16 7 45m0 0 1-11m-1 11 10-2"/></g>',
};
const sceneBackdrop = {
 snack:'<path d="M0 180h420v100H0z" fill="#30252b"/><path d="M0 198 420 192m0 34L0 245" stroke="#594039" stroke-width="2"/><ellipse cx="206" cy="205" rx="100" ry="25" fill="#493c46"/><ellipse cx="206" cy="205" rx="89" ry="17" fill="#635259" stroke="#9d7580" opacity=".8"/>',
 drink:'<path d="M0 184h420v96H0z" fill="#2b2c3c"/><path d="M0 207h420m0 28H0" stroke="#3b4155" stroke-width="3"/><rect x="140" y="188" width="129" height="31" rx="5" fill="#4a3343" transform="rotate(4 204 203)"/><path d="M144 207l122 7" stroke="#926776" stroke-width="2"/>',
 prop:'<path d="M0 179h420v101H0z" fill="#2a3242"/><path d="M48 202h313v64H48Z" fill="#24343b" stroke="#36535a" stroke-width="2"/><path d="M61 216h289m-289 15h289m-289 15h289m-272-34v43m30-43v43m30-43v43m30-43v43m30-43v43m30-43v43m30-43v43m30-43v43m30-43v43m30-43v43" stroke="#6a9da6" opacity=".18"/>',
};
const arm='<path d="M101 211 126 165l11-31q4-13 13-19 13-12 23-9 8 2 9 10l22-5q14-3 17 7 2 7-5 10l-20 8-12 15-8 26-13 37Z" fill="#ba7c67" stroke="#663e3b" stroke-width="4"/><path d="M138 147q13-10 21-9m-20 18 15-7" stroke="#e0a58f" stroke-width="3" fill="none"/><path d="m98 207 15-37 70 20-13 38z" fill="#35434a" stroke="#20262c" stroke-width="5"/><path d="m111 179 67 20" stroke="#8ca66d" stroke-width="3"/>';
export function renderBreakScene(id){
 if(!Object.hasOwn(BREAK_SCENES,id))return '';
 const item=BREAK_SCENES[id], [light,dark,art]=ART[id];
 return '<div class="findr-shop__scene br-scene" data-shop-scene="'+id+'" data-br-motion="'+item.motion+'" role="img" aria-label="'+item.action+'">'+
 '<svg class="br-set" viewBox="0 0 420 280" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="br-wall" x2="0" y2="1"><stop stop-color="#182234"/><stop offset="1" stop-color="#304455"/></linearGradient><radialGradient id="br-window"><stop stop-color="#5d7b91"/><stop offset="1" stop-color="#313e53"/></radialGradient></defs><rect width="420" height="280" fill="url(#br-wall)"/><path d="M10 20h140v129H10z" fill="#1b2431" stroke="#151d2c" stroke-width="7"/><path d="M18 28h124v113H18z" fill="url(#br-window)"/><path d="M18 106q57-16 124-6v41H18z" fill="#4c5564"/><path d="M80 25v118M13 81h134" stroke="#202937" stroke-width="6"/><path d="M252 47h140v75H252z" fill="#1b2532" stroke="#485663" stroke-width="3"/><path d="M264 59h116v8H264z" fill="#ba9370"/><path d="M269 79h81m-81 10h69m-69 10h84" stroke="#75818a" stroke-width="2" opacity=".7"/><path d="M0 155h420" stroke="#51606c" stroke-width="2"/>'+sceneBackdrop[item.area]+'</svg>'+
 '<span class="br-scene-name">'+item.name+'<small>FINDR · VIRTUAL BREAK ROOM</small></span>'+
 '<svg class="br-prop" viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="br-accent" x2=".5" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><filter id="br-blur"><feGaussianBlur stdDeviation="5"/></filter></defs><g class="br-actor">'+arm+'<g class="br-object">'+art+'</g>'+fx[item.motion]+'</g></svg></div><button type="button" class="findr-shop__back" data-shop-back>Back to shop</button>';
}

