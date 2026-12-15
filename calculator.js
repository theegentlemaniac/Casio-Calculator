/* Casio fx-991ZA PLUS style floating calculator – framework-agnostic core.
   createCalculator(root,{open,x,y,onClose}) -> {show,hide,destroy} */
var TPL="<div id=\"calc\">\n <div class=\"bar\" id=\"bar\"><span>\u283f fx-991ZA PLUS</span><button aria-label=\"Hide\">\u2715</button></div>\n <div class=\"body\">\n  <div class=\"brand\"><div><b>CASIO</b><div class=\"model\">fx-991ZA PLUS &nbsp;\u00b7&nbsp; TWO WAY POWER</div></div><div class=\"solar\"></div></div>\n  <div class=\"lcd\">\n   <div class=\"ind\"><span id=\"iS\">S</span><span id=\"iD\">D</span><span id=\"iM\">M</span></div>\n   <div class=\"ex\" id=\"ex\"></div>\n   <div class=\"rs\" id=\"rs\"></div>\n  </div>\n  <div class=\"hist\" id=\"hist\"></div>\n  <div class=\"ctl\" id=\"ctl\"></div>\n  <div class=\"g g6\" id=\"g1\"></div>\n  <div class=\"g g5\" id=\"g2\"></div>\n </div>\n</div>";
export function createCalculator(root,opts){opts=opts||{};root.classList.add('casio-root');root.innerHTML=TPL;var MAXT=200;

var ex=[],cur=0,done=false,ans=0,mem=0,shift=false,mode='D',hist=[],hres=[],hi=0,res='',frac=false;
var TOK=/sin⁻¹\(|cos⁻¹\(|tan⁻¹\(|sin\(|cos\(|tan\(|log\(|ln\(|√\(|∛\(|Ans|π|e|M|(?:\d+\.?\d*|\.\d+)(?:ᴇ-?\d+)?|[-+×÷^()!%]/y;
var $=function(id){return root.querySelector('#'+id)};
function rad(x){return mode==='D'?x*Math.PI/180:mode==='R'?x:x*Math.PI/200}
function deg(x){return mode==='D'?x*180/Math.PI:mode==='R'?x:x*200/Math.PI}
function Z(r){return Math.abs(r)<1e-12?0:r}
function nz(x){if(x<=0)throw'M';return x}
var F={'sin(':function(x){return Z(Math.sin(rad(x)))},'cos(':function(x){return Z(Math.cos(rad(x)))},
'tan(':function(x){if(Math.abs(Math.cos(rad(x)))<1e-12)throw'M';return Z(Math.tan(rad(x)))},
'sin⁻¹(':function(x){if(Math.abs(x)>1)throw'M';return deg(Math.asin(x))},
'cos⁻¹(':function(x){if(Math.abs(x)>1)throw'M';return deg(Math.acos(x))},
'tan⁻¹(':function(x){return deg(Math.atan(x))},
'log(':function(x){return Math.log10(nz(x))},'ln(':function(x){return Math.log(nz(x))},
'√(':function(x){if(x<0)throw'M';return Math.sqrt(x)},'∛(':Math.cbrt};
function calc(str){
 var t=[],pos=0,m,i=0;
 while(pos<str.length){TOK.lastIndex=pos;m=TOK.exec(str);if(!m)throw'S';t.push(m[0]);pos=TOK.lastIndex}
 function peek(){return t[i]}
 function isFn(s){return s&&s.length>1&&s.slice(-1)==='('}
 function operand(s){return s!==undefined&&(s==='('||isFn(s)||s==='Ans'||s==='π'||s==='e'||s==='M'||/^[\d.]/.test(s))}
 function sum(){var v=prod(),o,r;while(peek()==='+'||peek()==='-'){o=t[i++];r=prod();v=o==='+'?v+r:v-r}return v}
 function prod(){var v=unary(),p,r;for(;;){p=peek();
  if(p==='×'||p==='÷'){i++;r=unary();if(p==='÷'){if(r===0)throw'M';v/=r}else v*=r}
  else if(operand(p)){v*=unary()}else break}return v}
 function unary(){var p=peek();if(p==='-'){i++;return -unary()}if(p==='+'){i++;return unary()}return pow()}
 function pow(){var b=post();if(peek()==='^'){i++;var q=unary();if(b===0&&q===0)throw'M';b=Math.pow(b,q);if(!isFinite(b))throw'M'}return b}
 function post(){var a=atom(),p;while((p=peek())==='!'||p==='%'){i++;
  if(p==='%')a/=100;else{if(a<0||a>69||a!==Math.floor(a))throw'M';var f=1;for(var k=2;k<=a;k++)f*=k;a=f}}return a}
 function atom(){var p=t[i++],v;if(p===undefined)throw'S';
  if(p==='('){v=sum();if(peek()===')')i++;return v}
  if(isFn(p)){v=sum();if(peek()===')')i++;return F[p](v)}
  if(p==='Ans')return ans;if(p==='π')return Math.PI;if(p==='e')return Math.E;if(p==='M')return mem;
  if(/^[\d.]/.test(p))return parseFloat(p.replace('ᴇ','e'));throw'S'}
 var v=sum();if(i<t.length)throw'S';if(!isFinite(v))throw'M';return Number(v.toPrecision(12))}
function sup(s){return s.replace(/\d/g,function(d){return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]}).replace('-','⁻')}
function fmt(v){if(v===0)return'0';var a=Math.abs(v);
 if(a>=1e10||a<0.01){var p=v.toExponential(9).split('e');return p[0].replace(/\.?0+$/,'')+'×10'+sup(String(parseInt(p[1],10)))}
 return String(Number(v.toPrecision(10)))}
function toFrac(x){var s=x<0?'-':'',b,h0=0,h1=1,k0=1,k1=0,a,t;x=Math.abs(x);b=x;
 for(var n=0;n<30;n++){a=Math.floor(b);t=h1;h1=a*h1+h0;h0=t;t=k1;k1=a*k1+k0;k0=t;
  if(Math.abs(x-h1/k1)<1e-9*Math.max(1,x))break;b=1/(b-a);if(!isFinite(b))break}
 if(k1>99999||k1===1||Math.abs(x-h1/k1)>1e-9*Math.max(1,x))return null;return s+h1+'/'+k1}
function render(){
 $('ex').innerHTML=disp(ex,done?-1:cur);
 var c=$('cu'),e=$('ex');if(c)e.scrollLeft=Math.max(0,c.offsetLeft-e.clientWidth+24);else e.scrollLeft=0;
 $('rs').textContent=res;fit();
 $('iS').className=shift?'on':'';$('iD').textContent=mode;$('iD').className='on';$('iM').className=mem?'on':'';
 document.querySelectorAll('button.y.sh').forEach(function(x){x.classList.toggle('on',shift)});rh()}
function ins(a,chain,back){
 if(!done&&ex.length+a.length>MAXT)return;
 if(done){ex=(chain&&!/ERROR/.test(res))?['Ans']:[];cur=ex.length;done=false;res='';hi=hist.length}
 else if(chain&&!ex.length){ex=['Ans'];cur=1}
 ex.splice.apply(ex,[cur,0].concat(a));cur+=a.length-(back||0)}
function eq(){if(done)return;var s=ex.join('').replace(/↑/g,'^(').replace(/↓/g,')');if(!s)return;
 try{var v=calc(s);ans=v;res=fmt(v);frac=false;hist.push(ex.slice());hres.push(res);if(hist.length>50){hist.shift();hres.shift()}hi=hist.length}
 catch(e){res=e==='S'?'Syntax ERROR':'Math ERROR'}done=true}
function fit(){var r=$('rs');r.style.fontSize='';var s=28;while(r.scrollWidth>r.clientWidth&&s>12){s--;r.style.fontSize=s+'px'}}
function inNum(){var i=cur-1,bad=false,any=false;while(i>=0){var t=ex[i];if(/^[\d.]$/.test(t)||t==='ᴇ'||(t==='-'&&ex[i+1]!==undefined&&ex[i-1]==='ᴇ')){if(t==='.'||t==='ᴇ')bad=true;any=true;i--}else break}return{bad:bad,any:any}}
function dot(){if(!inNum().bad)ins(['.'])}
function expo(){if(done||!/^\d$/.test(ex[cur-1]||''))return;if(!inNum().bad)ins(['ᴇ'])}
function edit(){if(done){done=false;res=''}}
function mp(sg){if(!done)eq();if(/ERROR/.test(res))return;mem+=sg*ans}
function recall(d){if(!hist.length)return;hi=Math.max(0,Math.min(hist.length-1,hi+d));ex=hist[hi].slice();cur=ex.length;done=false;res=''}
var I=function(a,c,b){return function(){ins(a,c,b)}};
var rows1=[
['SHIFT','',function(){shift=!shift;render()},null,'y sh',1],
['MODE','',function(){mode=mode==='D'?'R':mode==='R'?'G':'D'},null,'y'],
['◀','',function(){edit();cur=Math.max(0,cur-1)}],['▲','',function(){recall(-1)}],['▼','',function(){recall(1)}],['▶','',function(){edit();cur=Math.min(ex.length,cur+1)}],
['S⇔D','',function(){if(!done||/ERROR/.test(res))return;frac=!frac;res=frac?(toFrac(ans)||fmt(ans)):fmt(ans)}],
['√','∛',I(['√(']),I(['∛('])],['x²','x³',I(['↑','2','↓'],1),I(['↑','3','↓'],1)],['xʸ','',I(['↑','↓'],1,1)],
['log','10ˣ',I(['log(']),I(['1','0','↑','↓'],0,1)],['ln','eˣ',I(['ln(']),I(['e','↑','↓'],0,1)],
['(–)','',I(['-'])],['x⁻¹','',I(['↑','-','1','↓'],1)],
['sin','sin⁻¹',I(['sin(']),I(['sin⁻¹('])],['cos','cos⁻¹',I(['cos(']),I(['cos⁻¹('])],['tan','tan⁻¹',I(['tan(']),I(['tan⁻¹('])],
['π','e',I(['π']),I(['e'])],
['RCL','STO',I(['M']),function(){if(!done)eq();if(!/ERROR/.test(res))mem=ans}],
['(','',I(['('])],[')','',I([')'])],['x!','',I(['!'],1)],['%','',I(['%'],1)],
['M+','M–',function(){mp(1)},function(){mp(-1)}]];
var rows2=[];
['7','8','9'].forEach(function(d){rows2.push([d,'',I([d]),null,'n'])});
rows2.push(['DEL','',function(){del()},null,'d'],['AC','',function(){ex=[];cur=0;done=false;res='';shift=false},null,'d']);
['4','5','6'].forEach(function(d){rows2.push([d,'',I([d]),null,'n'])});
rows2.push(['×','',I(['×'],1),null,'o'],['÷','',I(['÷'],1),null,'o']);
['1','2','3'].forEach(function(d){rows2.push([d,'',I([d]),null,'n'])});
rows2.push(['+','',I(['+'],1),null,'o'],['–','',I(['-'],1),null,'o']);
rows2.push(['0','',I(['0']),null,'n'],['.','',function(){dot()},null,'n'],['EXP','',function(){expo()},null,'o'],['Ans','',I(['Ans']),null,'o'],['=','',eq,null,'o']);
function build(rows,host){rows.forEach(function(r){
 var w=document.createElement('div'),b=document.createElement('button');
 w.innerHTML='<i class="sl">'+(r[1]||'&nbsp;')+'</i>';
 b.className='k '+(r[4]||'');b.textContent=r[0];
 b.onclick=function(){
  if(r[5]){r[2]();return}
  var f=(shift&&r[3])?r[3]:r[2];shift=false;f();render()};
 w.appendChild(b);host.appendChild(w)})}
function disp(t,c){var h='',k;for(var i=0;i<=t.length;i++){if(i===c)h+='<span class="cur" id="cu"></span>';if(i===t.length)break;k=t[i];
 if(k==='↑'){h+='<sup>';if(t[i+1]==='↓')h+='<span class="ph"></span>'}else if(k==='↓')h+='</sup>';else h+=k}return h}
function rh(){var n=hist.length,h='<div class="ht">HISTORY · LAST 3</div>';
 if(!n)h+='<div class="hr em">Your last 3 calculations show up here</div>';
 for(var k=n-1;k>=Math.max(0,n-3);k--)h+='<div class="hr" data-i="'+k+'"><span>'+disp(hist[k],-1)+'</span><b>= '+hres[k]+'</b></div>';
 $('hist').innerHTML=h}
function del(){edit();if(cur<1)return;var t=ex[cur-1];
 if(t==='↓'){if(ex[cur-2]==='↑'){ex.splice(cur-2,2);cur-=2}else cur--;return}
 if(t==='↑'){var d=1,j=cur;for(;j<ex.length;j++){if(ex[j]==='↑')d++;else if(ex[j]==='↓'&&!--d)break}if(j<ex.length)ex.splice(j,1)}
 ex.splice(cur-1,1);cur--}
function mk(r,c){var b=document.createElement('button');b.className='k '+c;b.textContent=r[0];
 b.onclick=function(){if(r[5]){r[2]();return}shift=false;r[2]();render()};return b}
function pad(){var C=$('ctl'),L=document.createElement('div'),R=document.createElement('div'),P=document.createElement('div');
 L.className=R.className='side';P.className='dpad';
 L.appendChild(mk(rows1[0],'y sh'));L.appendChild(mk(rows1[1],'y'));
 R.appendChild(mk(['CLR','',function(){hist=[];hres=[];hi=0}],'o'));R.appendChild(mk(['MC','',function(){mem=0}],'o'));
 [[3,'u'],[4,'d'],[2,'l'],[5,'r']].forEach(function(p){P.appendChild(mk(rows1[p[0]],'dp '+p[1]))});
 var o=document.createElement('div');o.className='dc';P.appendChild(o);
 C.appendChild(L);C.appendChild(P);C.appendChild(R)}
$('hist').onclick=function(e){var r=e.target.closest('.hr');if(!r||r.dataset.i===undefined)return;ex=hist[+r.dataset.i].slice();cur=ex.length;done=false;res='';render()};
pad();build(rows1.slice(6),$('g1'));build(rows2,$('g2'));
var KM={'*':'×','/':'÷','-':'-','+':'+','^':'^','(':'(',')':')','.':'.','%':'%','!':'!'};
function onKey(e){
 if($('calc').style.display==='none'||/INPUT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey||(e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' ')))return;
 var k=e.key,ch=/^[-+×÷^%!]$|^\*$|^\/$/.test(k);
 if(/^\d$/.test(k)){ins([k])}
 else if(k==='^'){ins(['↑','↓'],1,1)}
 else if(k==='.'){dot()}
 else if(KM[k]){ins([KM[k]],ch&&k!=='('&&k!==')'&&k!=='.')}
 else if(k==='Enter'||k==='='){eq()}
 else if(k==='Backspace'){del()}
 else if(k==='Escape'){ex=[];cur=0;done=false;res=''}
 else if(k==='ArrowLeft'){edit();cur=Math.max(0,cur-1)}
 else if(k==='ArrowRight'){edit();cur=Math.min(ex.length,cur+1)}
 else if(k==='ArrowUp'){recall(-1)}else if(k==='ArrowDown'){recall(1)}
 else return;
 e.preventDefault();render()}
window.addEventListener('keydown',onKey);
var bar=$('bar'),calc_=$('calc'),dx=0,dy=0,drag=false;
bar.addEventListener('pointerdown',function(e){if(e.target.tagName==='BUTTON')return;drag=true;var r=calc_.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;if(bar.setPointerCapture)try{bar.setPointerCapture(e.pointerId)}catch(_){};bar.style.cursor='grabbing'});
bar.addEventListener('pointermove',function(e){if(!drag)return;
 var x=Math.max(0,Math.min(innerWidth-calc_.offsetWidth,e.clientX-dx)),y=Math.max(0,Math.min(innerHeight-60,e.clientY-dy));
 calc_.style.left=x+'px';calc_.style.top=y+'px'});
bar.addEventListener('pointerup',function(){drag=false;bar.style.cursor='grab'});
function clamp(){var x=Math.max(0,Math.min(innerWidth-calc_.offsetWidth,calc_.offsetLeft)),y=Math.max(0,Math.min(innerHeight-60,calc_.offsetTop));calc_.style.left=x+'px';calc_.style.top=y+'px'}
bar.addEventListener('pointercancel',function(){drag=false});
bar.addEventListener('lostpointercapture',function(){drag=false});
function show(on){calc_.style.display=on===false?'none':'block';if(on!==false)clamp()}
bar.querySelector('button').onclick=function(){opts.onClose?opts.onClose():show(false)};
root.addEventListener('mousedown',function(e){if(e.target.closest&&e.target.closest('button'))e.preventDefault()});
window.addEventListener('resize',clamp);
if(opts.x!=null)calc_.style.left=opts.x+'px';if(opts.y!=null)calc_.style.top=opts.y+'px';
if(innerWidth<420&&opts.x==null){calc_.style.left=Math.max(8,(innerWidth-calc_.offsetWidth)/2)+'px';calc_.style.top='56px'}
render();show(opts.open!==false);
return{show:show,hide:function(){show(false)},destroy:function(){window.removeEventListener('keydown',onKey);window.removeEventListener('resize',clamp);root.innerHTML='';root.classList.remove('casio-root')}}
}
