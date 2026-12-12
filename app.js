const cv=document.getElementById('cv'),ctx=cv.getContext('2d'),board=document.getElementById('board');
const SUPABASE_URL='https://xruvoyxfagsqimadqxlv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_BDsrTFXDzCHvuQnlbZDxDg_MPFmLs3R';
const supabaseClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
let signedInUser=null;
const state={W:1080,H:1080,pages:[{bgA:'#fff6ee',bgB:'#eee8ff',grad:true,note:'',objs:[{type:'ellipse',x:0,y:-40,w:1080,h:1080,fill:'#f5e3d7',op:.35,stroke:'',sw:0,rotation:-12,shadow:false},{type:'rect',x:330,y:130,w:420,h:420,fill:'#8d74df',op:1,stroke:'',sw:0,rotation:-8,shadow:true,radius:80},{type:'text',x:155,y:625,w:770,h:180,text:'디자인을 시작해보세요',size:78,font:'Jua',fill:'#30264f',bold:true,align:'center',op:1,stroke:'',sw:0,shadow:false},{type:'text',x:220,y:790,w:640,h:90,text:'캔바처럼 만드는 나만의 에디터',size:36,font:'Noto Sans KR',fill:'#756d8c',align:'center',op:1,stroke:'',sw:0,shadow:false}]}],pi:0,sel:null};
const clone=o=>JSON.parse(JSON.stringify(o));let zoom=.5,drag=null,history=[],future=[];
function cur(){return state.pages[state.pi]}function mk(type){const b={rect:{w:280,h:180,fill:'#7c5cff',radius:32},ellipse:{w:220,h:220,fill:'#ff86b3'},triangle:{w:220,h:220,fill:'#64c7ad'},star:{w:220,h:220,fill:'#ffc94a'},heart:{w:220,h:220,fill:'#ff7188'},line:{w:300,h:20,fill:'#2a2540'},text:{w:500,h:100,text:'텍스트를 입력하세요',size:64,font:'Jua',fill:'#2a2540',align:'left',bold:false}}[type];return Object.assign({type,x:(state.W-(b.w||200))/2,y:(state.H-(b.h||100))/2,stroke:'',sw:0,op:1,shadow:false,rotation:0},b)}
function saveHistory(){history.push(JSON.stringify(state));if(history.length>50)history.shift();future=[]}
function draw(){
 const p=cur();cv.width=state.W;cv.height=state.H;board.style.width=(state.W*zoom)+'px';board.style.height=(state.H*zoom)+'px';
 ctx.clearRect(0,0,state.W,state.H);if(p.grad){const g=ctx.createLinearGradient(0,0,state.W,state.H);g.addColorStop(0,p.bgA);g.addColorStop(1,p.bgB);ctx.fillStyle=g}else ctx.fillStyle=p.bgA;ctx.fillRect(0,0,state.W,state.H);
 p.objs.forEach((o,i)=>drawObj(o,i===state.sel));
 renderPages();renderLayers();renderProps();
}
function drawStar(cx,cy,rx,ry,points=5){ctx.beginPath();for(let i=0;i<points*2;i++){const a=-Math.PI/2+i*Math.PI/points,r=i%2?0.45:1;const x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}
function drawHeart(x,y,w,h){ctx.beginPath();ctx.moveTo(x+w/2,y+h*.82);ctx.bezierCurveTo(x+w*.05,y+h*.5,x-w*.04,y+h*.12,x+w*.25,y+h*.08);ctx.bezierCurveTo(x+w*.45,y-h*.04,x+w/2,y+h*.25,x+w/2,y+h*.25);ctx.bezierCurveTo(x+w/2,y+h*.25,x+w*.55,y-h*.04,x+w*.75,y+h*.08);ctx.bezierCurveTo(x+w*1.04,y+h*.12,x+w*.95,y+h*.5,x+w/2,y+h*.82)}
function drawObj(o,selected){
 ctx.save();ctx.globalAlpha=o.op??1;ctx.translate(o.x+o.w/2,o.y+o.h/2);ctx.rotate((o.rotation||0)*Math.PI/180);ctx.translate(-o.w/2,-o.h/2);
 if(o.shadow){ctx.shadowColor='rgba(61,42,110,.22)';ctx.shadowBlur=28;ctx.shadowOffsetY=18}
 ctx.fillStyle=o.fill||'#7c5cff';ctx.strokeStyle=o.stroke||'';ctx.lineWidth=o.sw||0;
 if(o.type==='rect'){ctx.beginPath();ctx.roundRect(0,0,o.w,o.h,o.radius||0);ctx.fill();if(o.sw)ctx.stroke()}
 if(o.type==='ellipse'){ctx.beginPath();ctx.ellipse(o.w/2,o.h/2,o.w/2,o.h/2,0,0,Math.PI*2);ctx.fill();if(o.sw)ctx.stroke()}
 if(o.type==='triangle'){ctx.beginPath();ctx.moveTo(o.w/2,0);ctx.lineTo(o.w,o.h);ctx.lineTo(0,o.h);ctx.closePath();ctx.fill();if(o.sw)ctx.stroke()}
 if(o.type==='star'){drawStar(o.w/2,o.h/2,o.w/2,o.h/2,5);ctx.fill();if(o.sw)ctx.stroke()}
 if(o.type==='heart'){ctx.save();ctx.translate(-o.x,-o.y);drawHeart(o.x,o.y,o.w,o.h);ctx.restore();ctx.fill();if(o.sw)ctx.stroke()}
 if(o.type==='line'){ctx.beginPath();ctx.moveTo(0,o.h/2);ctx.lineTo(o.w,o.h/2);ctx.strokeStyle=o.fill||'#2a2540';ctx.lineWidth=Math.max(o.sw||8,8);ctx.stroke()}
 if(o.type==='image'&&o.img){const im=new Image();if(!o._el){o._el=im;o._el.src=o.img}else im=o._el;if(im.complete&&im.naturalWidth)ctx.drawImage(im,0,0,o.w,o.h)}
 if(o.type==='text'){ctx.shadowColor='transparent';ctx.fillStyle=o.fill||'#2a2540';ctx.font=`${o.bold?'700':'400'} ${o.size||64}px "${o.font||'Noto Sans KR'}"`;ctx.textAlign=o.align||'left';ctx.textBaseline='middle';const tx=o.align==='center'?o.w/2:o.align==='right'?o.w:0;wrapText(ctx,o.text||'',tx,o.h/2,o.w,o.size*1.25)}
 ctx.restore();
 if(selected){ctx.save();ctx.strokeStyle='#7c5cff';ctx.lineWidth=3/zoom;ctx.setLineDash([8/zoom,6/zoom]);ctx.strokeRect(o.x,o.y,o.w,o.h);ctx.setLineDash([]);ctx.fillStyle='#7c5cff';[['nw',0,0],['ne',o.w,0],['sw',0,o.h],['se',o.w,o.h]].forEach(([n,x,y])=>{ctx.beginPath();ctx.arc(o.x+x,o.y+y,9/zoom,0,7);ctx.fill()});ctx.restore()}
}
function wrapText(c,t,x,y,w,line){const lines=t.split('\n');const total=(lines.length-1)*line;c.textBaseline='middle';lines.forEach((ln,i)=>c.fillText(ln,x,y-(total/2)+i*line,w))}
function setZoom(v){zoom=Math.max(.1,Math.min(2,v));document.getElementById('zLabel').textContent=Math.round(zoom*100)+'%';draw()}
function renderPages(){const list=document.getElementById('pageList');list.innerHTML='';state.pages.forEach((p,i)=>{const b=document.createElement('button');b.className='pg'+(i===state.pi?' on':'');const c=document.createElement('canvas');c.width=108;c.height=108;b.append(c,document.createTextNode(String(i+1)));b.onclick=()=>{state.pi=i;state.sel=null;draw();};const x=c.getContext('2d');x.fillStyle=p.bgA;x.fillRect(0,0,108,108);p.objs.forEach(o=>{x.fillStyle=o.fill||'#7c5cff';x.fillRect(o.x/state.W*108,o.y/state.H*108,Math.max(2,o.w/state.W*108),Math.max(2,o.h/state.H*108))});list.append(b)})}
function renderLayers(){const ul=document.getElementById('layers');ul.innerHTML='';cur().objs.forEach((o,i)=>{const li=document.createElement('li');li.className=i===state.sel?'on':'';li.innerHTML=`<button>◉</button><span class="nm">${o.type==='text'?o.text:o.type}</span><button>🔒</button>`;li.onclick=()=>{state.sel=i;draw()};ul.prepend(li)})}
function renderProps(){const s=state.sel;document.getElementById('noSel').hidden=s!==null;document.getElementById('propBox').hidden=s===null;if(s===null)return;const o=cur().objs[s];document.querySelector('.only-text').hidden=o.type!=='text';document.querySelector('.only-round').hidden=o.type==='line'||o.type==='text';document.getElementById('pText').value=o.text||'';document.getElementById('pFill').value=o.fill?.startsWith('#')?o.fill:'#7c5cff';document.getElementById('pStroke').value=o.stroke?.startsWith('#')?o.stroke:'#000000';document.getElementById('pSw').value=o.sw||0;document.getElementById('pOp').value=o.op??1;document.getElementById('pShadow').checked=o.shadow||false;document.getElementById('pRadius').value=o.radius||0}

document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{saveHistory();cur().objs.push(mk(b.dataset.add));state.sel=cur().objs.length-1;draw()});
document.querySelectorAll('[data-text]').forEach(b=>b.onclick=()=>{saveHistory();const o=mk('text');o.text={title:'제목을 입력하세요',sub:'부제목을 입력하세요',body:'본문 내용을 입력하세요'}[b.dataset.text];o.size={title:90,sub:48,body:32}[b.dataset.text];cur().objs.push(o);state.sel=cur().objs.length-1;draw()});
document.getElementById('bgA').oninput=e=>{cur().bgA=e.target.value;draw()};document.getElementById('bgB').oninput=e=>{cur().bgB=e.target.value;draw()};document.getElementById('bgGrad').onchange=e=>{cur().grad=e.target.checked;draw()};
document.getElementById('zOut').onclick=()=>setZoom(zoom-.1);document.getElementById('zIn').onclick=()=>setZoom(zoom+.1);document.getElementById('zFit').onclick=()=>{const s=document.getElementById('stage');setZoom(Math.min((s.clientWidth-64)/state.W,(s.clientHeight-64)/state.H))};
document.getElementById('pgAdd').onclick=()=>{saveHistory();state.pages.push({bgA:'#fffaf4',bgB:'#eae5ff',grad:true,note:'',objs:[]});state.pi=state.pages.length-1;state.sel=null;draw()};
document.getElementById('pgDup').onclick=()=>{saveHistory();state.pages.splice(state.pi+1,0,clone(cur()));state.pi++;state.sel=null;draw()};
document.getElementById('pgDel').onclick=()=>{if(state.pages.length===1)return;saveHistory();state.pages.splice(state.pi,1);state.pi=Math.max(0,state.pi-1);state.sel=null;draw()};
document.querySelector('#pgLeft').onclick=()=>{if(state.pi>0){saveHistory();[state.pages[state.pi-1],state.pages[state.pi]]=[state.pages[state.pi],state.pages[state.pi-1]];state.pi--;draw()}};
document.getElementById('pgRight').onclick=()=>{if(state.pi<state.pages.length-1){saveHistory();[state.pages[state.pi+1],state.pages[state.pi]]=[state.pages[state.pi],state.pages[state.pi+1]];state.pi++;draw()}};
document.getElementById('undo').onclick=()=>{if(!history.length)return;future.push(JSON.stringify(state));Object.assign(state,JSON.parse(history.pop()));draw()};
document.getElementById('redo').onclick=()=>{if(!future.length)return;history.push(JSON.stringify(state));Object.assign(state,JSON.parse(future.pop()));draw()};
document.getElementById('pText').oninput=e=>{if(state.sel!==null){cur().objs[state.sel].text=e.target.value;draw()}};
document.getElementById('pFill').oninput=e=>{if(state.sel!==null){cur().objs[state.sel].fill=e.target.value;draw()}};
document.getElementById('pStroke').oninput=e=>{if(state.sel!==null){cur().objs[state.sel].stroke=e.target.value;draw()}};
document.getElementById('pSw').oninput=e=>{if(state.sel!==null){cur().objs[state.sel].sw=+e.target.value;draw()}};
document.getElementById('pOp').oninput=e=>{if(state.sel!==null){cur().objs[state.sel].op=+e.target.value;draw()}};
document.getElementById('pShadow').onchange=e=>{if(state.sel!==null){cur().objs[state.sel].shadow=e.target.checked;draw()}};
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{const i=state.sel;if(i===null)return;saveHistory();const a=b.dataset.act,o=cur().objs[i];if(a==='dup'){cur().objs.splice(i+1,0,{...clone(o),x:o.x+30,y:o.y+30});state.sel=i+1}if(a==='del'){cur().objs.splice(i,1);state.sel=null}if(a==='cx')o.x=(state.W-o.w)/2;if(a==='cy')o.y=(state.H-o.h)/2;if(a==='front'){cur().objs.splice(i,1);cur().objs.push(o);state.sel=cur().objs.length-1}if(a==='back'){cur().objs.splice(i,1);cur().objs.unshift(o);state.sel=0}draw()});
document.querySelectorAll('.swatches').forEach(()=>{});['#7c5cff','#ff6fa5','#30264f','#64c7ad','#ffc94a','#ffffff'].forEach(c=>{const s=document.createElement('span');s.style.background=c;s.onclick=()=>{if(state.sel!==null){cur().objs[state.sel].fill=c;draw()}};document.getElementById('swatches').append(s)});
function point(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*state.W,y:(e.clientY-r.top)/r.height*state.H}}
cv.addEventListener('pointerdown',e=>{const p=point(e);let hit=-1;for(let i=cur().objs.length-1;i>=0;i--){const o=cur().objs[i];if(p.x>=o.x&&p.x<=o.x+o.w&&p.y>=o.y&&p.y<=o.y+o.h){hit=i;break}}state.sel=hit>=0?hit:null;if(hit>=0){saveHistory();drag={x:p.x,y:p.y,o:clone(cur().objs[hit])}}draw();cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const p=point(e),o=cur().objs[state.sel];o.x=Math.round(drag.o.x+p.x-drag.x);o.y=Math.round(drag.o.y+p.y-drag.y);draw()});
cv.addEventListener('pointerup',()=>drag=null);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();document.querySelector(e.shiftKey?'redo':'undo').click()}if(e.key==='Delete'&&state.sel!==null){saveHistory();cur().objs.splice(state.sel,1);state.sel=null;draw()}});
document.getElementById('saveBtn').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='canvas-project.json';a.click()};
document.getElementById('openBtn').onclick=()=>document.getElementById('openFile').click();
document.getElementById('openFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader;r.onload=()=>{try{Object.assign(state,JSON.parse(r.result));state.sel=null;draw()}catch{toast('올바른 프로젝트 파일이 아니에요')}};r.readAsText(f)};
document.getElementById('exportBtn').onclick=()=>{const a=document.createElement('a');a.download='canvas.png';a.href=cv.toDataURL('image/png');a.click()};
document.getElementById('addImg').onclick=()=>document.getElementById('imgFile').click();
document.getElementById('imgFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader;r.onload=()=>{const im=new Image();im.onload=()=>{saveHistory();const s=Math.min(500/im.width,500/im.height);cur().objs.push({type:'image',x:(state.W-im.width*s)/2,y:(state.H-im.height*s)/2,w:im.width*s,h:im.height*s,img:r.result,fill:'#fff',op:1,sw:0,stroke:'',shadow:false});state.sel=cur().objs.length-1;draw()};im.src=r.result};r.readAsDataURL(f)};
document.getElementById('noteSpeak').onclick=()=>{const t=document.getElementById('noteBox').value;if(t&&speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(t))}};
document.getElementById('noteBox').oninput=e=>cur().note=e.target.value;
function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1800)}
const authDialog=document.getElementById('authDialog');
function renderAuth(user){
 signedInUser=user;
 document.getElementById('loginBtn').hidden=!!user;
 document.getElementById('logoutBtn').hidden=!user;
 document.getElementById('authUser').textContent=user?.email||'로그인하면 클라우드 저장 가능';
 document.getElementById('cloudSaveBtn').disabled=!user;
 document.getElementById('cloudOpenBtn').disabled=!user;
 if(user&&authDialog.open)authDialog.close();
}
if(supabaseClient){
 renderAuth(null);
 supabaseClient.auth.getSession().then(({data,error})=>{
  if(error){toast(`로그인 상태를 확인하지 못했어요: ${error.message}`);return}
  renderAuth(data.session?.user||null);
 });
 supabaseClient.auth.onAuthStateChange((_event,session)=>renderAuth(session?.user||null));
}else{
 renderAuth(null);
 document.getElementById('authUser').textContent='Supabase SDK를 불러오지 못했어요';
 document.getElementById('loginBtn').disabled=true;
}
document.getElementById('loginBtn').onclick=()=>{
 document.getElementById('authHint').textContent='계정이 없으면 회원가입을 선택하세요.';
 authDialog.showModal();
};
document.getElementById('authCloseBtn').onclick=()=>authDialog.close();
document.getElementById('authForm').onsubmit=async e=>{
 e.preventDefault();
 if(!supabaseClient)return;
 const email=document.getElementById('authEmail').value.trim();
 const password=document.getElementById('authPassword').value;
 const {error}=await supabaseClient.auth.signInWithPassword({email,password});
 if(error){toast(`로그인 실패: ${error.message}`);return}
 authDialog.close();
 toast('로그인했어요');
};
document.getElementById('emailSignUpBtn').onclick=async()=>{
 if(!supabaseClient)return;
 const email=document.getElementById('authEmail').value.trim();
 const password=document.getElementById('authPassword').value;
 if(!document.getElementById('authEmail').reportValidity())return;
 if(password.length<6){toast('비밀번호는 6자 이상 입력해 주세요');return}
 const {data,error}=await supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname}});
 if(error){toast(`회원가입 실패: ${error.message}`);return}
 if(data.session){authDialog.close();toast('회원가입과 로그인이 완료됐어요')}
 else document.getElementById('authHint').textContent='인증 메일을 확인한 다음 로그인하세요. 메일을 받지 못하면 Supabase에서 이메일 인증 설정을 확인해 주세요.';
};
document.getElementById('logoutBtn').onclick=async()=>{
 const {error}=await supabaseClient.auth.signOut();
 if(error)toast(`로그아웃 실패: ${error.message}`);
};
document.getElementById('cloudSaveBtn').onclick=async()=>{
 if(!signedInUser)return;
 const title=prompt('클라우드 프로젝트 이름을 입력하세요','내 디자인');
 if(title===null||!title.trim())return;
 const {error}=await supabaseClient.from('canvas_projects').insert({owner_id:signedInUser.id,title:title.trim(),data:JSON.parse(JSON.stringify(state))});
 if(error){toast(`클라우드 저장 실패: ${error.message}`);return}
 toast('Supabase에 저장했어요');
};
document.getElementById('cloudOpenBtn').onclick=async()=>{
 if(!signedInUser)return;
 const {data:projects,error}=await supabaseClient.from('canvas_projects').select('id,title,updated_at').order('updated_at',{ascending:false}).limit(25);
 if(error){toast(`클라우드 목록을 불러오지 못했어요: ${error.message}`);return}
 if(!projects.length){toast('저장된 클라우드 프로젝트가 없어요');return}
 const choice=prompt(`열 프로젝트 번호를 입력하세요:\n${projects.map((p,i)=>`${i+1}. ${p.title} · ${new Date(p.updated_at).toLocaleString()}`).join('\n')}`);
 if(choice===null)return;
 const index=Number(choice)-1;
 if(!Number.isInteger(index)||index<0||index>=projects.length){toast('올바른 번호를 입력해 주세요');return}
 const {data:project,error:loadError}=await supabaseClient.from('canvas_projects').select('data').eq('id',projects[index].id).single();
 if(loadError){toast(`프로젝트를 열지 못했어요: ${loadError.message}`);return}
 if(!project.data||!Array.isArray(project.data.pages)){toast('프로젝트 데이터 형식이 올바르지 않아요');return}
 Object.assign(state,project.data,{sel:null});history=[];future=[];draw();toast('클라우드 프로젝트를 열었어요');
};
const fonts=[['Noto Sans KR','Noto Sans KR'],['Jua','Jua'],['Do Hyeon','Do Hyeon'],['Black Han Sans','Black Han Sans'],['Gaegu','Gaegu'],['Gowun Dodum','Gowun Dodum'],['Nanum Pen Script','Nanum Pen Script']];
const ps=document.getElementById('pFont');fonts.forEach(([v,t])=>ps.add(new Option(t,v)));ps.onchange=e=>{if(state.sel!==null){cur().objs[state.sel].font=e.target.value;draw()}};
function makeTemplates(){const box=document.getElementById('tpls'),names=['포스터','프레젠테이션','배너','카드','SNS'];names.forEach((n,i)=>{const b=document.createElement('button'),c=document.createElement('canvas');c.width=160;c.height=100;const x=c.getContext('2d');const cols=['#f8b7b8','#b9b6ef','#d8c89e','#9bc8bd','#f2a7cb'];x.fillStyle=cols[i];x.fillRect(0,0,160,100);x.fillStyle='#fff';x.fillRect(18,18,124,64);b.append(c,n);b.onclick=()=>{saveHistory();cur().objs=[{type:'rect',x:190,y:190,w:700,h:700,fill:cols[i],radius:60,stroke:'',sw:0,op:1,shadow:true,rotation:0},{type:'text',x:250,y:390,w:580,h:180,text:n,size:86,font:'Jua',fill:'#30264f',bold:true,align:'center',op:1,stroke:'',sw:0,shadow:false}];draw();toast(n+' 템플릿 적용됨')};box.append(b)})}
makeTemplates();draw();setZoom(.48);
