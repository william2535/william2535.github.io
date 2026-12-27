// Everything on these job sheets is fictional. The mock address bar is SVG text.
import {networkCourse as site,lesson,screen,chip,part,box,txt,line,dot,mint,gold,white,ink,blue,red} from './academy-general-network.mjs';

function rack(second){
 return part('label',txt(160,18,second?'WHAT THE RECORDER NEEDS':'CAMERA · CABLE · SWITCH',blue,13))+
 box(8,36,77,30,white)+box(80,40,10,22,blue)+dot(62,50,6,ink)+line('M20 66v12H7',white,4)+
 line('M16 38V29H143V43',gold,3)+box(104,40,208,44,'#394c64')+
 [0,1,2,3].map(n=>part('jack'+['a','b','c','d'][n],box(126+45*n,45,34,32,n===0?gold:ink)+txt(143+45*n,66,String(n+1),n===0?ink:white))).join('')+
 part('device',txt(50,103,'Yard gate',white,14))+part('address',box(110,88,197,52,'#162c43')+txt(208,103,second?'CAMERA IP':'CAMERA NAME',mint,12)+txt(208,130,second?'192.168.40.21':'Yard gate',white,17));
}
function bits(all){
 const values=[128,64,32,16,8,4,2,1],n=all?255:21;
 return txt(160,21,'ONE GROUP  •  EIGHT BITS',blue,14)+
 values.map((v,i)=>{
  const x=20+40*i,on=!!(v&n);
  return part('bit'+String.fromCharCode(65+i),txt(x,49,v,on?gold:white,14)+box(x-17,58,34,34,on?mint:'#31445c')+txt(x,81,on?'1':'0',on?ink:white,20));
 }).join('')+
 part('sum',txt(160,126,all?'All eight on = 255':'16 + 4 + 1 = 21',gold,19));
}
function endpoint(alt){
 return txt(160,20,'CAMERA WEB PAGE',blue,13)+box(3,33,314,41,'#162c43')+
 part('scheme',txt(47,59,'https://',white,16))+
 part('ip',txt(155,59,'192.168.40.21',mint,18))+
 part('port',txt(260,59,alt?':8443':':443',gold,18))+
 line('M154 67V87H105V97',mint,2)+line('M260 67V98',gold,2)+
 chip('which',29,100,150,'Which camera?',mint)+chip('service',211,100,97,'Web port',gold);
}
function journey(reply){
 const a=reply?'443':'52014',b=reply?'52014':'443';
 return txt(160,22,reply?'REPLY · TCP':'REQUEST · TCP',blue,14)+
 part('from',box(5,37,126,90,'#213951')+txt(68,59,reply?'Camera':'Laptop')+txt(68,85,reply?'.21':'.50',white,19)+txt(68,111,'Port '+a,mint))+
 part('to',box(189,37,126,90,'#213951')+txt(252,59,reply?'Laptop':'Camera')+txt(252,85,reply?'.50':'.21',white,19)+txt(252,111,'Port '+b,gold))+
 part('direction',line('M138 82H180M170 73L180 82L170 91',white,3));
}
const start=lesson({
 tab:'Start',title:'What is an IP address?',
 tutor:'A recorder needs to know where to ask for a picture. Here’s our [device|yard gate] camera. Giving it a [address|name] helps you recognise it. The recorder needs a network address to reach it. IP stands for Internet Protocol. You can use it in a building with no internet connection.',
 picture:'netStart',views:['Cable label','Recorder entry'],art:[rack(false),rack(true)],
 captions:['That yellow cable goes into [jacka|socket one]. It tells you where it’s plugged in.','Here’s the [address|IP address] for this camera. Think of the dots as spaces between four numbers.'],
 ask:'The recorder asks for the camera’s IP address. Which entry fits?',
 answers:[['Socket 1','That’s where the cable goes on the [jacka|switch].'],['Yard gate','That’s the [device|name] we chose for the picture.'],['192.168.40.21','Yes. Those four numbers identify this camera on the [second/address|site network].']],correct:2,
 tip:'A [device|name] helps you find the picture. An [second/address|address] helps the recorder reach the camera.',
 reference:'Microsoft · IP addressing',
 takeaway:'The camera, recorder and laptop each need their own address on this network. A switch connects them. A router links different networks. We’ll build the system one part at a time.'
});
const binary=lesson({
 tab:'Numbering',title:'Why does it stop at 255?',
 tutor:'Imagine eight tiny switches. Each is a bit. One means on and zero means off. Each switch has a value printed above it. Start on the right at [bitH|one], then [bitG|two], then [bitF|four]. The values double. Only add the ones that are lit.',
 picture:'netBits',views:['Camera ends in 21','All bits on'],art:[bits(false),bits(true)],
 captions:['For our camera, [bitD|sixteen], [bitF|four] and [bitH|one] are lit. Together that makes [sum|twenty one].','With all eight lit the [sum|total is 255]. With all off it’s zero. Counting zero gives 256 possible values.'],
 ask:'Imagine only the switches worth eight and two are on. What number would you type?',
 answers:[['10','Right. Add [bitE|eight] and [bitG|two]. The camera does this conversion for you.'],['82','Those are separate values. Add [bitE|eight] and [bitG|two] together.'],['256','Even switching all eight on only reaches [second/sum|255].']],correct:0,
 tip:'Read the [bitH|ones] from the right. Double each time you move left and add the lit values.',
 reference:'Microsoft · Binary and decimal',
 takeaway:'Each number between dots is eight bits. Four groups of eight make one 32-bit IPv4 address. You normally enter the ordinary decimal numbers.'
});
const local=lesson({
 tab:'Private IPs',title:'How can two sites use the same IP?',
 tutor:'The [works/first|works] and the [shop/first|shop] have separate networks. Both have a camera ending in twenty one. They can even use the same complete private IP address. The [scope/first|site network] gives that number its meaning.',
 picture:'netPrivate',views:['Two separate sites','Private ranges'],
 art:[screen('TWO UNCONNECTED SITES',[['works','Works','192.168.40.21'],['shop','Shop','192.168.40.21'],['scope','Scope','Local to each',gold]]),
 screen('PRIVATE IPv4 · FIRST GROUPS',[['ten','10 block','10.x.x.x'],['middle','172 block','172.16–31.x.x',gold],['last','192 block','192.168.x.x']])],
 captions:['The two cameras have the same address in [scope|different places]. Neither private address is a public internet destination.','Each x stands for another number. In the [middle|172 block], the second number must be between sixteen and thirty one inclusive.'],
 ask:'Which of these is in a private IPv4 range?',
 answers:[['172.32.8.9','Thirty two is just above the [second/middle|private range].'],['172.20.8.9','Yes. Twenty falls inside the [second/middle|sixteen to thirty one range].'],['192.169.8.9','This one has 169 where the [second/last|private block] requires 168.']],correct:1,
 tip:'Look at the [second/ten|ten], [second/middle|one seven two] and [second/last|one nine two] ranges. Check the second number too.',
 reference:'RFC 1918 · Private IPv4',
 takeaway:'The three private ranges start with 10, 172.16 to 172.31, or 192.168. If two sites need to connect, ask the network owner to check for overlap. Addresses outside these ranges can also have special uses.'
});
const router=lesson({
 tab:'Next hop',title:'Is the gateway always dot one?',
 tutor:'Pretend you’re the recorder sending a reply. Look at the [source|recorder address] and the [dest|destination]. With this mask you compare the first three numbers. When they match, send locally. When they differ, look for a route. Here the only way out is the [second/via|default gateway].',
 picture:'netHop',views:['Local camera','Other building'],
 art:[false,true].map(off=>screen('RECORDER · 255.255.255.0',[['source','From','192.168.40.10'],['dest','To',off?'192.168.60.12':'192.168.40.21',gold],['via','Next stop',off?'192.168.40.1':'Camera directly',blue]])),
 captions:['The [dest|camera] is local. Our [via|next stop] is the camera itself, through the switch.','The [dest|destination] still ends in sixty dot twelve. The [via|router] on our network is just the next stop. It needs an allowed path onwards and the other side needs a route back.'],
 ask:'At another site, IT says the router on this LAN ends in 254. What belongs in the gateway field?',
 answers:[['The recorder address','The [source|recorder] stores the video. It isn’t the router here.'],['Always the address ending in 1','One is common. The actual [second/via|router address] depends on the site plan.'],['The full local router address ending in 254','Correct. Use the [second/via|router’s local address] given for that site.']],correct:2,
 tip:'The [dest|destination] is where you want to end up. The [via|next stop] depends on the route.',
 reference:'RFC 1122 · Local or remote',
 takeaway:'A default gateway handles destinations where no more specific route applies. It must be reachable on the local network in this example. A wrong gateway can leave local video working and remote viewing down.'
});
const socket=lesson({
 tab:'Port numbers',title:'Two meanings of the word port',
 tutor:'A switch port is a physical socket. A software port is a number in a network conversation. Think of calling a company and asking for an extension. The [ip|IP address] gets you to the camera. The [port|number after the colon] identifies a service for that kind of connection.',
 picture:'netEndpoint',views:['Usual web port','Custom web port'],art:[endpoint(false),endpoint(true)],
 captions:['The [scheme|HTTPS] web address uses [port|port 443] here. A browser normally fills that in when you leave the port out.','On this other setup IT has configured [port|8443]. The [ip|IP address] is unchanged. The viewer needs the agreed port too.'],
 ask:'A camera is plugged into switch socket 7. Its HTTPS port is 8443. Which number belongs in the viewer’s HTTPS port box?',
 answers:[['7','Seven is the physical socket. Look for the number [port|after the colon].'],['8443','Yes. That is the [second/port|configured web port] on this camera.'],['21','Twenty one is part of the [ip|address]. A colon separates it from the port.']],correct:1,
 tip:'Dots separate parts of the [ip|IP address]. A colon introduces the [port|port number] in this example.',
 reference:'IANA · Service names and ports',
 takeaway:'Port numbers run from 0 to 65535. Zero is reserved in the service registry. Multiple cameras can use the same service port because each camera has its own address.'
});
const transport=lesson({
 tab:'Services',title:'The web page works. Where’s the video?',
 tutor:'A camera can run several services. On this sheet the [web/first|web page] uses HTTPS on port 443. The [client/first|recorder] asks a different service to set up the [video/first|video stream]. That service speaks RTSP on port 554. Check what the recorder [client/first|is actually asking for].',
 picture:'netServices',views:['Service list','How data travels'],
 art:[screen('CAMERA · CONFIGURED SERVICES',[['web','Web page','HTTPS · 443'],['video','Stream setup','RTSP · 554',gold],['client','NVR expects','RTSP',blue]]),
 screen('TWO TRANSPORTS',[['ordered','TCP','Ordered bytes'],['packet','UDP','Datagrams',gold],['media','Video here','Check profile',blue]])],
 captions:['Loading the [web|web page] proves one service responded. You still have to check the [video|stream].','[ordered|TCP] puts data in order and retries missing pieces. [packet|UDP] sends messages without promising arrival or order. The selected [media|stream settings] matter.'],
 ask:'The recorder asks for the RTSP service port on this sheet. What do you enter?',
 answers:[['554','Yes. This is the [video/first|stream setup port] shown for this camera.'],['443','That opens the [web/first|web service] in this example.'],['The switch socket number','A physical socket carries traffic for [first|many services].']],correct:0,
 tip:'Match the [first|service] and its port. Check the [second|transport] as well.',
 reference:'IANA · HTTPS and RTSP',
 takeaway:'TCP and UDP have separate port numbers. RTSP controls a streaming session. Video may travel over the same connection or separately. Equipment and profiles vary, so read the actual settings.'
});
const conversation=lesson({
 tab:'Replies',title:'Why are there two port numbers?',
 tutor:'On this local network, the [from/to|laptop] starts a web connection. It picks a temporary source port, fifty two thousand and fourteen in this example. The [to/from|camera] listens on destination port 443. Now flip to [second|Reply] and watch the numbers swap sides.',
 picture:'netReplies',views:['Request','Reply'],art:[journey(false),journey(true)],
 captions:['Read the [direction|arrow] from the [from|laptop] to the [to|web service]. Both addresses start with 192.168.40.','Now the [from|camera] replies from 443. The [to|laptop] receives that reply on its temporary port.'],
 ask:'For this same local connection, which port receives the reply on the laptop?',
 answers:[['443','That belongs to the [to/from|camera end] of this conversation.'],['50','Fifty is the last part of the laptop’s [from/to|IP address].'],['52014','Correct. That temporary number identifies the [from/to|laptop end] of this connection.']],correct:2,
 tip:'Follow the [direction|arrow]. The sender’s source becomes the return destination.',
 reference:'RFC 9293 · TCP connections',
 takeaway:'A TCP connection is identified by both IP addresses and both ports. A second connection can use another source port. You don’t enter that temporary port into the recorder’s camera settings.'
});
const fault=lesson({
 tab:'IP fault',title:'A picture goes missing after a swap',
 tutor:'A replacement arrived set for another site. Our [camera|camera] ends in forty dot twenty one. Its replacement [newunit/first|address] ends in four dot twenty one. The [mask|mask] tells us to compare three groups. Say each group out loud until you find the difference.',
 picture:'netSwap',views:['Before and after','Approved record'],
 art:[screen('REPLACEMENT · ADDRESS CHECK',[['camera','Old camera','192.168.40.21'],['newunit','Replacement','192.168.4.21',red],['mask','Both masks','255.255.255.0',blue]]),
 screen('JOB SHEET · OLD CAMERA REMOVED',[['camera','Assigned IP','192.168.40.21'],['newunit','Recorder','192.168.40.10'],['mask','Prefix','/24',gold]])],
 captions:['The first two groups match. The [newunit|third group] is four instead of forty.','IT has confirmed the [camera|assigned address] is available for the replacement. The [newunit|recorder] remains on its original address.'],
 ask:'Which one change brings the replacement onto the planned camera address?',
 answers:[['Change the last group to 10','That changes the device number. The [newunit/first|third group] is still wrong.'],['Change the third group from 4 to 40','Yes. Keep the [camera|assigned host number] and match the planned network. Then verify the recorder is receiving the correct camera.'],['Change the gateway to the recorder','The wrong [newunit/first|camera address] stays wrong. The recorder is a different device.']],correct:1,
 tip:'Compare all four groups against the [second|job sheet] before changing a setting.',
 reference:'Microsoft · Subnet troubleshooting',
 takeaway:'Keep the original values in your notes. Use the agreed address after confirming the old equipment is disconnected. Check the camera identity, live image, time and playback afterwards.'
});
const internet=lesson({
 tab:'WAN address',title:'Which side of the router?',
 tutor:'Look at the [inside/first|inside] of the router first. It faces our local devices. The [outside/first|outside] faces the provider. Here, network address translation, or NAT, lets multiple local devices share one outside address. The [camera/first|camera] keeps its private address.',
 picture:'netNat',views:['Router sides','Remote access'],
 art:[screen('ROUTER · TWO CONNECTIONS',[['inside','LAN side','192.168.40.1'],['camera','Camera','192.168.40.21'],['outside','WAN side','From provider',gold]]),
 screen('OFF-SITE VIEWER',[['user','User','Named guard'],['access','Access','Approved VPN',gold],['scope','Permission','View only']])],
 captions:['The [inside|inside address] can be our gateway. The [outside|WAN address] might itself sit behind the provider’s translation service.','The [user|guard] uses the site’s [access|approved connection] and gets [scope|viewing rights] only.'],
 ask:'A customer wants to view from home. What should you agree with their network owner first?',
 answers:[['The supported remote access method and permissions','Right. Use the [second/access|approved route] and test it with the intended account.'],['Give the camera the router’s outside address','The [camera/first|camera] needs its assigned local address.'],['Assume every WAN address is public','The [outside/first|provider] might place this site behind another layer of translation.']],correct:0,
 tip:'Use the [inside/first|local router address] for the gateway. Confirm the [second/access|remote path] separately.',
 reference:'RFC 3022 · Address translation',
 takeaway:'Translation changes addresses and can also change ports. It does not replace firewall rules, authentication or updates. Keep camera services private and use the site’s approved remote viewing method.'
});
const s=site.steps;
const steps=[start,s[0],s[1],binary,local,s[2],fault,s[3],s[4],s[5],s[6],socket,transport,conversation,s[7],router,s[8],internet,s[9],s[10],s[11]];
const more=[
 {step:steps.indexOf(binary),ask:'A group has only the values sixteen, eight and one switched on. What number do they make?',choices:['25','168','24'],correct:0,why:'Sixteen plus eight is twenty four. The last one brings it to twenty five.'},
 {step:steps.indexOf(fault),ask:'A recorder on 192.168.3.10/24 needs a local camera. Which approved address is in that subnet?',choices:['192.168.30.11','192.168.4.10','192.168.3.11'],correct:2,why:'The first three groups must match. The last group must be unique here.'},
 {step:steps.indexOf(socket),ask:'A camera on switch socket 8 uses HTTPS on port 8443. Which port does the browser need?',choices:['8','8443','443'],correct:1,why:'The web service uses its assigned number. The socket carries the cable.'},
 {step:steps.indexOf(router),ask:'IT has put the local router on dot two hundred and fifty four. Which gateway should the recorder use?',choices:['The recorder itself','Always dot one','The local router’s full LAN address'],correct:2,why:'The correct gateway is assigned in the site plan and must be reachable locally.'},
 {step:steps.indexOf(transport),ask:'The camera’s web page opens, but there is no stored clip. What has been proved?',choices:['All video services work','The web service responded','The recording schedule ran'],correct:1,why:'The browser has checked the web service. Test the required recording separately.'}
];
const exam=site.exam.map(q=>({...q,step:steps.indexOf(s[q.step])})).flatMap((q,i)=>i%2?[q,more[i>>1]]:[q]);
export const networkCourse={...site,steps,exam,questionsPerSkill:3,
 refs:[...site.refs,
 ['https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml','IANA · Port numbers','Service names and transport ports, including HTTPS and RTSP.'],
 ['https://www.rfc-editor.org/rfc/rfc9293.html','RFC 9293 · TCP','TCP headers, connections and reliable delivery.'],
 ['https://www.rfc-editor.org/rfc/rfc768.html','RFC 768 · UDP','UDP source and destination ports and delivery semantics.'],
 ['https://www.rfc-editor.org/rfc/rfc1122.html#section-3.3.1','RFC 1122 · Routing','Local or remote decisions and default gateways.'],
 ['https://www.rfc-editor.org/rfc/rfc3022.html','RFC 3022 · NAT','Translation of addresses and ports.']
 ]};
