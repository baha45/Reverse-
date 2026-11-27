// Style frames: the plant parable (57:20) in two directions, three moments each.
const { chromium } = require('playwright'); const fs = require('fs');
const page = `<html><body style="margin:0;background:#111"><div id="r"></div><script>
const NS="http://www.w3.org/2000/svg";
function S(p,t,a){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e}
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const W=1440,H=1094;
function base(){document.getElementById('r').innerHTML='';return S(document.getElementById('r'),'svg',{viewBox:'0 0 '+W+' '+H,width:W,height:H,xmlns:NS})}

/* ---------- 1. paper-cut diorama ---------- */
function paper(state){
  const s=base(), r=rng(5), d=S(s,'defs',{});
  d.innerHTML='<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#2a1c10" flood-opacity=".38"/></filter>'+
   '<filter id="sh2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#2a1c10" flood-opacity=".35"/></filter>'+
   '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .27  0 0 0 0 .18  0 0 0 .55 -.12"/></filter>'+
   '<radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1c10" stop-opacity=".45"/></radialGradient>';
  const sky=['#cfd8cf','#ead9b4','#cdbfa6'][state];
  S(s,'rect',{width:W,height:H,fill:sky});
  // sun / cloud layers
  if(state>0){S(s,'circle',{cx:1130,cy:230,r:150,fill:state==1?'#f1cf7a':'#dcc79b',filter:'url(#sh)'});S(s,'circle',{cx:1130,cy:230,r:104,fill:state==1?'#e6ac3c':'#c9a968',filter:'url(#sh2)'})}
  const cl=(x,y,k,f)=>S(s,'path',{fill:f,filter:'url(#sh)',d:'M'+(x-170*k)+' '+(y+50*k)+' a70 70 0 0 1 '+(30*k)+' '+(-130*k)+' a95 95 0 0 1 '+(175*k)+' '+(-34*k)+' a80 80 0 0 1 '+(130*k)+' '+(84*k)+' a56 56 0 0 1 '+(-14*k)+' '+(80*k)+' Z'});
  if(state==0){cl(330,230,1.25,'#9fb0b4');cl(800,170,1.5,'#8799a0');cl(1210,250,1.2,'#aebcbe');cl(560,300,.9,'#c6d0cf');
    for(let i=0;i<70;i++){const x=80+r()*1280,y=330+r()*420;S(s,'rect',{x:x,y:y,width:7,height:34+r()*20,rx:3,fill:'#5f8799',opacity:.85,transform:'rotate(12 '+x+' '+y+')',filter:'url(#sh2)'})}}
  else{cl(260,170,.8,'#f3ead8')}
  // hills
  const hc=[['#b4bb97','#8c9b72','#667a58'],['#cdbd8b','#b09a62','#8c7a48'],['#b3a587','#948468','#766850']][state];
  S(s,'path',{fill:hc[0],filter:'url(#sh)',d:'M-20 640 Q260 500 560 610 T1120 560 T1460 620 V1100 H-20 Z'});
  S(s,'path',{fill:hc[1],filter:'url(#sh)',d:'M-20 720 Q340 600 700 700 T1460 660 V1100 H-20 Z'});
  S(s,'path',{fill:hc[2],filter:'url(#sh)',d:'M-20 790 Q420 700 820 780 T1460 750 V1100 H-20 Z'});
  // plants
  const stemC=['#4c7446','#b8973a','#6f5335'][state], leafA=['#6f9a58','#dcb850','#8a6a44'][state], leafB=['#547f49','#c79f38','#735637'][state];
  const pg=S(s,'g',{});
  for(let i=0;i<8;i++){
    const x=150+i*165+(r()-.5)*40,h=330+r()*150,by=905,dir=r()>.5?1:-1;
    const g=S(pg,'g',{});
    if(state<2){
      const lean=state==1?dir*(14+r()*12):dir*(r()*5);
      g.setAttribute('transform','rotate('+lean+' '+x+' '+by+')');
      S(g,'path',{fill:stemC,filter:'url(#sh2)',d:'M'+(x-11)+' '+by+' Q'+(x+dir*14)+' '+(by-h/2)+' '+(x-3)+' '+(by-h)+' L'+(x+3)+' '+(by-h)+' Q'+(x+dir*14+18)+' '+(by-h/2)+' '+(x+11)+' '+by+' Z'});
      for(let j=0;j<5;j++){const ly=by-h*(.2+j*.17),sd=j%2?1:-1,L=120-j*10,droop=state==1?42:-16;
        S(g,'path',{fill:j%2?leafA:leafB,filter:'url(#sh2)',d:'M0 0 Q'+sd*L*.5+' '+(-44)+' '+sd*L+' '+(-6)+' Q'+sd*L*.5+' 26 0 0 Z',transform:'translate('+(x+dir*6)+' '+ly+') rotate('+sd*droop+')'})}
      S(g,'path',{fill:leafA,filter:'url(#sh2)',d:'M'+x+' '+(by-h+16)+' q-40 -56 0 -120 q40 64 0 120 Z',transform:state==1?'rotate('+dir*30+' '+x+' '+(by-h)+')':''});
    }else{
      // broken stubble: short stump, fallen stalk pieces, scattered leaves
      S(g,'path',{fill:stemC,filter:'url(#sh2)',d:'M'+(x-11)+' '+by+' L'+(x-7)+' '+(by-60-r()*40)+' L'+(x+2)+' '+(by-40)+' L'+(x+9)+' '+(by-74)+' L'+(x+11)+' '+by+' Z'});
      for(let k=0;k<3;k++){const px=x+(r()-.5)*150,py=by-10-r()*36,a=(r()-.5)*70+(k%2?170:10);S(g,'rect',{x:px,y:py,width:90+r()*70,height:15,rx:6,fill:k%2?stemC:'#86663f',filter:'url(#sh2)',transform:'rotate('+a+' '+px+' '+py+')'})}
      for(let k=0;k<5;k++){const px=x+(r()-.5)*190,py=by-6-r()*70,a=r()*360;S(g,'path',{fill:k%2?leafA:leafB,filter:'url(#sh2)',d:'M0 0 Q34 -30 74 -4 Q36 18 0 0 Z',transform:'translate('+px+' '+py+') rotate('+a+')'})}
    }
  }
  if(state==2){for(let i=0;i<26;i++){const x=260+r()*1150,y=420+r()*380,a=r()*360;S(s,'path',{fill:i%2?'#8a6a44':'#a58456',opacity:.9,filter:'url(#sh2)',d:'M0 0 Q14 -14 34 -2 Q16 9 0 0 Z',transform:'translate('+x+' '+y+') rotate('+a+') scale('+(.6+r()*.8)+')'})}}
  // soil layers
  S(s,'path',{fill:['#8b6a49','#9a7a55','#8a735a'][state],filter:'url(#sh)',d:'M-20 900 Q200 880 420 898 T860 890 T1460 900 V1100 H-20 Z'});
  S(s,'path',{fill:['#6f5238','#7d6243','#6f5c46'][state],filter:'url(#sh)',d:'M-20 980 Q300 950 640 976 T1460 968 V1100 H-20 Z'});
  S(s,'path',{fill:['#553e2a','#614a31','#574734'][state],filter:'url(#sh)',d:'M-20 1050 Q400 1020 800 1044 T1460 1040 V1100 H-20 Z'});
  S(s,'rect',{width:W,height:H,filter:'url(#grain)',opacity:.5,style:'mix-blend-mode:multiply'});
  S(s,'rect',{width:W,height:H,fill:'url(#vg)'});
}

/* ---------- 2. Islamic miniature / manuscript ---------- */
function mini(state){
  const s=base(), r=rng(9), INK='#3a2a1e', GOLD='#c9a13b', d=S(s,'defs',{});
  d.innerHTML='<clipPath id="in"><rect x="96" y="96" width="1248" height="902" rx="6"/></clipPath><filter id="pg"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .34  0 0 0 0 .2  0 0 0 .4 -.1"/></filter>'+
   '<pattern id="dia" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#22386e"/><path d="M28 4 L52 28 L28 52 L4 28 Z" fill="none" stroke="#c9a13b" stroke-width="3"/><circle cx="28" cy="28" r="6" fill="#c8452c"/><circle cx="0" cy="0" r="5" fill="#c9a13b"/><circle cx="56" cy="0" r="5" fill="#c9a13b"/><circle cx="0" cy="56" r="5" fill="#c9a13b"/><circle cx="56" cy="56" r="5" fill="#c9a13b"/></pattern>';
  S(s,'rect',{width:W,height:H,fill:'#efe1bd'});
  S(s,'rect',{x:36,y:36,width:1368,height:1022,fill:'url(#dia)',stroke:INK,'stroke-width':3});
  S(s,'rect',{x:84,y:84,width:1272,height:926,fill:GOLD,stroke:INK,'stroke-width':3});
  const g=S(s,'g',{'clip-path':'url(#in)'});
  S(g,'rect',{x:96,y:96,width:1248,height:902,fill:['#2c4a8a','#c9a13b','#a9a08a'][state]});
  // stylised cloud bands
  const cloud=(x,y,k,f)=>{const c=S(g,'g',{transform:'translate('+x+' '+y+') scale('+k+')'});S(c,'path',{fill:f,stroke:INK,'stroke-width':3/k,d:'M-150 20 q-40 -10 -26 -40 q20 -34 60 -18 q10 -44 62 -40 q46 4 54 40 q44 -22 70 10 q22 34 -16 50 q30 22 2 44 q-30 16 -56 -6 q-22 30 -62 18 q-34 -12 -30 -40 q-40 18 -62 -6 q-12 -8 4 -12 Z'});
    S(c,'path',{fill:'none',stroke:INK,'stroke-width':3/k,d:'M-90 6 q20 -24 44 -4 q10 14 -6 22 M0 -30 q30 -16 46 10 q4 16 -12 20 M70 20 q24 -14 38 6'});return c};
  if(state==0){cloud(380,250,1.5,'#f4efe2');cloud(820,200,1.7,'#e7e2d3');cloud(1150,290,1.3,'#f4efe2');
    for(let i=0;i<90;i++){const x=150+r()*1140,y=330+r()*380;S(g,'path',{stroke:'#f4efe2','stroke-width':3,'stroke-linecap':'round',d:'M'+x+' '+y+' l-6 30'})}}
  else{const sg=S(g,'g',{transform:'translate(1120 250)'});for(let i=0;i<24;i++)S(sg,'path',{fill:i%2?'#c8452c':'#f4d77a',stroke:INK,'stroke-width':2,d:'M-10 -112 L0 -'+(i%2?168:150)+' L10 -112 Z',transform:'rotate('+i*15+')'});S(sg,'circle',{r:108,fill:'#f0c94f',stroke:INK,'stroke-width':3});S(sg,'circle',{r:84,fill:'none',stroke:'#c8452c','stroke-width':3});
    if(state==1)for(let i=0;i<60;i++){const x=120+r()*1200,y=120+r()*500;S(g,'path',{fill:'none',stroke:'#a9812a','stroke-width':2,d:'M'+x+' '+y+' q8 -10 16 0 q-8 10 -16 0'})} }
  // scalloped rock hills
  const hills=[['#d9a79a','#b9a6c8','#8fb39a'],['#dcb98c','#cfa98c','#b7a66c'],['#b7a596','#a79c98','#96937c']][state];
  const mound=(cx,by,w,h,f)=>{let dd='M'+(cx-w)+' '+by;const n=7;for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n),x=cx+Math.cos(a)*w,y=by-Math.sin(a)*h;dd+=' Q'+(x-w/n*.2)+' '+(y-34)+' '+x+' '+y}S(g,'path',{fill:f,stroke:INK,'stroke-width':3,d:dd+' Z'});
    for(let i=0;i<9;i++){const a=Math.PI*(.15+.7*r()),q=.3+r()*.55,x=cx+Math.cos(a)*w*q,y=by-Math.sin(a)*h*q;S(g,'path',{fill:'none',stroke:INK,'stroke-width':2,d:'M'+(x-12)+' '+y+' q6 -16 12 0 q6 -16 12 0'})}};
  mound(330,800,430,300,hills[0]);mound(1120,800,420,260,hills[1]);mound(720,820,520,210,hills[2]);
  // ground with tufts
  S(g,'rect',{x:96,y:790,width:1248,height:210,fill:['#3f8a6b','#b99a4a','#8c7758'][state],stroke:INK,'stroke-width':3});
  for(let i=0;i<70;i++){const x=110+r()*1220,y=820+r()*160;S(g,'path',{fill:'none',stroke:state==0?'#1f5a44':INK,'stroke-width':2.5,'stroke-linecap':'round',d:'M'+x+' '+y+' q-6 -14 -12 -18 M'+x+' '+y+' q0 -16 2 -24 M'+x+' '+y+' q6 -12 14 -16'})}
  if(state==0)for(let i=0;i<5;i++){const x=180+i*250,y=880+(i%2)*50;S(g,'ellipse',{cx:x,cy:y,rx:60,ry:14,fill:'#7fb6c9',stroke:INK,'stroke-width':2.5});S(g,'ellipse',{cx:x,cy:y,rx:34,ry:7,fill:'none',stroke:'#f4efe2','stroke-width':2})}
  // plants: symmetrical, fine-lined
  const stem=['#2f6b4f','#8c6d24','#5a4127'][state], leaf=['#58a67c','#e2b93f','#7a5c38'][state];
  for(let i=0;i<7;i++){
    const x=210+i*170,by=835+(i%2)*26,h=330+(i%3)*50,dir=i%2?1:-1,pl=S(g,'g',{});
    if(state<2){
      const lean=state==1?dir*16:0; pl.setAttribute('transform','rotate('+lean+' '+x+' '+by+')');
      S(pl,'path',{fill:'none',stroke:INK,'stroke-width':13,'stroke-linecap':'round',d:'M'+x+' '+by+' V'+(by-h)});S(pl,'path',{fill:'none',stroke:stem,'stroke-width':8,'stroke-linecap':'round',d:'M'+x+' '+by+' V'+(by-h)});
      for(let j=0;j<5;j++){const ly=by-h*(.18+j*.17),L=96-j*9;for(const sd of[-1,1])S(pl,'path',{fill:leaf,stroke:INK,'stroke-width':2.5,d:'M0 0 Q'+sd*L*.5+' -40 '+sd*L+' '+(state==1?26:-22)+' Q'+sd*L*.45+' 14 0 0 Z M0 0 L'+sd*L*.8+' '+(state==1?18:-16),transform:'translate('+x+' '+ly+')'})}
      const fy=by-h; if(state==0){for(let p=0;p<8;p++)S(pl,'ellipse',{cx:x,cy:fy-30,rx:13,ry:30,fill:i%2?'#c8452c':'#f4efe2',stroke:INK,'stroke-width':2.5,transform:'rotate('+p*45+' '+x+' '+fy+')'});S(pl,'circle',{cx:x,cy:fy,r:14,fill:GOLD,stroke:INK,'stroke-width':2.5})}
      else{S(pl,'path',{fill:'#b8862c',stroke:INK,'stroke-width':2.5,d:'M'+x+' '+fy+' q-30 -30 -8 -70 q30 26 8 70 Z',transform:'rotate('+dir*50+' '+x+' '+fy+')'})}
    }else{
      S(pl,'path',{fill:stem,stroke:INK,'stroke-width':2.5,d:'M'+(x-7)+' '+by+' L'+(x-5)+' '+(by-56)+' L'+(x+1)+' '+(by-36)+' L'+(x+6)+' '+(by-70)+' L'+(x+7)+' '+by+' Z'});
      for(let k=0;k<3;k++){const px=x+(r()-.5)*140,py=by+6+r()*60,a=(r()-.5)*50+(k%2?175:5);S(pl,'rect',{x:px,y:py,width:80+r()*60,height:11,rx:5,fill:k%2?stem:'#86663f',stroke:INK,'stroke-width':2.5,transform:'rotate('+a+' '+px+' '+py+')'})}
      for(let k=0;k<5;k++){const px=x+(r()-.5)*170,py=by-10+r()*110,a=r()*360;S(pl,'path',{fill:leaf,stroke:INK,'stroke-width':2.5,d:'M0 0 Q30 -26 66 -4 Q32 16 0 0 Z',transform:'translate('+px+' '+py+') rotate('+a+')'})}
    }
  }
  if(state==2)for(let i=0;i<8;i++){const x=200+i*140,y=380+(i%3)*90;S(g,'path',{fill:'none',stroke:'#f4efe2','stroke-width':3,'stroke-linecap':'round',d:'M'+x+' '+y+' h120 q34 0 34 -24 q0 -22 -22 -20 q-14 2 -12 14'})}
  // corner ornaments + paper texture
  for(const [cx,cy] of [[60,60],[1380,60],[60,1034],[1380,1034]]){S(s,'circle',{cx:cx,cy:cy,r:22,fill:GOLD,stroke:INK,'stroke-width':3});S(s,'path',{fill:'#c8452c',stroke:INK,'stroke-width':2,d:'M'+cx+' '+(cy-14)+' L'+(cx+14)+' '+cy+' L'+cx+' '+(cy+14)+' L'+(cx-14)+' '+cy+' Z'})}
  S(s,'rect',{x:96,y:96,width:1248,height:902,fill:'none',stroke:INK,'stroke-width':4,rx:6});
  S(s,'rect',{width:W,height:H,filter:'url(#pg)',opacity:.55,style:'mix-blend-mode:multiply'});
}
</script></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1094}});await p.setContent(page);
 for(const [fn,name] of [['paper','1_papercut'],['mini','2_miniature']])for(let st=0;st<3;st++){await p.evaluate(([f,s])=>window[f](s),[fn,st]);await p.screenshot({path:name+'_'+st+'.png'})}
 await b.close();console.log('ok')})();
