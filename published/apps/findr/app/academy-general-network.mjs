// One fictional, offline commissioning job. The marks in the teaching copy
// identify visible diagram parts. Only plain text reaches the learner or voice.
function lesson({tutor,captions,answers,tip,...fields}){
 const plan={intro:[],views:[[],[]],replies:[[],[],[]],hint:[]};
 const parse=(text,cues)=>text.replace(/\[([a-zA-Z/]+)\|([^\]]+)\]/g,(_,target,phrase)=>{
  cues.push([target,phrase]);
  return phrase;
 });
 return {...fields,plan,tutor:parse(tutor,plan.intro),tip:parse(tip,plan.hint),
  captions:captions.map((s,i)=>parse(s,plan.views[i])),
  answers:answers.map(([option,reply],i)=>[option,parse(reply,plan.replies[i])])};
}
const mint='#93f5d8',gold='#ffda77',white='#f1f7ff',ink='#102136',blue='#99d6ff',red='#ffad98';
const part=(id,svg)=>`<g data-ag-part="${id}">${svg}</g>`;
const box=(x,y,w,h,fill,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const txt=(x,y,text,fill=white,size=14)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" font-weight="740">${text}</text>`;
const line=(path,color=mint,width=3)=>`<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot=(x,y,r,col)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const screen=(title,rows)=>box(6,5,308,138,'#14263a',10)+part('heading',txt(160,26,title,blue,14))+
 rows.map(([id,left,right,tint=mint],i)=>{
  const y=35+i*34;
  return box(14,y,292,29,'#203951',6)+txt(79,y+20,left,white,13)+part(id,txt(221,y+20,right,tint,14));
 }).join('');
const chip=(id,x,y,w,label,tint=mint)=>part(id,box(x,y,w,26,tint)+txt(x+w/2,y+18,label,ink,13));
const icons={
 camera:line('M-4 6V14H-20M-20 9V19',blue,4)+box(-23,-10,36,18,white)+box(13,-8,7,14,blue,2)+dot(4,-1,3,ink),
 recorder:box(-29,-13,58,29,blue)+box(-25,-9,50,20,ink,3)+line('M-18 -4H17',white,2)+dot(-17,5,2,mint)+dot(-9,5,2,gold),
 switch:box(-30,-12,60,25,white)+[-22,-10,2,14].map(x=>box(x,-5,9,11,ink,1)+box(x+2,-3,5,2,'#61ddab',1)).join(''),
 router:line('M-21 5V-15M21 5V-15',blue)+box(-28,0,56,15,white)+line('M-12 7H12M-8 3L-12 7L-8 11M8 3L12 7L8 11',ink,2),
 offline:box(-13,-19,26,39,white)+box(-10,-14,20,26,ink)+dot(0,16,2,ink)+line('M-5 -6L5 4M5 -6L-5 4',red,2),
 phone:box(-13,-19,26,39,white)+box(-10,-14,20,26,ink)+dot(0,16,2,ink)+line('M-5 0L-1 4L6 -5',mint,2)
};
function chain(title,items,broken=false){
 const rail=line('M54 57H156',mint,4)+(broken?line('M160 57H194M222 57H268',red,4)+line('M202 51L214 63M202 63L214 51',red):line('M164 57H268',gold,4));
 return part('heading',txt(160,19,title,blue,14))+rail+
 items.map(([id,icon,label,note],i)=>{
  const x=54+i*106;
  return part(id,dot(x,57,32,'#223b55')+`<g transform="translate(${x} 57)">${icons[icon]}</g>`+txt(x,108,label,white,14)+txt(x,130,note,[mint,blue,broken?red:gold][i],13));
 }).join('');
}
function octets(camera){
 const nums=[192,168,40,camera?21:10];
 return part('heading',txt(160,23,camera?'NEW CAMERA · IPv4':'RECORDER · IPv4',white,14))+
 nums.map((n,i)=>part(['one','two','three','host'][i],box(10+79*i,39,62,42,i===3?gold:mint,8)+txt(41+79*i,68,n,ink,23))+(i===3?'':dot(80+79*i,70,3,white))).join('')+
 part('prefix',line('M12 90V97H228V90')+txt(120,120,'Network on this /24',mint,14))+
 part('device',line('M248 90V97H307V90',gold)+txt(278,120,'Host',gold,14));
}
function subnet(upper){
 const base=upper?128:0, start=upper?162:10;
 return part('heading',txt(160,21,'192.168.40.'+base+'/25',white,18))+
 box(10,32,300,26,'#314d66')+box(start,32,148,26,mint)+
 txt(84,50,'.0 to .127',upper?white:ink)+txt(236,50,'.128 to .255',upper?ink:white)+
 part('mask',txt(160,80,'Mask 255.255.255.128',blue,14))+
 chip('lower',7,92,77,'.'+base,red)+chip('hosts',89,92,142,'.'+(base+1)+' to .'+(base+126))+chip('upper',236,92,77,'.'+(base+127),red)+
 txt(45,136,'Network',white,13)+txt(160,136,'Host range',white,13)+txt(274,136,'Broadcast',white,13);
}
function loadBar(full){
 const width=full?270:45;
 return part('heading',txt(160,23,full?'4 MAIN STREAMS':'4 VIEWING STREAMS',blue))+
 part('rates',txt(160,52,full?'4 × 3 = 12 Mbit/s':'4 × 0.5 = 2 Mbit/s',white,20))+
 box(22,72,276,22,'#375268')+part('load',box(22,72,width,22,full?red:mint))+
 part('limit',line('M202 65V106',gold,3)+txt(202,129,'8 Mbit/s available',gold,14));
}

export const networkCourse={
 title:'CCTV networking',site:'Calder Works',
 scope:'Plan the gate camera on this fictional network. Use the drawings only. Agree real addresses, access and changes with the network owner.',
 refs:[
  ['https://www.rfc-editor.org/rfc/rfc1918.html','RFC 1918 · Private IPv4 addresses','Section 3 lists the address blocks reserved for private networks.'],
  ['https://learn.microsoft.com/troubleshoot/windows-client/networking/tcpip-addressing-and-subnetting','Microsoft · IP addressing and subnets','Worked examples of network bits, host ranges and gateways.'],
  ['https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/quickstart-install-configure-dhcp-server','Microsoft · DHCP','Scopes, exclusions, DNS options and reservations.'],
  ['https://support.reolink.com/articles/19263541602201-How-to-Change-Local-Network-Settings-for-Reolink-NVR-New-UI/','Reolink · Two recorder networks','One example of separate camera and site interfaces. Check the actual model and operating mode.'],
  ['https://help.axis.com/download/um_s2208_t10134965_2412.pdf#page=33','Axis · Switch power','Power budget and individual port information for a recording appliance.'],
  ['https://help.axis.com/en-us/axis-os-hardening-guide','Axis · Network protection','Segmentation, restricted access and avoiding internet exposure.'],
  ['https://www.ncsc.gov.uk/sites/default/files/2026-03/Mitigating-malware-and-ransomware-attacks.pdf#page=5','NCSC · Remote access','VPN and multi-factor authentication for remote access.'],
  ['https://help.axis.com/en-us/troubleshooting-network','Axis · Network troubleshooting','Traffic, bandwidth and video quality across local and wide area networks.']
 ],
 steps:[
  lesson({
   tab:'Paths',title:'Will the gate still record?',
   tutor:'Welcome to Calder Works. Follow the new [camera/first|yard gate camera] along its cable to the [bridge/first|switch], then on to the [store|network video recorder], or NVR. That journey stays on our local area network, the LAN. A [second|viewer at another site] needs a link between networks. That’s where the wide area network, or WAN, comes in.',
   picture:'gatePath',views:['Local video','Remote view'],
   art:[chain('LAN · ON SITE',[['camera','camera','Gate','Camera'],['bridge','switch','Switch','Site LAN'],['store','recorder','NVR','Recording']]),
    chain('WAN · LINK DOWN',[['store','recorder','NVR','Recording'],['router','router','Router','Site edge'],['viewer','offline','Off site','Unavailable']],true)],
   captions:['The [camera|camera] sends video through the [bridge|switch] to local [store|storage].','The [router|router] has lost its wide area link. The [viewer|phone] has no picture. The [store|recorder] still has local video.'],
   ask:'Only the wide area link fails here. What should still work?',
   answers:[
    ['Viewing over the failed link','The [second/viewer|remote viewer] depends on that link. Trace the shorter journey.'],
    ['Recording at the works','Exactly. The [store|recorder] receives video over the working local network.'],
    ['Nothing until the internet returns','The [bridge/first|switch] still carries the camera traffic locally.']
   ],correct:1,
   tip:'Trace [first|local recording] and [second|remote viewing] as two separate journeys.',
   reference:'Axis · Network connections',
   takeaway:'A LAN connects nearby equipment. A WAN connects networks across locations, sometimes over private links. Check where the footage is stored before predicting what an outage will affect.'
  }),
  lesson({
   tab:'IPv4',title:'Read the four numbers',
   tutor:'An IP address tells a network where to deliver data. Read the recorder address from left to right. [one|One nine two], [two|one six eight], [three|forty], [host|ten]. Each group, called an octet, holds eight bits. Its value runs from zero to two hundred and fifty five.',
   picture:'gateOctets',views:['Recorder','Gate camera'],art:[octets(false),octets(true)],
   captions:['On this site, the [prefix|first three groups] identify the network. The [host|last group] identifies the recorder interface.','The [prefix|network part] stays the same. The camera address ends in [host|twenty one].'],
   ask:'Why can’t we give the camera the recorder’s address?',
   answers:[
    ['Two devices would claim one address on this LAN','Right. The [host|host number] must be unique here. A duplicate can send traffic to the wrong device.'],
    ['Every camera must have a different first group','They share this [prefix|network prefix]. It’s the device part that needs to differ.'],
    ['A camera address must end in zero','Zero identifies this whole subnet. Look at the assigned [host|host number].']
   ],correct:0,
   tip:'Read the [prefix|network part] first, then check the [host|individual address].',
   reference:'RFC 1918 · Private addressing',
   takeaway:'IPv4 has 32 bits. This private address is for internal use. Another customer can use the same range independently, but overlapping ranges cause trouble if the sites later connect.'
  }),
  lesson({
   tab:'Mask',title:'What does the slash mean?',
   tutor:'The [prefix/first|slash twenty four] tells us how many bits identify this network. That leaves eight bits for the host. The same mask written in dotted decimal is [mask/first|255.255.255.0]. Compare the camera with the [peer/first|recorder]. Their first three groups match.',
   picture:'gateMask',views:['Mask','Address book'],
   art:[screen('GATE · 192.168.40.21',[['prefix','Prefix','/24'],['mask','Subnet mask','255.255.255.0',gold],['peer','Recorder','192.168.40.10']]),
    screen('192.168.40.0/24',[['network','Network','192.168.40.0',gold],['hosts','Host range','.1 to .254'],['broadcast','Broadcast','192.168.40.255',gold]])],
   captions:['Both devices use the [mask|same mask]. The [peer/first|recorder] is local to the camera.','Set aside the [network|network] and [broadcast|broadcast] addresses. That leaves [hosts|254 host addresses], including any used by routers.'],
   ask:'Which address belongs to a different network with this mask?',
   answers:[
    ['192.168.40.15','The [prefix/heading|first three groups] still match. That address is local, though it could already be taken.'],
    ['192.168.40.200','Two hundred is inside the [second/hosts|host range].'],
    ['192.168.41.15','Exactly. Forty one changes the third group, inside the [prefix/heading|network prefix].']
   ],correct:2,
   tip:'Use the [mask/heading|mask] to decide which bits must match.',
   reference:'Microsoft · Subnet masks',
   takeaway:'Eight host bits give 256 combinations. On this ordinary subnet, subtract two for network and broadcast. A usable address still needs an allocation in the site plan.'
  }),
  lesson({
   tab:'Split',title:'Can the last number split a site?',
   tutor:'Try a separate design exercise. Change the prefix to slash twenty five on paper. The [mask|mask] now takes one extra bit. That splits the old range into two blocks of 128. The first starts at [lower|zero]. The [second|second block] starts at 128.',
   picture:'gateSplit',views:['Lower half','Upper half'],art:[subnet(false),subnet(true)],
   captions:['The first [hosts|host range] ends at 126. Number 127 is its [upper|broadcast].','Number 128 names the [lower|second network]. Hosts run from [hosts|129 to 254]. The [upper|broadcast] is 255.'],
   ask:'With both on /25, can a recorder ending in 10 reach a camera ending in 150 directly?',
   answers:[
    ['Yes, the first three numbers match','The [mask|extra bit] now matters. Check which half contains each device.'],
    ['No, they need a permitted route between subnets','Correct. Ten belongs to the [first|lower half] and 150 to the [second|upper half].'],
    ['Yes, because 150 is a usable host','It’s usable in the [second|upper half]. The recorder sits in the other half.']
   ],correct:1,
   tip:'Find the [lower|block start] and [upper|end] before picking a [hosts|host].',
   reference:'Microsoft · Subnetting',
   takeaway:'For this mask, subtract 128 from 256 to get the block size. Seven host bits give 128 addresses per block and 126 usable hosts. Calder Works keeps its original /24.'
  }),
  lesson({
   tab:'DHCP',title:'Choose an address that will stick',
   tutor:'Back at the gate, IT has assigned [newip/first|192.168.40.21] to the new camera. That’s a static address we enter on the device. The [pool/first|DHCP pool] supplies temporary leases to other devices. A [second|reservation] can give a DHCP client the same address each time.',
   picture:'gatePool',views:['Site plan','Reservation'],
   art:[screen('192.168.40.0/24 · SITE PLAN',[['used','Existing unit','.20'],['newip','Yard gate','.21 · assigned',gold],['pool','DHCP pool','.100 to .199',blue]]),
    screen('EXAMPLE · DHCP SERVER',[['client','Client','Office display'],['mac','MAC ending','4E-02',gold],['reserved','Reserved IP','192.168.40.120']])],
   captions:['The [used|old camera] keeps its address. The new one sits outside the [pool|dynamic pool].','The server matches the display’s [mac|hardware address], called a MAC address, to its [reserved|reserved lease]. The [client|display] stays in automatic mode.'],
   ask:'Which plan follows the instructions for the new camera?',
   answers:[
    ['Set .120 manually because it looks free','The [second/reserved|reservation] assigns that address to the display. A device might be switched off.'],
    ['Reuse .20 because both cameras cover the gate','That belongs to the [used/first|existing camera]. Sharing it creates a conflict.'],
    ['Use the assigned static .21 and update the records','Yes. The [newip/first|approved address] sits outside the dynamic pool and has a named owner.']
   ],correct:2,
   tip:'Check the [first|allocation] and the [pool/second|DHCP records] before using an address.',
   reference:'Microsoft · DHCP reservations',
   takeaway:'DHCP can supply an address, mask, gateway and DNS settings. A reservation lives on the server. A static setting lives on the device. Confirm exclusions with IT before assigning static addresses.'
  }),
  lesson({
   tab:'Power',title:'The new port has no power',
   tutor:'Power over Ethernet, or PoE, can carry power and data on one cable. Our switch has a [budget/first|sixty watt budget]. Other ports have [used/first|fifty watts] allocated. The gate camera asks for [need/first|fifteen watts] at the switch. Can the spare port take it?',
   picture:'gatePower',views:['Power budget','Port detail'],
   art:[screen('SWITCH · POWER ALLOCATIONS',[['budget','Total budget','60 W'],['used','Allocated','50 W',gold],['need','Gate request','15 W',blue]]),
    screen('PORT 6 · GATE',[['port','Port limit','30 W'],['free','Switch spare','10 W',gold],['status','Power','Denied',red]])],
   captions:['Subtract the [used|allocated power] from the [budget|total]. Compare what’s left with the [need|request].','The [port|port limit] is high enough, but the switch has only [free|ten watts free]. It has [status|refused power].'],
   ask:'What should happen before changing any IP settings?',
   answers:[
    ['Arrange enough compatible PoE capacity','Exactly. The [need/second|camera request] exceeds the [first/free|remaining budget] by five watts.'],
    ['Change the camera address to make it start','An address won’t resolve a [second/status|power refusal].'],
    ['Assume the empty port has thirty watts spare','The [second/port|port rating] doesn’t guarantee that much power is available across the switch.']
   ],correct:0,
   tip:'Check [second/port|port capability], [budget/free|switch budget] and [need/first|camera demand].',
   reference:'Axis · Switch power budget',
   takeaway:'Use compatible equipment and allow for worst case demand, including heaters and infrared lighting. Confirm power and a data link separately. A powered camera can still be on the wrong network.'
  }),
  lesson({
   tab:'Ports',title:'Which socket did you use?',
   tutor:'The power issue is sorted. Trace the [camera|yard camera] through the [bridge|external switch] to the [store|LAN socket] on our recorder. Now compare a [second|camera plugged straight into the recorder]. On this model the built-in camera sockets lead to a separate network.',
   picture:'gateSockets',views:['External switch','Built-in PoE'],
   art:[chain('SITE LAN · 192.168.40.0/24',[['camera','camera','Yard gate','.21'],['bridge','switch','Switch','Port 6'],['store','recorder','NVR LAN','.10']]),
    chain('CAMERA LAN · 10.1.1.0/24',[['camera','camera','Stores','10.1.1.2'],['bridge','switch','Built-in PoE','Port 1'],['store','recorder','NVR side','10.1.1.1']])],
   captions:['The [camera|yard gate] uses the [store|site side] of the recorder. Both addresses begin with 192.168.40.','The [camera|stores camera] uses a [bridge|built-in port]. Its address starts with 10, like the [store|internal interface].'],
   ask:'The yard camera stays on the external switch. Which network should its address come from?',
   answers:[
    ['The network used by the stores camera','The [second|stores connection] reaches a different interface. Follow the yard cable again.'],
    ['The site LAN used by the recorder’s LAN socket','Yes. The [bridge/first|external switch] links those devices on the same local network.'],
    ['Either network, because both cables carry power','Power tells us nothing about the [store|interface] that handles the video.']
   ],correct:1,
   tip:'Trace the [camera|camera cable] to its [bridge/first|switch], then identify the [store|recorder interface].',
   reference:'Reolink · Recorder interfaces',
   takeaway:'A recorder can have two addresses, one for each network. Check the model and port mode. Some systems bridge the ports. The separate ranges shown here are specific to this exercise.'
  }),
  lesson({
   tab:'Gateway',title:'What goes in the gateway box?',
   tutor:'The gate camera can send directly to our [recorder|recorder] on the same subnet. For a different network, its usual next stop is the [gateway|default gateway]. That’s the router’s address on this LAN. A [second|DNS server] has another job. It looks up an address for a name.',
   picture:'gateGateway',views:['IP settings','Name lookup'],
   art:[screen('YARD GATE · 192.168.40.21/24',[['recorder','Local NVR','192.168.40.10'],['gateway','Gateway','192.168.40.1',gold],['other','Remote site','192.168.60.0/24',blue]]),
    screen('SITE DIRECTORY · DNS',[['name','Look up','nvr.site.test'],['recorder','Answer','192.168.40.10'],['gateway','Site router','192.168.40.1',gold]])],
   captions:['For the [other|remote site], the camera would use [gateway|192.168.40.1] if there’s no more specific route.','The name [name|nvr.site.test] resolves to the [recorder|recorder address]. The [gateway|gateway] has a different address.'],
   ask:'A local display reaches the recorder by address. Its name lookup fails. What should you check first?',
   answers:[
    ['The camera’s power budget','The display reached the [recorder|recorder]. The failure concerns its name.'],
    ['Whether the gateway should be the recorder','The [gateway|gateway] forwards traffic between networks. Replacing it could break other connections.'],
    ['The saved name and the site DNS settings','Yes. Check the spelling and compare the [second/name|name] with the expected [recorder|address].']
   ],correct:2,
   tip:'The [gateway|gateway] forwards traffic. [second/heading|DNS] looks up names.',
   reference:'Microsoft · Gateway and DNS settings',
   takeaway:'The gateway must be reachable on the local network. IT chose the address ending in one here. Other sites can use another valid host address. Copy the approved values for that network.'
  }),
  lesson({
   tab:'VLAN',title:'Same switch, wrong network',
   tutor:'The [link/first|link light] is on and the [camera/first|camera address] matches the plan. Now read the switch record. The yard cable lands on [port|port six]. A virtual LAN, or VLAN, groups ports into separate local networks even on the same switch.',
   picture:'gateVlan',views:['Site visit','Switch record'],
   art:[screen('YARD · INSTALLATION',[['link','Data link','Up'],['camera','Yard camera','192.168.40.21'],['port','Switch port','6',gold]]),
    screen('SWITCH · ACCESS PORTS',[['port','6 · Yard','VLAN 12 · Office',red],['nvr','7 · Recorder','VLAN 40 · CCTV'],['target','Yard plan','VLAN 40 · CCTV',gold]])],
   captions:['Power and [link|link] are good. Match [port|port six] to the switch record.','The [port|yard port] belongs to the office. The [nvr|recorder port] belongs to CCTV. The [target|plan] calls for both on CCTV.'],
   ask:'The recorder cannot see the new camera. What should you ask IT to verify?',
   answers:[
    ['The yard port’s VLAN against the approved plan','Exactly. Report [port|port six] and the [second/target|required network]. Then retest after the authorised change.'],
    ['Whether another IP on the same subnet will fix it','Changing the [camera/first|camera address] leaves the switch port on the office network.'],
    ['Whether all office ports can share CCTV access','Only the [port|yard port] conflicts with the plan. Keep office access restricted.']
   ],correct:0,
   tip:'Match the [port|physical port] to the [second/target|planned VLAN].',
   reference:'Axis · Network segregation',
   takeaway:'VLAN numbers are labels. VLAN 40 could carry a subnet with completely different digits. Communication between VLANs needs routing and permission under the site’s policy.'
  }),
  lesson({
   tab:'WAN',title:'Who can watch from home?',
   tutor:'Local recording works. The manager also needs a [viewer|remote view]. The [router|site router] connects the local network to the wider network. The [store|recorder] has a private address. Typing it into a phone away from site gives the phone no route back to the works.',
   picture:'gateWan',views:['Remote path','Access policy'],
   art:[chain('APPROVED REMOTE VIEW',[['store','recorder','Recorder','Site LAN'],['router','router','Gateway','VPN'],['viewer','phone','Manager','Off site']]),
    screen('APPROVED BY SITE IT',[['router','Connection','Managed VPN'],['viewer','Sign in','Named user + MFA'],['store','Permission','View only',gold]])],
   captions:['A [router|virtual private network], or VPN, gives the [viewer|manager] an encrypted route into the site.','This [viewer|named account] requires a second factor. Its [store|permission] allows viewing only.'],
   ask:'Which handover meets this site’s remote viewing policy?',
   answers:[
    ['Give everyone the same administrator account','A shared login loses accountability and gives more than [store/second|viewing access].'],
    ['Test the approved VPN and the manager’s own viewer account with a second factor','Correct. Confirm the [router|approved connection] and check what that [viewer|user] can see.'],
    ['Make the recorder directly available on the public internet','That exposes the [store|recorder] outside the agreed protected route.']
   ],correct:1,
   tip:'Agree the [router|remote route], the [viewer|user] and their [second/store|permissions].',
   reference:'NCSC · Remote access',
   takeaway:'Multi-factor authentication requires different kinds of evidence, such as a password and a security key. Keep cameras private, use supported software and disable unneeded remote access.'
  }),
  lesson({
   tab:'Streams',title:'Why does the remote picture freeze?',
   tutor:'The manager opens [rates|four cameras]. Each main stream needs three megabits per second. That’s [load|twelve altogether]. The site has only [limit|eight available] for video upload. The fast download speed on the manager’s phone can’t fix that.',
   picture:'gateRate',views:['Main streams','Substreams'],art:[loadBar(true),loadBar(false)],
   captions:['The [load|main streams] exceed the [limit|upload allowance] even before network overhead.','At [rates|half a megabit per camera], four lower bitrate streams use [load|two megabits per second] before overhead.'],
   ask:'How could you reduce upload demand while keeping full local detail?',
   answers:[
    ['Reduce the quality of every local recording','That risks losing detail at the recorder. The constraint is the [limit|site upload].'],
    ['Increase the phone’s download allowance','The [limit|outgoing connection] at the works still limits what reaches the phone.'],
    ['Use suitable substreams for viewing and verify local replay','Yes. The [second/load|lighter viewing streams] leave headroom. Confirm the viewer can still see the required detail.']
   ],correct:2,
   tip:'Add the [rates|simultaneous stream rates] and compare with the [limit|available upload].',
   reference:'Axis · Bandwidth and video',
   takeaway:'A substream is a second version of the video. Allow for traffic peaks, network overhead and other users. Check recording and viewing profiles independently.'
  }),
  lesson({
   tab:'Sign-off',title:'The phone works. Are we done?',
   tutor:'IT has corrected the yard port. The [live/first|live view] works and so does the [remote/first|approved remote view]. The customer needs to check a delivery from [time|ten past nine]. Open the playback sheet before signing off.',
   picture:'gateHandover',views:['Visit notes','Playback test'],
   art:[screen('YARD GATE · PORT 6',[['live','Local live','Picture clear'],['remote','Remote','Viewer passed'],['time','Test delivery','09:10',gold]]),
    screen('NVR · RECORDED VIDEO',[['time','Search time','09:10'],['channel','Yard gate','Gap in replay',red],['other','Stores','Clip available']])],
   captions:['Both [live|local] and [remote|remote] viewing passed. The requested [time|test time] is on the sheet.','The [channel|yard channel] has a gap. The [other|stores camera] has footage for that time.'],
   ask:'Which finding belongs in the handover?',
   answers:[
    ['Viewing passed. Investigate the yard replay gap and retest.','Right. Match the [second/channel|channel] and [time|time], then check the recording schedule, clock and storage status.'],
    ['Pass the system because the phone shows video','A [remote/first|phone picture] proves live access. Check what was actually saved.'],
    ['Report a total recorder failure','The [second/other|stores recording] is available. Keep the report specific to the missing footage.']
   ],correct:0,
   tip:'Prove [live/first|live video], [second/channel|recorded video] and [remote/first|remote access] separately.',
   reference:'Calder Works · Handover plan',
   takeaway:'Record device IDs, locations, ports, VLANs and addresses in the controlled site record. Keep passwords out of the report. Log test times, unresolved issues, responsibility and retest results.'
  })
 ],
 exam:[
  {step:1,ask:'Which value is too large for one IPv4 octet?',choices:['0','254','256'],correct:2,why:'Eight bits can represent values from zero through 255.'},
  {step:4,ask:'A replacement display has a new MAC address. What needs reviewing for its reserved lease?',choices:['The DHCP reservation','The recorder clock','The viewing bitrate'],correct:0,why:'The server links the reserved address to the client identifier, here the old MAC address.'},
  {step:2,ask:'A camera uses 192.168.8.30/24. Which recorder address is local?',choices:['192.168.9.30','192.168.8.12','192.168.18.12'],correct:1,why:'The first three groups must match on a /24. Each device needs its own host number.'},
  {step:3,ask:'Which host belongs in the upper half of a network split into two /25 blocks?',choices:['An address ending in 127','An address ending in 128','An address ending in 129'],correct:2,why:'The lower broadcast is 127. The upper network starts at 128 and its first host is 129.'},
  {step:5,ask:'An 80 watt switch has 66 watts allocated. Can it grant a further 18 watts?',choices:['Yes, if the link is fast','No, only 14 watts remain','Yes, on any spare port'],correct:1,why:'Subtract the allocated power from the switch budget, then compare that with the request.'},
  {step:8,ask:'Two adjacent switch ports have different VLANs. What allows traffic between them?',choices:['An approved route with suitable access rules','Matching the last IP numbers','Connecting both devices to PoE'],correct:0,why:'VLANs separate local traffic. A permitted route is required between them.'},
  {step:7,ask:'Which setting tells a recorder where to send traffic when no specific route matches?',choices:['The DNS server','The default gateway','The DHCP pool size'],correct:1,why:'The default route sends the traffic to a reachable local router.'},
  {step:9,ask:'A guard needs remote viewing only. Which arrangement fits the site policy?',choices:['A shared administrator login','A public camera interface','A personal viewer login through the approved VPN with a second factor'],correct:2,why:'Use named, restricted access through the approved route and verify the user.'},
  {step:10,ask:'Six remote streams each use two megabits per second. What is the total before overhead?',choices:['Twelve megabits per second','Eight megabits per second','Three megabits per second'],correct:0,why:'Multiply the number of simultaneous streams by the rate of each one.'},
  {step:11,ask:'A client needs proof of a recorded event. Which result meets that request?',choices:['The live picture looks clear','The right channel replays the event at the agreed time','The remote viewer can sign in'],correct:1,why:'Check stored video from the specified camera and time.'}
 ]
};
export {lesson,chain,screen,chip,part,box,txt,line,dot,mint,gold,white,ink,blue,red};
