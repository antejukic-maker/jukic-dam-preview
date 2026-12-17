// Vremenski upravljan prolaz (deterministički: render(t) za svaki kadar). VH = visina prozora.
var VH=window.innerHeight, P=document.getElementById('page');
function $(s,r){return (r||document).querySelector(s)}function $$(s,r){return Array.from((r||document).querySelectorAll(s))}
function cl(x){return Math.max(0,Math.min(1,x))}function eio(x){x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}function eo(x){x=cl(x);return 1-Math.pow(1-x,4)}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function topOf(id){return document.getElementById(id).offsetTop}function hh(id){return document.getElementById(id).offsetHeight}
(function(){var l=document.querySelector('#djel .li');if(l){l.querySelector('.ex').style.height=l.querySelector('.exi').offsetHeight+'px'}})();
var DOCH=P.offsetHeight, MAXY=DOCH-VH;
var CFG=window.CFG||{};
var MOVE=CFG.move||1.5;
// stanice: [ime, y0, y1, trajanje]
var kEnd=topOf('kontakt')+$('#kontakt section').offsetHeight;
var ST=[
 ['hero',0,0,6.2],
 ['djel',topOf('djel'),topOf('djel')+Math.max(0,hh('djel')-VH),9.0],
 ['strip',topOf('strip')-(VH-hh('strip'))/2-40,topOf('strip')-(VH-hh('strip'))/2+10,4.6],
 ['esco',topOf('esco'),topOf('esco')+Math.max(0,hh('esco')-VH),8.6],
 ['ref',topOf('ref')-30,topOf('ref')+hh('ref')-VH,10.0],
 ['zasto',topOf('zasto'),topOf('zasto')+Math.max(0,hh('zasto')-VH),6.4],
 ['kontakt',topOf('kontakt'),Math.min(MAXY,kEnd-VH),6.4],
 ['footer',MAXY,MAXY,3.2]];
if(CFG.stops)ST=CFG.stops(ST,topOf,hh,VH,MAXY,kEnd);
var SEG=[],tt=0,AT={};
ST.forEach(function(s,i){if(i>0){var prev=SEG[SEG.length-1];var d=Math.abs(s[1]-prev.y1)>1400?MOVE+0.4:MOVE;SEG.push({k:'mv',t0:tt,t1:tt+d,y0:prev.y1,y1:s[1]});tt+=d}
 AT[s[0]]=tt;SEG.push({k:'hold',n:s[0],t0:tt,t1:tt+s[3],y0:s[1],y1:s[2]});tt+=s[3]});
var TOTAL=tt;window.TOTAL=TOTAL;window.AT=AT;
function scrollAt(t){for(var i=0;i<SEG.length;i++){var s=SEG[i];if(t<=s.t1||i==SEG.length-1){var p=(t-s.t0)/(s.t1-s.t0);
 var e=s.k=='mv'?eio(p):(0.5-0.5*Math.cos(Math.PI*cl(p)));return s.y0+(s.y1-s.y0)*e}}}
// navigacija – aktivna stavka
var NAVMAP={djel:'Djelatnosti',strip:'Djelatnosti',esco:'Djelatnosti',ref:'Projekti',zasto:'O nama',kontakt:'Kontakt'};
var navv={},lastT=0;
function count(root,t0,t,dur){$$('[data-to]',root).forEach(function(el){var to=+el.dataset.to;el.textContent=fmt(Math.round(to*eo((t-t0)/dur)))})}
var heroN=$$('#hv').length?726:0,lastHero=-1;
var djLis=$$('#djel .li'),djLy=$$('#djel .ly'),djU=$$('#djel .pr u'),djExH=djLis.map(function(l){return $('.exi',l).offsetHeight});
var DJ=CFG.dj||[0,2.0,4.2,6.4];
var EST=CFG.esteps||[1.4,3.0,4.6,6.2],ECW=0;var ec=$$('#esco .card');if(ec.length>1)ECW=ec[1].offsetLeft-ec[0].offsetLeft;
async function render(t){
 var dt=Math.max(0,t-lastT);lastT=t;
 var y=scrollAt(t);P.style.transform='translateY('+(-y)+'px)';
 // hero video (komponirani Director v4 + rajba), kadar = t
 if(y<VH&&heroN){var f=(Math.floor(t*30)%heroN)+1;if(f!=lastHero){lastHero=f;var im=$('#hv');var src=(CFG.heroDir||'hero/')+String(f).padStart(4,'0')+'.jpg';im.src=src;try{await im.decode()}catch(e){}}}
 var sc=$('#sc');if(sc)sc.style.opacity=1-cl(y/200);
 // header: proziran -> svijetao sa sjenom
 var a=cl((y-60)/220);$('#hd0').style.opacity=1-a;$('#hd1').style.opacity=a;$('#hd0').style.pointerEvents=a>.5?'none':'';
 // aktivna stavka izbornika (prema sekciji na sredini ekrana)
 var mid=y+VH*0.45,cur=null;['djel','strip','esco','ref','zasto','kontakt'].forEach(function(id){if(mid>=topOf(id))cur=NAVMAP[id]});
 $$('#hdr .nv').forEach(function(el){var n=el.dataset.n;var v=navv[n]||0;v+=(n==cur?1:-1)*dt/0.35;v=cl(v);navv[n]=v;$('i',el).style.transform='scaleX('+v+')';if(el.closest('#hd1'))el.style.color=v>.5?'#F57339':''});
 // djelatnosti – lista 01–04, fotka se mijenja
 if(djLis.length){var ld=t-AT.djel;var o=[1,0,0,0];
  for(var k=1;k<DJ.length;k++){var p=eio((ld-DJ[k])/0.7);o=o.map(function(v,i){return i==k?p:(v*(1-p))})}
  var act=0;o.forEach(function(v,i){if(v>o[act])act=i});
  djLis.forEach(function(li,i){var v=o[i];$('.ex',li).style.height=(djExH[i]*v)+'px';$('.ex',li).style.opacity=v;li.style.color='rgba(255,255,255,'+(.42+.58*v)+')';
   $('.n',li).style.color=v>.5?'#F57339':'';$('.ln',li).style.transform='scaleX('+v+')';$('.pm',li).textContent=v>.5?'−':'+'});
  djLy.forEach(function(l,i){var q=i==0?1:eio((ld-DJ[i])/0.7);l.style.opacity=q;$('.kb',l).style.transform='scale('+(1.06-0.06*q)+')'});
  if($('#dcnt'))$('#dcnt').textContent='0'+(act+1)+' / 04';
  djU.forEach(function(u,i){var s=DJ[i],e=i+1<DJ.length?DJ[i+1]:DJ[i]+2.2;u.style.width=(i<act?100:i==act?100*cl((ld-s)/(e-s)):0)+'%'})}
 // traka brojki
 if($('#strip')){var t0=AT.strip-0.5;count($('#strip'),t0,t,2.4);$('#sb').style.width=(100*eo((t-t0)/2.4))+'%'}
 // ESCO klizna traka
 if(ECW){var le=t-AT.esco,s=0;EST.forEach(function(st){s+=eio((le-st)/0.8)});
  $('#etrk').style.transform='translateX('+(-s*ECW)+'px)';var si=Math.round(s);var vis=CFG.evis||4;
  $('#ecnt').textContent=CFG.efmt?CFG.efmt(si):String(si+1).padStart(2,'0')+'–'+String(si+vis).padStart(2,'0')+' / 15 projekata';
  $('#ebar').style.left=(s/15*100)+'%';$('#ebar').style.width=(vis/15*100)+'%';
  var pulse=0;EST.forEach(function(st){var q=(le-st+0.15)/0.6;if(q>0&&q<1)pulse=Math.max(pulse,Math.sin(Math.PI*q))});var nb=$('#enext');if(nb)nb.style.background=pulse>.3?'#F57339':'#1B1D1F'}
 // zašto – count-up
 if($('#zasto'))count($('#zasto'),AT.zasto-0.6,t,2.4);
 return y}
render(0);
