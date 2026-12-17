const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),counts=[117,121,96,148,171,139,137,112]
const modal=$('#modal')
let n,d,done=[],page,resumeReader
try{done=JSON.parse(localStorage.getItem('cme296')||'[]')}catch{}
function sidebar(){
 $('aside').innerHTML='<a href="../">← 课程目录</a><div class="progress"><div class="row">学习进度 <small>'+done.length+' / 8 讲</small></div><progress value="'+done.length+'" max="8"></progress></div>'+lessons.map((l,i)=>(['01　生成原理','','','02　视觉生成系统','','','03　评估与拓展',''][i]?'<b>'+['01　生成原理','','','02　视觉生成系统','','','03　评估与拓展',''][i]+'</b>':'')+'<a class="'+(n===i+1?'active':'')+'" href="#'+(i+1)+'"><small>'+pad(i+1)+'</small>'+l.title+(done.includes(i+1)?' ✓':'')+'</a>').join('')+'<b>04　附录</b><a class="'+(n===9?'active':'')+'" href="#9"><small>09</small>数学基础与公式推导</a>'
}
function refLink(id){
 const t=topics[id]
 return '<a href="#9-'+id+'" onclick="if(modal.open)modal.close()">'+id+' · '+(t.label||t.title)+'</a>'
}
function background(s){
 return '<div class="references"><strong>背景知识</strong>'+s.refs.map(refLink).join('')+'</div>'
}
function appendixEntry(t){
 const x=t.lecture&&lessons[t.lecture-1].parts[t.part].body.find(x=>x.id===t.id)
 const back=x?'<a href="#'+t.lecture+'-'+t.id+'">← 返回 '+t.lecture+'.'+(t.part+1)+' 原公式</a>':''
 const steps=t.steps.map(line=>line.startsWith('<')?'<div class="expr">'+line+'</div>':'<p>'+line.replace(/\b[BF]\d{2}\b/g,id=>topics[id]?'<a href="#9-'+id+'">'+id+'</a>':id)+'</p>').join('')
 const related=[]
 lessons.forEach((l,i)=>l.parts.forEach((s,j)=>{
 if(s.refs.includes(t.id))related.push('<a href="#'+(i+1)+'-'+j+'">'+(i+1)+'.'+(j+1)+' '+s.name+'</a>')
 }))
 return '<article id="'+t.id+'"><div class="row"><small>'+t.id+'　'+(x?t.title:'基础知识')+'</small>'+back+'</div><h3>'+(t.label||t.title)+'</h3>'+
 (x?eq(x,true)+'<h4>推导过程</h4>':'')+steps+
 (x?walkthrough(t.id):'')+
 (x?background(lessons[t.lecture-1].parts[t.part]):'<div class="references"><strong>应用小节</strong>'+related.join('')+'</div>')+
 '<div class="row endlinks">'+back+'<a href="#9">回到附录目录 ↑</a></div></article>'
}
function review(i){
 if(!i)return ''
 const [question,answer]=lessons[i-1].quiz
 return '<div id="q'+i+'"><h3>第 '+i+' 讲自测</h3><details><summary>'+question+'</summary><p>'+answer+'</p></details></div>'
}
function renderAppendix(id){
 if(!reader.hidden){
  resumeReader={lecture:Number(mounted.split('-')[0]),page}
  closeReader()
 }
 document.title='数学基础与公式推导 · CME 296'
 const groups=['数学与训练基础',...lessons.map(l=>l.title)]
 const entries=groups.map((_,i)=>Object.values(topics).filter(t=>(t.lecture||0)===i))
 const titles=groups.map((name,i)=>(i?'第 '+i+' 讲 · ':'')+name)
 const toc=titles.map((title,i)=>'<details '+(i===0?'open':'')+'><summary>'+title+'</summary><div class="refindex">'+entries[i].map(t=>refLink(t.id)).join('')+(i?'<a href="#9-q'+i+'">第 '+i+' 讲自测</a>':'')+'</div></details>').join('')
 $('main').innerHTML='<span class="eyebrow">09　/　MATHEMATICAL APPENDIX</span><h1>数学基础与公式推导</h1><p class="lead">先从 B01–B16 查阅基础概念，或按正文编号 F01–F42 直接定位公式。每组公式后附推导和算例，各讲自测放在对应分组末尾。</p><div class="toc">'+toc+'</div>'+
 titles.map((title,i)=>'<section id="g'+i+'"><h2>'+title+'</h2>'+entries[i].map(appendixEntry).join('')+review(i)+'</section>').join('')+
 '<div class="row endlinks"><a href="#8">← 第 8 讲</a><a href="#1">回到第一讲 →</a></div>'
 $('nav').innerHTML='<b>附录索引</b>'+groups.map((title,i)=>'<a href="#9-g'+i+'">'+title+'</a>').join('')
 if((/^[BF]\d\d$/.test(id)&&topics[id])||/^(g[0-8]|q[1-8])$/.test(id))$('#'+id).scrollIntoView()
 else scrollTo(0,0)
 highlight()
}

function prose(text){
 return '<p>'+text.replace(/（([A-Za-z][^）]*)）/g,'<span class="english" lang="en">（$1）</span>')+'</p>'
}
function walkthrough(id){
 const w=worked[id]
 const lines=w.steps.map(step=>step.display?
  '<div class="expr">'+step.display+'</div>':'<p>'+step.text+'</p>').join('')
 return '<details class="worked" open><summary>算例 · '+w.title+'</summary>'+lines+'</details>'
}
function eq(x,inAppendix=false){
 return '<div class="eq" id="'+(inAppendix===true?'result':inAppendix==='table'?'table':'formula')+x.id+'"><div class="row"><strong>'+x.id+' · '+x.label+'</strong><button onclick="source(this)">LaTeX 〈〉</button><pre hidden></pre></div><div class="expr">'+x.formula+'</div><p class="why">'+x.why+'</p>'+(inAppendix===true?'':'<a class="derive" href="#9-'+x.id+'" onclick="if(modal.open)modal.close()">推导与算例 · '+x.id+' →</a>')+'</div>'
}
function source(b){let pre=b.nextElementSibling;pre.hidden=!pre.hidden;pre.textContent=b.closest('.eq').querySelector('.expr annotation').textContent}
function slide(p){return '<button class="pill" onclick="view('+p+')">▧　对照课件 · P.'+p+'　◧</button>'}
function render(){
 const [ch,j]=location.hash.slice(1).split('-')
 n=+ch>=1&&+ch<=9&&Number.isInteger(+ch)?+ch:1;d=lessons[n-1]
 document.body.classList.remove('open');sidebar()
 if(n===9)return renderAppendix(j)
 if(j==='q'){location.replace('#9-q'+n);return}
 const target=/^F\d\d$/.test(j)&&topics[j]?.lecture===n?topics[j]:null
 document.title=d.title+' · CME 296'
 $('main').innerHTML='<div class="row"><span class="eyebrow">LECTURE '+pad(n)+'　/　'+d.en+'</span><button onclick="view(1)"><small>'+counts[n-1]+' 页课件 ◧</small></button></div><h1>'+d.title+'</h1><p class="lead">'+d.intro+'</p>'+
 (n===1?'<div class="lab"><div class="row"><strong>◉　前向扩散实验</strong><button id="play" onclick="play()">▶ 播放</button></div><canvas aria-label="螺旋数据逐渐被高斯噪声淹没"></canvas><div class="row"><span>原始数据</span><span id="ratio"></span><span>高斯噪声</span></div><div class="tools"><span>信号强</span><input aria-label="噪声强度" type="range" min="0" max="100" value="36" oninput="draw()"><span>噪声强</span></div></div>':'')+
 d.parts.map((s,i)=>'<section id="s'+i+'"><h2><small>'+n+'.'+(i+1)+'</small>'+s.name+'</h2>'+s.body.map(x=>x.formula?eq(x):prose(x)).join('')+(i===0?'<figure><button onclick="view('+s.page+')"><img src="pages/'+n+'-'+s.page+'.jpg" width="1400" height="788" style="height:auto" alt="'+s.name+' 原课件"></button></figure>':'')+'<div class="tools">'+slide(s.page)+'</div>'+background(s)+'</section>').join('')+
 '<div class="row endlinks"><button id="done" class="primary" onclick="toggle()">'+label()+'</button><a href="#'+(n+1)+'">'+(n===8?'附录 · 数学基础与公式推导':'下一讲 · '+lessons[n].title)+' →</a></div><footer>Stanford CME 296 · Spring 2026<br>原课件 © Afshine Amidi & Shervine Amidi　／　中文学习笔记</footer>'
 $('nav').innerHTML='<b>本讲目录</b>'+d.parts.map((s,i)=>'<a href="#'+n+'-'+i+'">'+s.name+'</a>').join('')+'<button onclick="view(1)">▤　浏览全部课件</button>'
 if(resumeReader?.lecture===n)view(resumeReader.page)
 else if(!reader.hidden)view(d.parts[target?target.part:j]?.page||1)
 resumeReader=null
 if(n===1)draw()
 if(target)$('#formula'+j).scrollIntoView()
 else if(j&&/^(\d+|q)$/.test(j)&&$('#s'+j))$('#s'+j).scrollIntoView();else scrollTo(0,0)
 highlight()
}
function label(){return done.includes(n)?'已学完 ✓ · 撤销':'标记本讲已学完'}
function toggle(){done=done.includes(n)?done.filter(x=>x!==n):done.concat(n);try{localStorage.setItem('cme296',JSON.stringify(done))}catch{};sidebar();$('#done').textContent=label()}
function highlight(){let i=Math.max(0,[...document.querySelectorAll('section')].filter(x=>x.getBoundingClientRect().top<160).length-1);if(innerHeight+scrollY>=document.body.scrollHeight-2)i=n===9?8:d.parts.length-1;document.querySelectorAll('nav a').forEach((x,k)=>x.classList.toggle('active',k===i))}
const reader=$('#reader')
const splitter=$('#splitter')
const narrow=()=>matchMedia('(max-width:760px)').matches
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
let mode='连续',mounted='',zoom=1
const shares={wide:48,tall:46}
try{
 for(const key in shares){
  const saved=Number(localStorage.getItem('cme296-'+key))
  if(saved>=20&&saved<=80)shares[key]=saved
 }
}catch{}
function splitSize(value){
 const vertical=narrow(),key=vertical?'tall':'wide'
 const size=vertical?innerHeight:innerWidth
 const min=vertical?Math.max(30,Math.min(50,22500/size)):Math.max(25,35000/size)
 const max=vertical?Math.max(min,Math.min(72,100-19000/size)):Math.min(75,100-(size>=1500?68500:36500)/size)
 const pct=clamp(value??shares[key],min,max)
 if(value!=null)shares[key]=pct
 document.body.style.setProperty(vertical?'--stack':'--split',pct+(vertical?'dvh':'vw'))
 splitter.setAttribute('aria-orientation',vertical?'horizontal':'vertical')
 splitter.setAttribute('aria-valuenow',Math.round(pct))
 splitter.setAttribute('aria-valuemin',Math.round(min))
 splitter.setAttribute('aria-valuemax',Math.round(max))
}
function rememberSize(){
 try{for(const key in shares)localStorage.setItem('cme296-'+key,shares[key])}catch{}
}
function keepPosition(change){
 const anchor=[...document.querySelectorAll('main h2,main p,main .eq,main figure')].find(el=>el.getBoundingClientRect().bottom>90)
 const before=anchor?.getBoundingClientRect().top
 const sheet=$('.sheet'),item=sheet?.children[mode==='连续'?page-1:0]
 const fraction=item?(sheet.scrollTop-item.offsetTop)/item.offsetHeight:0
 change()
 if(item?.isConnected)sheet.scrollTop=item.offsetTop+fraction*item.offsetHeight
 draw()
 if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-before)
}
splitter.onpointerdown=e=>{
 if(e.button!==0)return
 splitter.setPointerCapture(e.pointerId)
 document.body.classList.add('dragging')
}
splitter.onpointermove=e=>{
 if(!splitter.hasPointerCapture(e.pointerId))return
 const size=100*(1-(narrow()?e.clientY/innerHeight:e.clientX/innerWidth))
 keepPosition(()=>splitSize(size))
}
splitter.onlostpointercapture=()=>{
 document.body.classList.remove('dragging')
 rememberSize()
}
splitter.ondblclick=()=>{
 keepPosition(()=>splitSize(narrow()?46:48))
 rememberSize()
}
splitter.onkeydown=e=>{
 const keys=narrow()?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight']
 if(!keys.includes(e.key))return
 e.preventDefault()
 e.stopPropagation()
 keepPosition(()=>splitSize(+splitter.getAttribute('aria-valuenow')+(keys[0]===e.key?2:-2)))
 rememberSize()
}
function closeReader(){
 keepPosition(()=>{
 reader.hidden=true
 reader.innerHTML=''
 mounted=''
 document.body.classList.remove('reading')
 })
}
function syncPage(p){
 page=p
 $('#prev').disabled=p===1
 $('#next').disabled=p===counts[n-1]
 $('#num').value=p
 $('#sectionPicker').selectedIndex=0
}
function setZoom(z){
 zoom=clamp(z,.5,3)
 keepPosition(()=>$('.sheet').style.setProperty('--zoom',zoom*100+'%'))
 $('#zoomValue').textContent=zoom*100+'%'
}
function view(p){
 const target=clamp(Math.round(p)||1,1,counts[n-1])
 if(reader.hidden)keepPosition(()=>{
 splitSize()
 reader.hidden=false
 document.body.classList.add('reading')
 })
 const key=n+'-'+mode
 if(mounted!==key){
 mounted=key
 reader.innerHTML='<div class="row"><strong>第 '+n+' 讲 · '+d.title+'</strong><button aria-label="关闭课件" onclick="closeReader()">关闭 ×</button></div>'+
 '<div class="row controls"><div class="modes">'+['连续','单页','原 PDF'].map(m=>'<button aria-pressed="'+(mode===m)+'" onclick="mode=this.textContent;view(page)">'+m+'</button>').join('')+'</div>'+
 (mode==='原 PDF'?'':'<div class="row"><button aria-label="缩小" onclick="setZoom(zoom-.25)">−</button><button id="zoomValue" title="恢复原始比例" onclick="setZoom(1)">'+zoom*100+'%</button><button aria-label="放大" onclick="setZoom(zoom+.25)">＋</button></div>')+'</div>'+
 (mode==='原 PDF'?'<iframe title="第 '+n+' 讲原 PDF"></iframe>':'<div class="sheet" style="--zoom:'+zoom*100+'%" tabindex="0" aria-label="课件页面"></div>')+
 '<div class="row pager"><button id="prev" onclick="view(page-1)">← 上页</button><form onsubmit="event.preventDefault();this.elements.num.blur();view(this.elements.num.value)"><input id="num" name="num" aria-label="页码" type="number" min="1" max="'+counts[n-1]+'"> / '+counts[n-1]+' <button>跳转</button></form><button id="next" onclick="view(page+1)">下页 →</button></div>'+
 '<select id="sectionPicker" aria-label="按知识点跳转" onchange="view(this.value)"><option disabled selected>按知识点跳转</option>'+d.parts.map(s=>'<option value="'+s.page+'">P.'+s.page+'　'+s.name+'</option>').join('')+'</select>'
 if(mode==='连续'){
 const list=$('.sheet')
 list.classList.add('continuous')
 list.innerHTML=Array.from({length:counts[n-1]},(_,i)=>pageImage(i+1)).join('')
 list.onscroll=()=>{
 if(!list.isConnected)return
 const pages=list.children
 const y=list.scrollTop+Math.min(pages[0].offsetHeight*.4,list.clientHeight*.35)
 let current=1,end=pages.length
 while(current<end){
 const mid=Math.floor((current+end+1)/2)
 if(pages[mid-1].offsetTop<=y)current=mid
 else end=mid-1
 }
 if(current!==page)syncPage(current)
 }
 }
 }
 syncPage(target)
 if(mode==='原 PDF'){
 $('#reader iframe').src='slides/spring26-cme296-lecture'+n+'.pdf#page='+page+'&view=FitH'
 }else{
 const sheet=$('.sheet')
 if(mode==='单页')sheet.innerHTML=pageImage(page)
 const item=sheet.children[mode==='连续'?page-1:0]
 item.querySelector('img').loading='eager'
 sheet.scrollTop=item.offsetTop
 }
}
function pageImage(i){
 return '<div class="paper"><img loading="lazy" decoding="async" width="1400" height="788" src="pages/'+n+'-'+i+'.jpg" alt="第 '+n+' 讲第 '+i+' 页"><small>'+i+' / '+counts[n-1]+'</small></div>'
}
function lookup(math=false){
 modal.className=''
 modal.innerHTML='<div class="row"><input aria-label="搜索" placeholder="'+(math?'公式表 · 搜索知识点或 LaTeX':'搜索章节、术语或公式')+'"><button onclick="modal.close()">✕</button></div><div id="results"></div>'
 const input=$('dialog input')
 input.oninput=()=>{let out=''
 lessons.forEach((l,i)=>l.parts.forEach((s,j)=>{
 if(!(l.title+l.en+s.name+s.terms+s.body.map(x=>x.formula?x.id+x.label+x.why+x.formula:x).join('')).toLowerCase().includes(input.value.trim().toLowerCase()))return
 let f=s.body.filter(x=>x.formula)
 if(math&&!f.length)return
 out+='<a href="#'+(i+1)+'-'+j+'" onclick="modal.close()"><small>'+l.title+' / '+(i+1)+'.'+(j+1)+'</small>　'+s.name+'</a>'+(math?f.map(x=>eq(x,'table')).join(''):'')
 }))
 if(!math)for(const t of Object.values(topics)){
  const key=input.value.trim().toLowerCase()
  if((t.id+t.title+(t.label||'')+t.steps.join('')+(worked[t.id]?.search||'')).toLowerCase().includes(key))out+=refLink(t.id)
 }
 $('#results').innerHTML=out||'<p>没有匹配的小节</p>'}
 input.oninput();modal.showModal();input.focus()
}
onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();lookup()}
 if(!reader.hidden&&!modal.open&&!['INPUT','SELECT'].includes(e.target.tagName)){if(e.key==='Escape')closeReader();if(e.key==='ArrowLeft')view(page-1);if(e.key==='ArrowRight')view(page+1)}
}
function draw(){
 const c=$('canvas');if(!c)return
 let w=c.clientWidth,h=Math.min(174,w*.38),r=h*.44,t=+$('input[type=range]').value/100
 c.width=w*2;c.height=h*2;c.style.height=h+'px'
 let ctx=c.getContext('2d');ctx.scale(2,2)
 let seed=13,rand=()=>((seed=seed*16807%2147483647)/2147483647),gauss=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(6.283*rand())
 const count=w<530?3:5,step=w/count
 r=Math.min(r,step*.44)
 for(let j=0;j<count;j++){
 let cx=step*(j+.5),cy=h/2,mid=j===(count-1)/2,u=mid?t:j<count/2?t*j*2/(count-1):1-(1-t)*(count-1-j)*2/(count-1)
 if(mid){ctx.strokeStyle='#70ac99';ctx.beginPath();ctx.arc(cx,cy,r*1.09,0,7);ctx.stroke()}
 if(j){ctx.fillStyle='#76a698';ctx.font='16px sans-serif';ctx.fillText('→',cx-step/2-8,cy+5)}
 seed=13
 for(let i=0;i<1550;i++){
 let a=rand(),b=a*8+i%2*Math.PI,rad=.08+.86*a,signal=Math.sqrt(1-u),noise=Math.sqrt(u)*.38
 let x=(rad*Math.cos(b)+gauss()*.032)*signal+noise*gauss(),y=(rad*Math.sin(b)+gauss()*.032)*signal+noise*gauss()
 if(x*x+y*y>1.14)continue
 ctx.fillStyle=i%2?'#047864c9':'#dc733cc7';ctx.beginPath();ctx.arc(cx+r*x,cy+r*y,Math.max(.7,r*.019),0,7);ctx.fill()
 }
 }
 $('#ratio').textContent='中间图 · 噪声方差 '+Math.round(t*100)+'%'
}
function play(){
 let b=$('#play'),range=$('input[type=range]')
 if(b.running){b.running=false;b.textContent='▶ 播放';return}
 b.running=true;b.textContent='Ⅱ 暂停';if(+range.value===100)range.value=0
 let timer=setInterval(()=>{if(!b.running||!b.isConnected){clearInterval(timer);return}range.value++;draw();if(+range.value===100)play()},65)
}
onhashchange=render;onscroll=highlight;onresize=()=>{if(!reader.hidden){splitSize();view(page)}draw()}
document.addEventListener('click',e=>{if(e.target.closest('aside a'))document.body.classList.remove('open')})
render()
