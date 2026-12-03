
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S={set:{mosque:'اسم المسجد',course:'مالايسع المسلم جهله',sheikh:''},stu:[],ses:[],att:{}};
let F={a:'',b:''};let tab='dash',cur=null,q='',db=null;
// ---------- local database (IndexedDB, fallback localStorage) ----------
// ---------- helpers ----------
const fd=d=>{try{return new Date(d+'T12:00').toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'numeric',year:'numeric'})}catch(e){return d}};
const today=()=>new Date().toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function fs(){return S.ses.filter(x=>(!F.a||x.date>=F.a)&&(!F.b||x.date<=F.b))}
function rank(){const ss=fs(),n=ss.length||1;return S.stu.map(s=>{let c=0,l=0;ss.forEach(x=>{const v=(S.att[x.id]||{})[s.id];if(v===true)c++;else if(v)l++});return{...s,c:c+l,l,p:Math.round((c+l*.5)*100/n)}}).sort((a,b)=>b.p-a.p||b.c-a.c||a.name.localeCompare(b.name,'ar'))}
function lgo(i){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=128;c.getContext('2d').drawImage(im,0,0,128,128);S.set.logo=c.toDataURL('image/png');save();render()};im.src=r.result};r.readAsDataURL(f)}
function vDash(){const ss=S.ses,n=ss.length,r=rank(),N=S.stu.length;const per=ss.map(x=>{const a=S.att[x.id]||{};return{d:x.date,k:S.stu.filter(s=>a[s.id]).length}});const avg=n&&N?Math.round(per.reduce((t,p)=>t+p.k,0)*100/(n*N)):0;const last=per[per.length-1];const L=ss.slice(-2),ab=n>1?S.stu.filter(s=>L.every(x=>!(S.att[x.id]||{})[s.id])):[];
const bx=(v,l,c)=>`<div class="card sc" style="--c:${c}"><span class="big" style="color:${c}">${v}</span>${l}</div>`;
return `<div class="row" style="gap:10px;margin-bottom:12px">${bx(N,'👥 الطلاب','var(--bl2)')}${bx(n,'📅 الدروس','var(--bl2)')}${bx(avg+'%','📈 متوسط الحضور','var(--gr)')}${bx(last?last.k:0,'✅ حضور آخر درس','var(--gr)')}${bx(r.filter(s=>s.p>=80).length,'⭐ منتظمون (80%+)','var(--gr)')}${bx(r.filter(s=>s.c==0).length,'⚠️ لم يحضروا أبدًا','var(--rd)')}</div>
<div class="card"><b>📊 الحضور في آخر الدروس</b><div style="display:flex;gap:4px;align-items:flex-end;height:150px;margin-top:10px">${per.slice(-12).map(p=>`<div style="flex:1;text-align:center;font-size:13px"><div style="background:linear-gradient(180deg,#34c47c,var(--gr));height:${N?p.k*110/N:0}px;border-radius:10px 10px 4px 4px"></div>${p.k}<br><small>${p.d.slice(5)}</small></div>`).join('')}</div></div>
${wCard()}<div class="card"><b>🏆 الأوائل</b>${r.slice(0,3).map((s,i)=>`<div class="st" style="margin:8px 0 0"><b>${['🥇','🥈','🥉'][i]} ${esc(s.name)}</b><span class="pill">${s.p}%</span></div>`).join('')}</div>
<div class="card"><b>⚠️ غائبون عن آخر درسين (${ab.length})</b><p style="color:var(--mut)">${ab.slice(0,12).map(s=>esc(s.name)).join('، ')||'—'}</p></div>`}
function head(){themeApply();document.documentElement.style.setProperty('--bl',S.set.color||'#0a3d91');$('#h1').innerHTML=(S.set.logo&&tab!='wird'?`<img src="${S.set.logo}" style="height:40px;width:40px;vertical-align:middle;border-radius:10px;margin-left:8px">`:'')+esc(tab=='wird'?wn():S.set.mosque);$('#h2').textContent=tab=='wird'?WSUB:S.set.course+(S.set.sheikh?' — '+S.set.sheikh:'')}
function nav(){const t=[['dash','🏠','الرئيسية'],['att','✅','الحضور'],['wird','📿','الورد المجمع'],['stu','👥','الطلاب'],['rep','📊','التقارير'],['set','⚙️','الإعدادات']];
$('#nav').innerHTML='<div class="br"><b>📖</b><span>سجل حضور الدروس</span></div>'+t.map(x=>`<button class="${tab==x[0]?'on':''}" onclick="go('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('')}
function go(t){tab=t;render()}
function render(){head();nav();const m=$('#main');m.innerHTML={dash:vDash,att:vAtt,wird:vWird,stu:vStu,rep:vRep,set:vSet}[tab]()}
// ---------- attendance ----------
function vAtt(){S.ses.sort((a,b)=>a.date<b.date?-1:1);if(!cur||!S.ses.find(x=>x.id==cur))cur=S.ses.length?S.ses[S.ses.length-1].id:null;
const a=S.att[cur]||{};const cnt=S.stu.filter(s=>a[s.id]).length;
let h=`<div class="card"><div class="row"><input type="date" id="nd" value="${today()}"><button class="btn g" onclick="addSes()">+ درس جديد</button></div>`;
if(cur)h+=`<div class="row" style="margin-top:10px"><select onchange="cur=this.value;render()">${S.ses.map(x=>`<option value="${x.id}" ${x.id==cur?'selected':''}>${fd(x.date)}</option>`).join('')}</select><button class="btn r" style="flex:0" onclick="delSes()">🗑</button></div>`;
h+='</div>';
if(!cur)return h+'<div class="card" style="text-align:center">أضف درساً جديداً لبدء تسجيل الحضور</div>';
h+=`<div class="card row"><b style="font-size:20px;color:var(--gr)">حاضر ${cnt} / ${S.stu.length}</b><button class="btn l" onclick="allAtt(1)">الكل</button><button class="btn l" onclick="allAtt(0)">مسح</button></div>
<div style="text-align:center;color:var(--mut);margin-bottom:8px">اضغط: ✓ حاضر ← ⏱ متأخر ← ✕ غائب</div><input placeholder="🔍 بحث عن اسم" value="${esc(q)}" oninput="q=this.value;lst()" style="margin-bottom:10px"><div id="lst">${rows()}</div>`;return h}
function rows(){const a=S.att[cur]||{};return S.stu.filter(s=>s.name.includes(q)).map(s=>`<div class="st ${a[s.id]===true?'p':a[s.id]?'lt':''}" onclick="tg('${s.id}')"><div class="av" style="background:hsl(${(s.name.charCodeAt(0)*47)%360} 55% 45%)">${esc(s.name[0]||'')}</div><b>${esc(s.name)}</b><div class="tg">${a[s.id]===true?'✓ حاضر':a[s.id]?'⏱ متأخر':'✕ غائب'}</div></div>`).join('')}
function lst(){$('#lst').innerHTML=rows()}
function tg(id){const a=S.att[cur]=S.att[cur]||{};a[id]=!a[id]?true:a[id]===true?'l':false;save();render()}
function allAtt(v){const a=S.att[cur]={};if(v)S.stu.forEach(s=>a[s.id]=true);save();render()}
function addSes(){const d=$('#nd').value;if(!d)return;let x=S.ses.find(s=>s.date==d);if(!x){x={id:uid(),date:d};S.ses.push(x);S.att[x.id]={}}cur=x.id;save();render()}
function delSes(){if(confirm('حذف هذا الدرس وحضوره؟')){S.ses=S.ses.filter(x=>x.id!=cur);delete S.att[cur];cur=null;save();render()}}
// ---------- wird ----------
let HY=0,curF=null,WT=0,_fc={};const WSUB='رفع الورد الأسبوعي (ولا تعد عيناك عنهم)',wn=()=>{const w=S.set.wird;return !w||w.includes('رفع الورد الأسبوعي')?'الورد المجمع':w};
function dk(){return S.set.theme?S.set.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches}
function themeApply(){const r=document.documentElement;S.set.theme?r.setAttribute('data-theme',S.set.theme):r.removeAttribute('data-theme');$('#tb').textContent=dk()?'☀️':'🌙'}
function tgl(){S.set.theme=dk()?'light':'dark';save();head()}
const HO={timeZone:'UTC'},HF=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{...HO,year:'numeric',month:'numeric',day:'numeric'}),HL=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{...HO,day:'numeric',month:'long',year:'numeric'}),GL=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{...HO,day:'numeric',month:'numeric',year:'numeric'});
function hy(d){const o={};HF.formatToParts(d).forEach(p=>o[p.type]=p.value);return parseInt(o.year)}
function fridays(y){if(_fc[y])return _fc[y];const b=Math.floor((Date.UTC(622,6,16)+(y-1)*354.367*864e5)/864e5)*864e5+432e5,o=[];for(let i=-45;i<420;i++){const d=new Date(b+i*864e5);if(d.getUTCDay()==5&&hy(d)==y)o.push(d.toISOString().slice(0,10))}return _fc[y]=o}
const flab=d=>{const t=new Date(d+'T12:00:00Z');return HL.format(t)+' — '+GL.format(t)};
function curY(){return HY||(HY=hy(new Date()))}
function wrank(){const fr=fridays(curY()).filter(d=>!(S.wo||{})[d]&&d<=today());WT=fr.length;const n=WT||1;return WS().map(s=>{const c=fr.filter(d=>((S.wd||{})[d]||{})[s.id]).length;return{...s,c,p:Math.round(c*100/n)}}).sort((a,b)=>b.c-a.c||a.name.localeCompare(b.name,'ar'))}
function vWird(){const y=curY(),all=fridays(y),off=S.wo||{},act=all.filter(d=>!off[d]);
if(!curF||!all.includes(curF)){const t=today();curF=[...all].reverse().find(d=>d<=t)||all[0]}
const a=(S.wd||{})[curF]||{},isOff=!!off[curF],dn=WS().filter(s=>a[s.id]).length;
let h=`<div class="card"><b style="font-size:20px">📿 ${esc(wn())}</b><div class="row" style="margin-top:10px"><select onchange="HY=+this.value;curF=null;render()">${[y-3,y-2,y-1,y,y+1].map(v=>`<option value="${v}" ${v==y?'selected':''}>عام ${v} هـ</option>`).join('')}</select></div><div class="row" style="margin-top:10px"><select onchange="curF=this.value;render()">${all.map((d,i)=>`<option value="${d}" ${d==curF?'selected':''}>${i+1}. ${flab(d)}${off[d]?' (إجازة)':''}</option>`).join('')}</select><button class="btn ${isOff?'g':'l'}" style="flex:0;white-space:nowrap" onclick="wOff()">${isOff?'تفعيل':'إجازة'}</button></div><p style="margin:10px 0 0;color:var(--mut)">إجمالي الجمع في العام: ${all.length} • المفعّلة: ${act.length}</p></div>`;
if(isOff)h+='<div class="card" style="text-align:center">هذه الجمعة إجازة ولا تُحسب في الورد</div>';
else h+=`<div class="card row"><b style="font-size:20px;color:var(--gr)">رفعوا ${dn} / ${WS().length}</b><button class="btn l" onclick="wAll(1)">الكل</button><button class="btn l" onclick="wAll(0)">مسح</button></div>`+WS().map(s=>`<div class="st ${a[s.id]?'p':''}" onclick="wt('${s.id}')"><div class="av" style="background:hsl(${(s.name.charCodeAt(0)*47)%360} 55% 45%)">${esc(s.name[0]||'')}</div><b>${esc(s.name)}</b><div class="tg">${a[s.id]?'✓ رفع':'✕ لم يرفع'}</div></div>`).join('');
const r=wrank();
h+=`<div class="row" style="margin:14px 0 8px"><button class="btn" onclick="sheetPdf(wSheet())">📄 PDF — السنة كاملة</button><button class="btn g" onclick="sheetImg(wSheet())">🖼 صورة HD — السنة كاملة</button></div><div class="row" style="margin-bottom:14px"><button class="btn l" onclick="pw()">🏆 تكريم الأوائل PDF</button><button class="btn l" onclick="iw()">🏆 صورة التكريم</button></div><div class="card"><b>🏆 الحصاد السنوي — عام ${y} هـ (${WT} جمعة منقضية)</b>`+r.map((s,i)=>`<div class="st" style="margin:8px 0 0;flex-wrap:wrap"><b>${i+1}. ${esc(s.name)}</b><span class="pill">${s.c}/${WT}</span><span style="color:var(--mut);width:48px;text-align:left">${s.p}%</span><div style="flex-basis:100%;height:8px;border-radius:6px;background:var(--soft)"><div style="width:${s.p}%;height:100%;border-radius:6px;background:var(--gr)"></div></div></div>`).join('')+'</div>'+wMgmt();return h}
function wt(id){S.wd=S.wd||{};const a=S.wd[curF]=S.wd[curF]||{};a[id]=!a[id];save();render()}
function wAll(v){S.wd=S.wd||{};const a=S.wd[curF]={};if(v)WS().forEach(s=>a[s.id]=true);save();render()}
function wOff(){S.wo=S.wo||{};if(S.wo[curF])delete S.wo[curF];else S.wo[curF]=true;save();render()}
function pw(){pdf(wrank(),'📿 '+wn()+' — عام '+curY()+' هـ')}function iw(){img(wrank(),'📿 '+wn()+' — عام '+curY()+' هـ')}
function wCard(){const y=curY(),all=fridays(y),off=S.wo||{},t=today(),past=all.filter(d=>d<=t&&!off[d]);if(!past.length)return '';const a=(S.wd||{})[past[past.length-1]]||{};return `<div class="card"><b>📿 ${esc(wn())}</b><div class="row" style="margin-top:10px;gap:10px;text-align:center"><div><span class="big" style="color:var(--gr)">${WS().filter(s=>a[s.id]).length}/${WS().length}</span>رفعوا آخر جمعة</div><div><span class="big" style="color:var(--bl2)">${past.length}</span>جمعة من ${all.length} (عام ${y})</div><div><span class="big" style="color:var(--rd)">${WS().filter(s=>S.stu.some(t=>t.name.trim()==s.name.trim())).length}</span>🔗 مشتركون مع الدروس</div></div></div>`}
const WS=()=>S.wstu=S.wstu||[];
function wAdd(){$('#wbulk').value.split('\n').map(x=>x.trim()).filter(Boolean).forEach(n=>{if(!WS().some(s=>s.name==n))S.wstu.push({id:uid(),name:n})});save();render()}
function wImp(){S.stu.forEach(s=>{if(!WS().some(w=>w.name.trim()==s.name.trim()))S.wstu.push({id:uid(),name:s.name})});save();render()}
function wRen(id){const s=WS().find(x=>x.id==id),n=prompt('الاسم',s.name);if(n&&n.trim()){s.name=n.trim();save();render()}}
function wDel(id){if(confirm('حذف الطالب من الورد؟')){S.wstu=WS().filter(x=>x.id!=id);save();render()}}
function wMgmt(){return `<div class="card" style="margin-top:14px"><b>👥 طلاب الورد (${WS().length}) — منفصلون عن طلاب الدروس</b><textarea id="wbulk" placeholder="أسماء طلاب الورد، كل اسم في سطر" style="margin-top:10px"></textarea><div class="row" style="margin-top:8px"><button class="btn g" onclick="wAdd()">+ إضافة</button><button class="btn l" onclick="wImp()">⬇️ استيراد من طلاب الدروس</button></div></div>`+WS().map(s=>`<div class="st"><b>${esc(s.name)}${S.stu.some(t=>t.name.trim()==s.name.trim())?' <small style="color:var(--bl2)">🔗 مشترك مع الدروس</small>':''}</b><button class="btn l" onclick="wRen('${s.id}')">✏️</button><button class="btn r" onclick="wDel('${s.id}')">🗑</button></div>`).join('')}
function hp(d){const o={};HF.formatToParts(new Date(d+'T12:00:00Z')).forEach(p=>o[p.type]=p.value);return o.day+'/'+o.month+'/'+o.year}
function aSheet(){const ss=fs(),r=rank();return{T:'📅 '+S.set.course+' — حضور السنة كاملة',sub:S.set.mosque+(F.a||F.b?' • من '+(F.a||'…')+' إلى '+(F.b||'…'):''),cols:ss.map(x=>fd(x.date)),tot:ss.length,rows:r.map(s=>({n:s.name,c:s.c,p:s.p,m:ss.map(x=>{const v=(S.att[x.id]||{})[s.id];return v===true?1:v?2:0})}))}}
function wSheet(){const y=curY(),all=fridays(y),off=S.wo||{},t=today(),r=wrank();return{T:'📿 '+wn()+' — عام '+y+' هـ',sub:WSUB,cols:all.map(d=>hp(d)+' هـ • '+d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4)),tot:WT,rows:r.map(s=>({n:s.name,c:s.c,p:s.p,m:all.map(d=>off[d]?3:d>t?4:(((S.wd||{})[d]||{})[s.id]?1:0))}))}}
const SC=['#f08c8c','#1e9e5a','#f59e0b','#cfd6e4','#edf0f6'],LG=['غائب / لم يرفع','حاضر / رفع','متأخر','إجازة'];
function sheetPdf(o){const n=o.rows.length||1,N=o.cols.length||1,rot=n>8,hh=rot?32:14,rh=Math.max(3.6,Math.min(8,(297-28-12-hh-14-8)/N)),fz=Math.min(3.6,rh*.78),tf=n>12?2.6:3.4;
const th='<th style="width:48mm">التاريخ</th>'+o.rows.map(r=>rot?`<th class="vn"><span>${esc(r.n)}</span></th>`:`<th style="font-size:3.6mm;white-space:normal;height:${hh}mm">${esc(r.n)}</th>`).join('')+'<th style="width:15mm">اليوم</th>';
const bd=o.cols.map((lb,j)=>{const ms=o.rows.map(r=>r.m[j]),off=ms.length&&ms.every(v=>v==3),cnt=ms.filter(v=>v==1||v==2).length;return `<tr style="height:${rh}mm"><td class="nm" style="font-size:${fz}mm">${esc(lb)}</td>`+ms.map(v=>`<td class="c${v}"></td>`).join('')+`<td class="tt" style="font-size:${fz}mm">${off?'إجازة':cnt+'/'+n}</td></tr>`}).join('');
const ft=`<tr style="height:7mm"><td class="nm" style="font-size:3.6mm">الإجمالي</td>`+o.rows.map(r=>`<td class="tt" style="font-size:${tf}mm">${r.c}/${o.tot}</td>`).join('')+'<td class="tt"></td></tr><tr style="height:7mm"><td class="nm" style="font-size:3.6mm;color:#d92d2d">النسبة</td>'+o.rows.map(r=>`<td class="tt" style="color:#d92d2d;font-size:${tf}mm">${r.p}%</td>`).join('')+'<td class="tt"></td></tr>';
const lg=LG.map((t,k)=>`<span style="display:inline-block;width:4mm;height:4mm;background:${SC[k]};vertical-align:middle;margin:0 2mm 0 1mm"></span>${t}`).join(' &nbsp; ');
$('#print').innerHTML=`<div class="pg"><div class="ph" style="padding:5mm"><h1 style="font-size:26px">${esc(o.T)}</h1><h2 style="font-size:16px">${esc(o.sub)}</h2></div><table class="ym"><thead><tr>${th}</tr></thead><tbody>${bd}</tbody><tfoot>${ft}</tfoot></table><div class="pf" style="font-size:13px;padding:3mm">${lg} • ${new Date().toLocaleDateString('ar-EG-u-nu-latn')}</div></div>`;
$('#pgst').textContent='';setTimeout(()=>window.print(),150)}
function sheetImg(o){const n=o.rows.length||1,N=o.cols.length||1,W=2480,F0='Cairo,Tahoma,Arial',rot=n>6,hh=rot?300:220,top=330,rh=Math.max(54,Math.min(110,(3508-top-hh-172-190)/N)),H=Math.max(3508,Math.ceil(top+hh+N*rh+172+190)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.direction='rtl';
x.fillStyle='#fff';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,300);g.addColorStop(0,S.set.color||'#0a3d91');g.addColorStop(1,'#1565d8');x.fillStyle=g;x.fillRect(0,0,W,300);
x.fillStyle='#fff';x.textAlign='center';x.font='bold 84px '+F0;x.fillText(o.T,W/2,130,W-160);x.font='52px '+F0;x.fillText(o.sub,W/2,225,W-160);
const R=W-60,dw=560,tw=170,xr=R-dw,cw=Math.min(190,(xr-60-tw)/n),tx=xr-n*cw-tw;
x.fillStyle='#0a3d91';x.textAlign='center';x.font='bold 44px '+F0;x.fillText('التاريخ',R-dw/2,top+hh-24);x.fillText('اليوم',tx+tw/2,top+hh-24);
o.rows.forEach((r,j)=>{const cx=xr-(j+.5)*cw;x.fillStyle='#0a3d91';
if(rot){x.save();x.translate(cx+16,top+hh-12);x.rotate(-Math.PI/2);x.textAlign='left';x.font=`bold ${Math.min(46,cw*.5)}px ${F0}`;x.fillText(r.n,0,0,hh-30);x.restore()}
else{x.textAlign='center';x.font=`bold ${Math.min(44,cw*.2)}px ${F0}`;const ln=[''];r.n.split(' ').forEach(w=>{const t=(ln[ln.length-1]+' '+w).trim();if(x.measureText(t).width>cw-14&&ln[ln.length-1])ln.push(w);else ln[ln.length-1]=t});ln.forEach((t,k)=>x.fillText(t,cx,top+hh-24-(ln.length-1-k)*54,cw-10))}});
o.cols.forEach((lb,i)=>{const y=top+hh+i*rh,ms=o.rows.map(r=>r.m[i]),off=ms.every(v=>v==3),cnt=ms.filter(v=>v==1||v==2).length;
if(i%2==0){x.fillStyle='#eef3fc';x.fillRect(60,y,W-120,rh)}
x.fillStyle='#14213d';x.textAlign='right';x.font=`bold ${rh*.5}px ${F0}`;x.fillText(lb,R-18,y+rh*.7,dw-30);
ms.forEach((v,j)=>{x.fillStyle=SC[v];x.beginPath();x.roundRect(xr-(j+1)*cw+4,y+5,cw-8,rh-10,10);x.fill()});
x.fillStyle='#14213d';x.textAlign='center';x.font=`bold ${rh*.46}px ${F0}`;x.fillText(off?'إجازة':cnt+'/'+n,tx+tw/2,y+rh*.68,tw-10)});
const ty=top+hh+N*rh;x.fillStyle='#dfe8f7';x.fillRect(60,ty,W-120,172);x.textAlign='right';x.font='bold 50px '+F0;x.fillStyle='#0a3d91';x.fillText('الإجمالي',R-18,ty+66);x.fillStyle='#d92d2d';x.fillText('النسبة',R-18,ty+144);
o.rows.forEach((r,j)=>{const cx=xr-(j+.5)*cw;x.textAlign='center';x.font=`bold ${Math.min(50,cw*.3)}px ${F0}`;x.fillStyle='#14213d';x.fillText(r.c+'/'+o.tot,cx,ty+66,cw-6);x.fillStyle='#d92d2d';x.fillText(r.p+'%',cx,ty+144,cw-6)});
x.fillStyle='#1e9e5a';x.fillRect(0,H-150,W,150);x.font='bold 48px '+F0;x.textAlign='right';let lx=W-120;
LG.forEach((t,k)=>{x.fillStyle=SC[k];x.fillRect(lx-50,H-105,50,50);x.fillStyle='#fff';x.fillText(t,lx-70,H-62);lx-=x.measureText(t).width+190});
$('#ov').innerHTML=`<div class="md"><p>اضغط مطولاً على الصورة لحفظها</p><img src="${c.toDataURL('image/png')}"><br><br><button class="btn l" onclick="$('#ov').innerHTML=''">إغلاق</button></div>`}
// ---------- students ----------
function vStu(){return `<div class="card"><textarea id="bulk" placeholder="اكتب أسماء الطلاب، كل اسم في سطر"></textarea><button class="btn g" style="width:100%;margin-top:8px" onclick="addStu()">+ إضافة الأسماء</button></div>
<div class="card" style="text-align:center"><b>طلاب الدروس: ${S.stu.length}</b></div>`+S.stu.map(s=>`<div class="st"><b>${esc(s.name)}</b><button class="btn l" onclick="ren('${s.id}')">✏️</button><button class="btn r" onclick="del('${s.id}')">🗑</button></div>`).join('')}
function addStu(){$('#bulk').value.split('\n').map(x=>x.trim()).filter(Boolean).forEach(n=>S.stu.push({id:uid(),name:n}));save();render()}
function ren(id){const s=S.stu.find(x=>x.id==id);const n=prompt('الاسم',s.name);if(n&&n.trim()){s.name=n.trim();save();render()}}
function del(id){if(confirm('حذف الطالب؟')){S.stu=S.stu.filter(x=>x.id!=id);save();render()}}
// ---------- reports ----------
function vRep(){const r=rank();const cl=['#d4a017','#8a97ad','#b4683a'];
let h=`<div class="card"><b>🗓 الفترة</b><div class="row" style="margin-top:8px"><input type="date" value="${F.a}" onchange="F.a=this.value;render()"><input type="date" value="${F.b}" onchange="F.b=this.value;render()"><button class="btn l" style="flex:0" onclick="F={a:'',b:''};render()">✕</button></div></div><div class="row" style="margin-bottom:8px"><button class="btn" onclick="sheetPdf(aSheet())">📄 PDF — السنة كاملة</button><button class="btn g" onclick="sheetImg(aSheet())">🖼 صورة HD — السنة كاملة</button></div><div class="row" style="margin-bottom:12px"><button class="btn l" onclick="pdf()">🏆 تكريم الأوائل PDF</button><button class="btn l" onclick="img()">🏆 صورة التكريم</button></div>`;
if(!r.length)return h+'<div class="card">لا يوجد طلاب بعد</div>';
h+='<div class="card"><b>🏆 الأكثر حضوراً</b></div><div class="pod">'+[1,0,2].filter(i=>r[i]).map(i=>`<div style="background:${cl[i]};padding-top:${i==0?30:14}px"><span class="big">${['🥇','🥈','🥉'][i]}</span>${esc(r[i].name)}<br>${r[i].c} درس</div>`).join('')+'</div>';
h+=`<div class="card"><div class="row" style="margin-bottom:8px"><b>عدد الدروس: ${fs().length} • الترتيب حسب الانضباط (التأخير = نصف حضور)</b></div>`+r.map((s,i)=>`<div class="st" style="margin:0 0 6px"><b>${i+1}. ${esc(s.name)}</b><span class="pill">${s.c}</span><span style="color:var(--mut);width:48px;text-align:left">${s.p}%</span></div>`).join('')+'</div>';
const ss=fs().slice(-6);
h+='<div class="card tw"><table><tr><th>الاسم</th>'+ss.map(x=>`<th>${x.date.slice(5)}</th>`).join('')+'</tr>'+S.stu.map(s=>`<tr><td>${esc(s.name)}</td>`+ss.map(x=>(S.att[x.id]||{})[s.id]?'<td style="color:var(--gr)">✔</td>':'<td style="color:var(--rd)">✘</td>').join('')+'</tr>').join('')+'</table></div>';return h}
function pdf(R,T){const r=R||rank();const ss=fs().slice(-7);
const hd=`<div class="ph"><h1>${S.set.logo&&!R?`<img src="${S.set.logo}" style="height:20mm;vertical-align:middle;border-radius:4mm;margin-left:4mm">`:''}${esc(R?wn():S.set.mosque)}</h1><h2>${R?esc(WSUB):esc(S.set.course)+(S.set.sheikh?' — '+esc(S.set.sheikh):'')}</h2></div>`;
const ft=`<div class="pf">${F.a||F.b?'الفترة '+(F.a||'…')+' إلى '+(F.b||'…')+' • ':''}${R?'عدد الجمع '+WT:'عدد الدروس '+fs().length} • عدد الطلاب ${S.stu.length} • ${new Date().toLocaleDateString('ar-EG-u-nu-latn')}</div>`;
const med=['🥇','🥈','🥉'];
let p1=`<div class="pg">${hd}<div style="text-align:center;font-size:30px;font-weight:800;color:#0a3d91;padding:5mm">${T||'🏆 تكريم الأكثر حضوراً وانضباطاً'}</div>`+r.slice(0,22).map((s,i)=>`<div class="pr"><span class="n">${i+1}</span><b>${i<3?med[i]+' ':''}${esc(s.name)}</b><em>${s.c}${R?' / '+WT:' درس'}</em><span style="color:#d92d2d;width:20mm">${s.p}%</span></div>`).join('')+ft+'</div>';
let rest=r.slice(22);
let p2=rest.length?`<div class="pg">${hd}`+rest.map((s,i)=>`<div class="pr"><span class="n">${i+23}</span><b>${esc(s.name)}</b><em>${s.c}${R?' / '+WT:' درس'}</em><span style="width:20mm">${s.p}%</span></div>`).join('')+ft+'</div>':'';
let p3=R?'':`<div class="pg">${hd}<table style="font-size:20px;margin:6mm auto;width:194mm"><tr style="background:#0a3d91;color:#fff"><th>الاسم</th>`+ss.map(x=>`<th>${x.date.slice(5)}</th>`).join('')+'<th>الإجمالي</th></tr>'+r.map(s=>`<tr><td style="text-align:right;font-weight:700">${esc(s.name)}</td>`+ss.map(x=>(S.att[x.id]||{})[s.id]?'<td style="color:#1e9e5a;font-size:24px">✔</td>':'<td style="color:#d92d2d;font-size:24px">✘</td>').join('')+`<td><b>${s.c}</b></td></tr>`).join('')+`</table>${ft}</div>`;
$('#pgst').textContent='';$('#print').innerHTML=p1+p2+p3;setTimeout(()=>window.print(),150)}
function img(R,T){const r=R||rank(),W=2480,H=3508,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.direction='rtl';x.textAlign='right';
x.fillStyle='#fff';x.fillRect(0,0,W,H);let g=x.createLinearGradient(0,0,W,600);g.addColorStop(0,S.set.color||'#0a3d91');g.addColorStop(1,'#1565d8');x.fillStyle=g;x.fillRect(0,0,W,600);
x.fillStyle='#fff';x.textAlign='center';x.font='bold 150px Cairo,Tahoma,Arial';x.fillText(R?wn():S.set.mosque,W/2,270);x.font='100px Cairo,Tahoma,Arial';x.fillText(R?WSUB:S.set.course+(S.set.sheikh?' — '+S.set.sheikh:''),W/2,430,W-200);
x.fillStyle='#0a3d91';x.font='bold 100px Cairo,Tahoma,Arial';x.fillText(T||'🏆 تكريم الأكثر حضوراً وانضباطاً',W/2,760,W-200);
const n=Math.min(r.length,20),top=860,rh=Math.min(130,(H-top-260)/Math.max(n,1)),cl=['#d4a017','#8a97ad','#b4683a'];
r.slice(0,n).forEach((s,i)=>{const y=top+i*rh;if(i%2==0){x.fillStyle='#eef3fc';x.fillRect(100,y,W-200,rh-6)}
x.fillStyle=cl[i]||'#0a3d91';x.beginPath();x.arc(W-190,y+rh/2-3,rh*.38,0,7);x.fill();x.fillStyle='#fff';x.textAlign='center';x.font=`bold ${rh*.4}px Cairo,Tahoma,Arial`;x.fillText(i+1,W-190,y+rh*.64);
x.fillStyle='#14213d';x.textAlign='right';x.font=`bold ${rh*.5}px Cairo,Tahoma,Arial`;x.fillText(s.name,W-300,y+rh*.66);
x.fillStyle='#1e9e5a';x.beginPath();x.roundRect(380,y+rh*.15,360,rh*.65,40);x.fill();x.fillStyle='#fff';x.textAlign='center';x.font=`bold ${rh*.4}px Cairo,Tahoma,Arial`;x.fillText(s.c+(R?' / '+WT:' درس'),560,y+rh*.62);
x.fillStyle='#d92d2d';x.fillText(s.p+'%',250,y+rh*.62)});
x.fillStyle='#1e9e5a';x.fillRect(0,H-170,W,170);x.fillStyle='#fff';x.font='bold 70px Cairo,Tahoma,Arial';x.fillText(`${R?'عدد الجمع '+WT:'عدد الدروس '+fs().length} • عدد الطلاب ${S.stu.length} • ${new Date().toLocaleDateString('ar-EG-u-nu-latn')}`,W/2,H-60);
$('#ov').innerHTML=`<div class="md"><p>اضغط مطولاً على الصورة لحفظها</p><img src="${c.toDataURL('image/png')}"><br><br><button class="btn l" onclick="$('#ov').innerHTML=''">إغلاق</button></div>`}
// ---------- settings ----------
function vSet(){return `<div class="card"><label>اسم المسجد</label><input id="s1" value="${esc(S.set.mosque)}"><br><br><label>اسم الدورة / السلسلة</label><input id="s2" value="${esc(S.set.course)}"><br><br><label>اسم الشيخ (اختياري)</label><input id="s3" value="${esc(S.set.sheikh)}"><br><br><label>اسم نشاط الورد</label><input id="s5" value="${esc(wn())}"><br><br><label>لون الهوية</label><input id="s4" type="color" value="${S.set.color||'#0a3d91'}" style="height:56px"><br><br><label>شعار المسجد (صورة)</label><input type="file" accept="image/*" onchange="lgo(this)"><br><br><button class="btn g" style="width:100%" onclick="ss()">💾 حفظ</button></div>
<div class="card"><b>نسخة احتياطية</b><textarea id="bk">${esc(JSON.stringify(S))}</textarea><div class="row" style="margin-top:8px"><button class="btn" onclick="navigator.clipboard&&navigator.clipboard.writeText($('#bk').value)">نسخ</button><button class="btn l" onclick="rs()">استعادة</button></div></div>
<div class="card"><button class="btn r" style="width:100%;margin-bottom:8px" onclick="nw()">🔄 دورة جديدة (مسح الحضور والطلاب)</button><button class="btn l" style="width:100%" onclick="sessionStorage.removeItem('in');location.reload()">تسجيل الخروج</button></div>`}
function ss(){S.set={...S.set,mosque:$('#s1').value||'المسجد',course:$('#s2').value||'الدورة',sheikh:$('#s3').value,color:$('#s4').value,wird:$('#s5').value||wn()};save();render()}
function rs(){try{const o=JSON.parse($('#bk').value);if(o.stu&&o.ses){S=o;save();render()}}catch(e){alert('نص غير صالح')}}
function nw(){if(confirm('سيتم مسح كل الطلاب والحضور. متأكد؟')){S.stu=[];S.ses=[];S.att={};cur=null;S.wd={};S.wo={};S.wstu=[];curF=null;save();render()}}
// ---------- login ----------



/* ================= Instinct cloud layer (auth + sync) ================= */
const CFG = window.APP_CONFIG || {};
const SB_URL = String(CFG.supabaseUrl || '').replace(/\/+$/, '');
const SB_KEY = CFG.supabaseAnonKey || '';
const APP_ID = CFG.app || 'app';
const CLOUD = !!(SB_URL && SB_KEY);
const LS_DOC = 'doc_' + APP_ID, LS_AUTH = 'auth_' + APP_ID, LS_SNAP = 'snap_' + APP_ID;
let AUTH = null, REMOTE_TS = 0, SYNC_MSG = '', PUSH_T = null, PUSHING = false, DIRTY = false, NEEDS_ACCESS = false, MODE = 'in';

const jget = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } };
const jset = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };

function api(path, opt) {
  opt = opt || {};
  const h = { apikey: SB_KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) };
  if (AUTH && AUTH.access_token) h.Authorization = 'Bearer ' + AUTH.access_token;
  return fetch(SB_URL + path, { ...opt, headers: h });
}
function setAuth(j, email) {
  AUTH = { access_token: j.access_token, refresh_token: j.refresh_token, email: (j.user && j.user.email) || email || '', exp: Date.now() + (((j.expires_in || 3600) - 90) * 1000) };
  jset(LS_AUTH, AUTH);
}
const LS_DEV = 'dev_' + APP_ID;
function rememberDevice(e, p) { try { jset(LS_DEV, { e: e, p: p }); document.cookie = 'devkeep_' + APP_ID + '=' + encodeURIComponent(JSON.stringify({ e: e, p: p })) + ';path=/;max-age=63072000;SameSite=Lax'; } catch (x) { } }
function deviceCreds() {
  let d = jget(LS_DEV, null);
  if (!d || !d.e || !d.p) { try { const m = document.cookie.match(new RegExp('(?:^|; )devkeep_' + APP_ID + '=([^;]*)')); if (m) { d = JSON.parse(decodeURIComponent(m[1])); jset(LS_DEV, d) } } catch (x) { } }
  return (d && d.e && d.p) ? d : null;
}
function forgetDevice() { try { jset(LS_DEV, null); document.cookie = 'devkeep_' + APP_ID + '=;path=/;max-age=0' } catch (x) { } }
async function authRefresh() {
  const cur = jget(LS_AUTH, null);
  if (cur && cur.refresh_token && (!AUTH || cur.refresh_token !== AUTH.refresh_token)) AUTH = cur;
  if (!AUTH || !AUTH.refresh_token) return false;
  try {
    const r = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: AUTH.refresh_token }) });
    if (!r.ok) return false;
    setAuth(await r.json(), AUTH.email); return true;
  } catch (e) { return false }
}
async function authReady() {
  AUTH = jget(LS_AUTH, null);
  if (AUTH && AUTH.exp && AUTH.exp < Date.now()) { if (!(await authRefresh())) AUTH = null }
  if (!AUTH) { const d = deviceCreds(); if (d) { try { await signIn(d.e, d.p) } catch (x) { AUTH = null } } }
  if (!AUTH) { jset(LS_AUTH, null); return false }
  return true;
}
async function signIn(email, pw) {
  const r = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email: email, password: pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error_description || j.msg || j.message || 'بيانات الدخول غير صحيحة');
  setAuth(j, email);
  rememberDevice(email, pw);
}
async function signUp(email, pw) {
  const r = await api('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email: email, password: pw }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.msg || j.error_description || j.message || 'تعذر إنشاء الحساب');
  if (j.access_token) setAuth(j, email);
  return j;
}
function signOut() { AUTH = null; jset(LS_AUTH, null); forgetDevice(); try { sessionStorage.removeItem('in') } catch (e) { } location.reload() }
async function checkAccess() {
  if (!CLOUD || !AUTH) return true;
  try {
    const r = await api('/rest/v1/app_access?select=role&email=eq.' + encodeURIComponent(AUTH.email));
    if (!r.ok) { NEEDS_ACCESS = true; return false }
    const a = await r.json();
    NEEDS_ACCESS = !(a && a.length);
  } catch (e) { NEEDS_ACCESS = true; return false }
  return !NEEDS_ACCESS;
}
async function pullDoc() {
  if (!CLOUD || !AUTH) return null;
  try {
    const r = await api('/rest/v1/app_doc?app=eq.' + encodeURIComponent(APP_ID) + '&select=doc,updated_at');
    if (!r.ok) return null;
    const a = await r.json();
    if (a && a.length) { REMOTE_TS = Date.parse(a[0].updated_at) || Date.now(); return a[0].doc }
    REMOTE_TS = 0; return null;
  } catch (e) { return null }
}
async function pushDoc(retry) {
  if (!CLOUD || !AUTH) return;
  if (PUSHING) { DIRTY = true; return }
  PUSHING = true; DIRTY = false;
  try {
    const r = await api('/rest/v1/app_doc?on_conflict=app', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ app: APP_ID, doc: S, updated_at: new Date().toISOString() }]) });
    if (r.ok) { SYNC_MSG = 'ok'; REMOTE_TS = Date.now(); snapshotDaily() }
    else { DIRTY = true; SYNC_MSG = (r.status === 401 || r.status === 403) ? 'auth' : 'err' }
  } catch (e) { DIRTY = true; SYNC_MSG = 'off' }
  PUSHING = false;
  syncBadge();
  if (DIRTY && retry) setTimeout(() => pushDoc(true), 3000);
}
async function snapshotDaily() {
  const last = jget(LS_SNAP, 0);
  if (Date.now() - last < 20 * 3600e3) return;
  jset(LS_SNAP, Date.now());
  try { await api('/rest/v1/app_snapshot', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify([{ app: APP_ID, doc: S }]) }) } catch (e) { }
}
function syncBadge() {
  let b = document.getElementById('syncb');
  const txt = !CLOUD ? '📴 نسخة محلية — البيانات على هذا الجهاز فقط' : (SYNC_MSG === 'err' || SYNC_MSG === 'auth' ? '⚠️ تعذر الحفظ في السحابة — تحقق من الاتصال' : (SYNC_MSG === 'off' ? '📴 بلا اتصال — سيتم الحفظ لاحقًا' : ''));
  if (!txt) { if (b) b.remove(); return }
  if (!b) { b = document.createElement('div'); b.id = 'syncb'; document.body.appendChild(b) }
  b.textContent = txt;
  b.style.cssText = 'position:fixed;bottom:calc(78px + env(safe-area-inset-bottom));inset-inline-start:12px;font-size:12px;background:#000a;color:#fff;padding:6px 10px;border-radius:20px;z-index:7;max-width:80%;line-height:1.4';
}
function toast(m) {
  let t = document.getElementById('tst');
  if (!t) { t = document.createElement('div'); t.id = 'tst'; document.body.appendChild(t) }
  t.textContent = m;
  t.style.cssText = 'position:fixed;bottom:calc(130px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#14213de8;color:#fff;padding:10px 16px;border-radius:14px;z-index:20;font-size:15px;font-weight:700;transition:.3s';
  clearTimeout(window.__tt); window.__tt = setTimeout(() => { t.remove() }, 2200);
}
function noAccess() {
  $('#ov').innerHTML = `<div class="lg"><div class="card"><div style="font-size:52px">🔒</div><h2 style="color:var(--bl2)">الحساب غير مصرّح</h2><p style="color:var(--mut)">الحساب ${esc((AUTH && AUTH.email) || '')} مسجّل لكن ليس له صلاحية على هذا النظام.</p><button class="btn l" style="width:100%" onclick="signOut()">تسجيل الخروج</button></div></div>`;
}
async function refreshFromCloud() {
  if (!CLOUD || !AUTH || DIRTY || PUSHING) return;
  const d = await pullDoc();
  if (d && JSON.stringify(d) !== JSON.stringify(S)) { S = d; try { render() } catch (e) { } }
}


/* ================= app: lessons — additions ================= */
const APP_TITLE = 'سجل حضور الدروس';
const APP_ICON = '📖';
const SEED = { set: { mosque: 'اسم المسجد', course: 'مالايسع المسلم جهله', sheikh: '' }, stu: [], ses: [], att: {}, wd: {}, wo: {}, wstu: [] };

/* ---------- phones + WhatsApp reminders ---------- */
function setPh(id, v) { const s = S.stu.find(x => x.id == id); if (s) { s.phone = String(v || '').replace(/[^\d+]/g, ''); save(); toast('تم حفظ الرقم') } }
function phCard() {
  if (!S.stu.length) return '';
  return `<div class="card"><b>📞 أرقام الهواتف</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px">اكتب رقم كل طالب مرة واحدة، ويُستخدم في تذكير الغائبين على واتساب.</p>` +
    S.stu.map(s => `<div class="row" style="margin-bottom:8px"><input style="flex:2" placeholder="01xxxxxxxxx" inputmode="tel" value="${esc(s.phone || '')}" onchange="setPh('${s.id}',this.value)"><span style="flex:1;font-weight:700;font-size:16px">${esc(s.name)}</span></div>`).join('') + '</div>';
}
function waMsg(s) {
  const d = S.ses.find(x => x.id == cur);
  return 'السلام عليكم ورحمة الله وبركاته ' + s.name + '، غيابك عن درس ' + (d ? fd(d.date) : '') + ' — نستناك الدرس القادم بإذن الله. جزاك الله خيرًا.';
}
function waStu(id) {
  const s = S.stu.find(x => x.id == id); if (!s) return;
  let p = String(s.phone || '').replace(/\D/g, ''); if (!p) return;
  if (p[0] == '0') p = '2' + p;
  window.open('https://wa.me/' + p + '?text=' + encodeURIComponent(waMsg(s)), '_blank');
}
function copyAbs() {
  const d = S.ses.find(x => x.id == cur), a = S.att[cur] || {};
  const list = S.stu.filter(s => !a[s.id]).map(s => '• ' + s.name).join('\n');
  const txt = 'السلام عليكم، غاب عن درس ' + (d ? fd(d.date) : '') + ':\n' + list + '\nجزاكم الله خيرًا.';
  try { navigator.clipboard.writeText(txt); toast('تم نسخ الرسالة') } catch (e) { alert(txt) }
}
function remCard() {
  if (!cur) return '';
  const a = S.att[cur] || {}, abs = S.stu.filter(s => !a[s.id]);
  if (!S.stu.length) return '';
  if (!abs.length) return `<div class="card"><b style="color:var(--gr)">✅ كل الطلاب حاضرون في هذا الدرس</b></div>`;
  const withPh = abs.filter(s => s.phone).length;
  return `<div class="card"><b>📣 تذكير الغائبين (${abs.length})</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px">${withPh ? 'اضغط 💬 لفتح واتساب برسالة جاهزة، أو انسخ النص كله.' : 'أضف أرقام الطلاب من تبويب الطلاب ليعمل التذكير المباشر.'}</p>` +
    abs.map(s => `<div class="st"><b>${esc(s.name)}</b>${s.phone ? `<button class="btn g" style="flex:none;padding:8px 12px" onclick="waStu('${s.id}')">💬</button>` : '<small style="color:var(--mut)">بدون رقم</small>'}</div>`).join('') +
    `<button class="btn l" style="width:100%;margin-top:10px" onclick="copyAbs()">📋 نسخ رسالة التذكير</button></div>`;
}

/* ---------- Excel (CSV) export ---------- */
function dl(name, rows) {
  const csv = '\ufeff' + rows.map(r => r.map(c => { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(',')).join('\r\n');
  const b = new Blob([csv], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('تم تنزيل الملف');
}
function csvAtt() {
  const ss = fs(), r = rank();
  const rows = [['الاسم'].concat(ss.map(x => x.date)).concat(['حضور', 'تأخير', 'النسبة %'])];
  r.forEach(s => rows.push([s.name].concat(ss.map(x => { const v = (S.att[x.id] || {})[s.id]; return v === true ? 'حاضر' : v ? 'متأخر' : 'غائب' })).concat([s.c, s.l, s.p])));
  dl('حضور-الدروس-' + today() + '.csv', rows);
}
function csvWird() {
  const y = curY(), all = fridays(y), off = S.wo || {}, r = wrank();
  const rows = [['الاسم'].concat(all.map(d => hp(d) + ' هـ')).concat(['رفع', 'النسبة %'])];
  r.forEach(s => rows.push([s.name].concat(all.map(d => off[d] ? 'إجازة' : (((S.wd || {})[d] || {})[s.id] ? 'رفع' : 'لم يرفع'))).concat([s.c, s.p])));
  dl('الورد-المجمع-' + y + 'هـ.csv', rows);
}

/* ---------- wrap views ---------- */
const _vAtt = vAtt; vAtt = function () { return _vAtt() + remCard() };
const _vStu = vStu; vStu = function () { return _vStu() + phCard() };
const _vRep = vRep; vRep = function () {
  return `<div class="card"><b>⬇️ تصدير إلى إكسل</b><div class="row" style="margin-top:10px"><button class="btn g" onclick="csvAtt()">حضور الدروس</button><button class="btn" onclick="csvWird()">الورد المجمع</button></div><p style="color:var(--mut);font-size:14px;margin:8px 0 0">ملف CSV يفتح في إكسل وجوجل شيتس.</p></div>` + _vRep();
};
const _vSet = vSet; vSet = function () { return _vSet() + cloudCard() };


/* ================= login / load / save / boot ================= */
function openDB() { return Promise.resolve() }

async function load() {
  let local = jget(LS_DOC, null);
  if (CLOUD && AUTH) {
    const ok = await checkAccess();
    const d = ok ? await pullDoc() : null;
    if (d) { S = d }
    else { S = local ? local : JSON.parse(JSON.stringify(SEED)); if (ok && local) setTimeout(() => pushDoc(true), 1500) }
  } else { S = local }
  if (!S) S = JSON.parse(JSON.stringify(SEED));
  if (!S.set) S.set = JSON.parse(JSON.stringify(SEED.set || {}));
}

function save() {
  try { localStorage.setItem(LS_DOC, JSON.stringify(S)) } catch (e) { }
  if (!CLOUD || !AUTH) return;
  DIRTY = true;
  clearTimeout(PUSH_T);
  PUSH_T = setTimeout(() => pushDoc(true), 700);
}

function lg() {
  const up = MODE === 'up';
  $('#ov').innerHTML = `<div class="lg"><div class="card"><div style="font-size:56px">${APP_ICON}</div>
  <h2 style="color:var(--bl2)">${esc(APP_TITLE)}</h2>
  <p style="color:var(--mut);margin:0 0 12px;font-size:15px">${up ? 'أنشئ حسابك، ثم فعّله من لوحة الإدارة' : 'سجّل الدخول لتفتح بياناتك من أي جهاز'}</p>
  <input id="u" type="email" inputmode="email" placeholder="البريد الإلكتروني" autocomplete="username">
  <input id="p" type="password" placeholder="كلمة المرور" autocomplete="current-password">
  <div id="er" style="color:var(--rd);margin-bottom:8px;min-height:20px;font-size:14px"></div>
  <button class="btn" style="width:100%" onclick="login()">${up ? 'إنشاء الحساب' : 'دخول'}</button>
  <div style="margin-top:12px;font-size:15px"><a href="#" onclick="mode('${up ? 'in' : 'up'}');return false" style="color:var(--bl2);font-weight:700">${up ? 'عندي حساب — دخول' : 'إنشاء حساب جديد'}</a>${up ? '' : ' <span style="color:var(--mut)">·</span> <a href="#" onclick="forgot();return false" style="color:var(--mut)">نسيت كلمة المرور</a>'}</div>
  </div></div>`;
}
function mode(m) { MODE = m; lg() }
async function login() {
  const em = ($('#u').value || '').trim().toLowerCase(), pw = $('#p').value || '', er = $('#er');
  if (!em || !pw) { er.textContent = 'اكتب البريد وكلمة المرور'; return }
  er.style.color = 'var(--mut)'; er.textContent = 'جارٍ…';
  try {
    if (MODE === 'up') {
      const j = await signUp(em, pw);
      if (!j.access_token) { er.style.color = 'var(--gr)'; er.textContent = 'تم إنشاء الحساب. راجع بريدك لتأكيده ثم سجّل الدخول.'; MODE = 'in'; return }
    } else { await signIn(em, pw) }
    $('#ov').innerHTML = '';
    await load();
    if (NEEDS_ACCESS) { noAccess(); return }
    render(); syncBadge();
  } catch (e) { er.style.color = 'var(--rd)'; er.textContent = e.message || 'تعذر الدخول' }
}
async function forgot() {
  const em = ($('#u').value || '').trim().toLowerCase(), er = $('#er');
  if (!em) { er.textContent = 'اكتب بريدك أولًا'; return }
  try { await api('/auth/v1/recover', { method: 'POST', body: JSON.stringify({ email: em }) }); er.style.color = 'var(--gr)'; er.textContent = 'لو البريد مسجّل هتوصلك رسالة لتغيير كلمة المرور.' } catch (e) { er.textContent = 'تعذر الإرسال' }
}
function cloudCard() {
  return `<div class="card"><b>☁️ البيانات والحساب</b><p style="color:var(--mut);font-size:15px;margin:6px 0 10px;line-height:1.6">${CLOUD
    ? 'البيانات محفوظة في قاعدة بيانات على الإنترنت، وتفتحها من أي جهاز بعد تسجيل الدخول.' + (AUTH ? '<br>الحساب: ' + esc(AUTH.email) : '')
    : 'نسخة محلية: البيانات على هذا الجهاز فقط. مشتركة بعد ربط قاعدة البيانات.'}</p>${CLOUD && AUTH ? '<button class="btn l" style="width:100%" onclick="signOut()">تسجيل الخروج</button>' : ''}</div>`;
}

(async () => {
  await openDB();
  if (CLOUD) { const ok = await authReady(); if (!ok) { syncBadge(); lg(); return } }
  await load();
  if (CLOUD && NEEDS_ACCESS) { noAccess(); return }
  render();
  syncBadge();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshFromCloud() });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
