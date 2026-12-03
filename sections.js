// sections.js - مقرأة الماهر بالقرآن (قسم منفصل) + فلاتر الدورة (كتاب الزكاة / يوم محدد) + صور الحضور + حفظ بلمسة
(function () {
  const ZK = '2026-08-22';
  const SCOL = ['#f4c4c4', '#1e9e5a', '#f59e0b', '#c9d1e0', '#eef1f6'];
  const st = document.createElement('style');
  st.textContent = '.seg{display:flex;gap:4px;background:var(--soft,#eef1f6);padding:4px;border-radius:14px;margin-bottom:12px}.seg button{flex:1;border:0;padding:11px 4px;border-radius:11px;background:transparent;font:inherit;font-weight:700;color:var(--mut,#6b7280);font-size:14px}.seg button.on{background:var(--card,#fff);color:var(--bl2,#1565d8);box-shadow:0 1px 6px #0002}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.chips button{border:0;border-radius:999px;padding:10px 14px;font:inherit;font-weight:700;font-size:14px;background:var(--soft,#eef1f6);color:var(--tx,#14213d)}.chips button.on{background:var(--bl2,#1565d8);color:#fff}';
  document.head.appendChild(st);

  // ---------- مقرأة الماهر بالقرآن ----------
  const XL = pre => (S.xc || []).map(x => ['x_' + x.id, pre + ' ' + x.name]);
  const XK = () => (tab == 'ds' && String(dsSec).startsWith('x_')) ? dsSec : (tab == 'stu' && String(stSec).startsWith('x_')) ? stSec : (tab == 'add' && String(addSec).startsWith('x_')) ? addSec : null;
  const realMQ = () => { S.mq = S.mq || { name: 'الماهر بالقرآن', mosque: 'مسجد الصالحين', stu: [], ses: [], att: {} }; return S.mq; };
  const MQ = () => { const k = XK(); if (k) { const x = (S.xc || []).find(c => 'x_' + c.id == k); if (x) return x } S.mq = S.mq || { name: 'الماهر بالقرآن', mosque: 'مسجد الصالحين', stu: [], ses: [], att: {} }; return S.mq; };
  let mv = 'att', mcur = null, mqs = '', MF = { a: '', b: '' };
  const mfs = () => MQ().ses.filter(x => (!MF.a || x.date >= MF.a) && (!MF.b || x.date <= MF.b));
  const mlab = x => x.hl ? x.hl.replace(/\s*1448\s*$/, '') + ' • ' + shortD(x.date) + (x.ap ? '≈' : '') : fd(x.date);
  function mrank() {
    const M = MQ(), ss = mfs(), n = ss.length || 1;
    return M.stu.map(s => { let c = 0; ss.forEach(x => { if ((M.att[x.id] || {})[s.id]) c++ }); return { ...s, c, p: Math.round(c * 100 / n) } })
      .sort((a, b) => b.p - a.p || b.c - a.c || a.name.localeCompare(b.name, 'ar'));
  }
  window.vMq = function () {
    const M = MQ(); M.ses.sort((a, b) => a.date < b.date ? -1 : 1);
    if (!mcur || !M.ses.find(x => x.id == mcur)) mcur = M.ses.length ? M.ses[M.ses.length - 1].id : null;
    const seg = `<div class="seg">${[['att', '✅ الحضور'], ['stu', '👥 الطلاب'], ['rep', '📊 التقارير']].map(t => `<button class="${mv == t[0] ? 'on' : ''}" onclick="mvGo('${t[0]}')">${t[1]}</button>`).join('')}</div>`;
    return seg + ({ att: mAtt, stu: mStu, rep: mRep })[mv]();
  };
  window.mvGo = v => { mv = v; render() };
  function mRows() {
    const M = MQ(), a = M.att[mcur] || {};
    return M.stu.filter(s => s.name.includes(mqs)).map(s => `<div class="st ${a[s.id] ? 'p' : ''}" onclick="mTg('${s.id}')"><div class="av" style="background:hsl(${(s.name.charCodeAt(0) * 47) % 360} 55% 45%)">${esc(s.name[0] || '')}</div><b>${esc(s.name)}</b><div class="tg">${a[s.id] ? '✓ حاضر' : '✕ غائب'}</div></div>`).join('');
  }
  function mAtt() {
    const M = MQ(), a = M.att[mcur] || {}, cnt = M.stu.filter(s => a[s.id]).length;
    let h = `<div class="card"><label>التاريخ الهجري (كما في الشيت)</label><input id="mh" placeholder="مثال: 9 جمادى الأولى 1448" style="margin-bottom:8px"><div class="row"><input type="date" id="md" value="${today()}"><button class="btn g" onclick="mAddS()">+ جلسة جديدة</button></div>`;
    if (mcur) h += `<div class="row" style="margin-top:10px"><select onchange="mcur_(this.value)">${M.ses.map(x => `<option value="${x.id}" ${x.id == mcur ? 'selected' : ''}>${esc(mlab(x))}</option>`).join('')}</select><button class="btn r" style="flex:0" onclick="mDelS()">🗑</button></div>`;
    h += '</div>';
    if (!mcur) return h + '<div class="card" style="text-align:center">أضف جلسة لبدء تسجيل الحضور</div>';
    return h + `<div class="card row"><b style="font-size:20px;color:var(--gr)">حاضر ${cnt} / ${M.stu.length}</b><button class="btn l" onclick="mAll(1)">الكل</button><button class="btn l" onclick="mAll(0)">مسح</button></div><div style="text-align:center;color:var(--mut);margin-bottom:8px">اضغط على الاسم: ✓ حاضر ← ✕ غائب</div><input placeholder="🔍 بحث عن اسم" value="${esc(mqs)}" oninput="mqs_(this.value)" style="margin-bottom:10px"><div id="mlst">${mRows()}</div>`;
  }
  window.mcur_ = v => { mcur = v; render() };
  window.mqs_ = v => { mqs = v; const e = $('#mlst'); if (e) e.innerHTML = mRows() };
  window.mTg = id => { const M = MQ(), a = M.att[mcur] = M.att[mcur] || {}; a[id] = !a[id]; save(); render() };
  window.mAll = v => { const M = MQ(), a = M.att[mcur] = {}; if (v) M.stu.forEach(s => a[s.id] = true); save(); render() };
  window.mAddS = () => {
    const M = MQ(), d = $('#md').value, hl = (($('#mh') || {}).value || '').trim(); if (!d) return;
    let x = M.ses.find(s => s.date == d); if (!x) { x = { id: uid(), date: d }; M.ses.push(x); M.att[x.id] = {} }
    if (hl) x.hl = hl; mcur = x.id; save(); render();
  };
  window.mDelS = () => { if (confirm('حذف هذه الجلسة وحضورها؟')) { const M = MQ(); M.ses = M.ses.filter(x => x.id != mcur); delete M.att[mcur]; mcur = null; save(); render() } };
  function mStu() {
    const M = MQ();
    return `<div class="card"><b>بيانات المقرأة</b><br><br><label>اسم المقرأة</label><input id="mn" value="${esc(M.name)}"><br><br><label>اسم المسجد</label><input id="mm" value="${esc(M.mosque)}"><br><br><button class="btn g" style="width:100%" onclick="mSet()">💾 حفظ</button></div>
<div class="card"><textarea id="mb" placeholder="أسماء الطلاب، كل اسم في سطر"></textarea><button class="btn g" style="width:100%;margin-top:8px" onclick="mAddT()">+ إضافة الأسماء</button></div><div class="card" style="text-align:center"><b>طلاب المقرأة: ${M.stu.length}</b></div>` +
      M.stu.map(s => `<div class="st"><b>${esc(s.name)}</b><button class="btn l" onclick="mRen('${s.id}')">✏️</button><button class="btn r" onclick="mDel('${s.id}')">🗑</button></div>`).join('');
  }
  window.mSet = () => { const M = MQ(); M.name = $('#mn').value.trim() || M.name; M.mosque = $('#mm').value.trim() || M.mosque; save(); render() };
  window.mAddT = () => { const M = MQ(); $('#mb').value.split('\n').map(x => x.trim()).filter(Boolean).forEach(n => { if (!M.stu.some(s => s.name.trim() == n)) M.stu.push({ id: uid(), name: n }) }); save(); render() };
  window.mRen = id => { const s = MQ().stu.find(x => x.id == id), n = prompt('الاسم', s.name); if (n && n.trim()) { s.name = n.trim(); save(); render() } };
  window.mDel = id => { if (confirm('حذف الطالب؟')) { const M = MQ(); M.stu = M.stu.filter(x => x.id != id); save(); render() } };
  function mRep() {
    const M = MQ(), r = mrank(), ss = mfs(), all = !MF.a && !MF.b, one = MF.a && MF.a == MF.b;
    let h = `<div class="card"><b>🔎 الفترة</b><div class="chips"><button class="${all ? 'on' : ''}" onclick="mF('','')">كل الجلسات</button></div><select onchange="mFd(this.value)"><option value="">يوم محدد…</option>${M.ses.slice().reverse().map(x => `<option value="${x.date}" ${one && MF.a == x.date ? 'selected' : ''}>${esc(mlab(x))}</option>`).join('')}</select><div class="row" style="margin-top:8px"><input type="date" value="${MF.a}" onchange="MF.a=this.value;render()"><input type="date" value="${MF.b}" onchange="MF.b=this.value;render()"></div></div>
<div class="row" style="margin-bottom:8px"><button class="btn g" onclick="mImg(1)">🖼 صورة الحاضرين</button><button class="btn" onclick="mImg(0)">🖼 صورة الكل</button></div>`;
    if (!r.length) return h + '<div class="card">لا يوجد طلاب بعد</div>';
    return h + `<div class="card"><div class="row" style="margin-bottom:8px"><b>عدد الجلسات: ${ss.length} • الحاضرون: ${r.filter(s => s.c > 0).length} من ${r.length}</b></div>` + r.map((s, i) => `<div class="st" style="margin:0 0 6px"><b>${i + 1}. ${esc(s.name)}</b><span class="pill">${s.c}</span><span style="color:var(--mut);width:48px;text-align:left">${s.p}%</span></div>`).join('') + '</div>';
  }
  window.mF = (a, b) => { MF = { a, b }; render() };
  window.mFd = v => { MF = v ? { a: v, b: v } : { a: '', b: '' }; render() };
  window.MFr = () => MF;
  window.mImg = only => {
    const M = MQ(), ss = mfs().slice().sort((a, b) => a.date < b.date ? -1 : 1), r = mrank().filter(s => !only || s.c > 0);
    const lab = (!MF.a && !MF.b) ? 'كل الجلسات' : (MF.a && MF.a == MF.b) ? fd(MF.a) : 'من ' + (MF.a || '…') + ' إلى ' + (MF.b || '…');
    listImg({
      T: '📗 ' + M.name, sub: M.mosque + (((MF.a && MF.a != MF.b) || (!MF.a && MF.b)) ? ' • من ' + (MF.a || '…') + ' إلى ' + (MF.b || '…') : ''), line: (MF.a && MF.a == MF.b && ss[0]) ? mlab(ss[0]) + ' • حضر ' + M.stu.filter(s => (M.att[ss[0].id] || {})[s.id]).length + ' من أصل ' + M.stu.length : '',
      cols: ss.map(x => x.hl ? x.hl.replace(/\s*\d{4}\s*$/, '') : shortD(x.date)), tot: ss.length,
      colTot: ss.map(x => M.stu.filter(s => (M.att[x.id] || {})[s.id]).length),
      rows: r.map(s => ({ n: s.name, c: s.c, p: s.p, m: ss.map(x => (M.att[x.id] || {})[s.id] ? 1 : 0) }))
    });
  };

  // ---------- فلاتر الدورة ----------
  const shortD = d => { const p = d.split('-'); return +p[2] + '/' + +p[1] + '/' + p[0].slice(2) };
  const ovRep = window.vRep;
  window.vRep = function () {
    const all = !F.a && !F.b, zk = F.a === ZK && !F.b, one = F.a && F.a === F.b;
    const days = S.ses.slice().sort((a, b) => a.date < b.date ? 1 : -1);
    return `<div class="card"><b>🔎 فلتر سريع للدورة</b><div class="chips"><button class="${all ? 'on' : ''}" onclick="cF('','')">الدورة كاملة</button><button class="${zk ? 'on' : ''}" onclick="cF('${ZK}','')">كتاب الزكاة (من 22/8/2026)</button></div><select onchange="cFd(this.value)"><option value="">يوم محدد…</option>${days.map(x => `<option value="${x.date}" ${one && F.a == x.date ? 'selected' : ''}>${fd(x.date)}</option>`).join('')}</select></div>
<div class="row" style="margin-bottom:12px"><button class="btn g" onclick="cImg(1)">🖼 صورة الحاضرين (حسب الفلتر)</button><button class="btn" onclick="cImg(0)">🖼 صورة الكل</button></div>` + ovRep();
  };
  window.cF = (a, b) => { F = { a, b }; render() };
  window.cFd = v => { F = v ? { a: v, b: v } : { a: '', b: '' }; render() };
  window.cImg = only => {
    const ss = fs().slice().sort((a, b) => a.date < b.date ? -1 : 1), r = rank().filter(s => !only || s.c > 0);
    const lab = (!F.a && !F.b) ? 'الدورة كاملة' : (F.a === ZK && !F.b) ? 'كتاب الزكاة (من 22/8/2026)' : (F.a && F.a == F.b) ? fd(F.a) : 'من ' + (F.a || '…') + ' إلى ' + (F.b || '…');
    listImg({
      T: '📅 ' + S.set.course, sub: (S.set.mosque && S.set.mosque != 'اسم المسجد' ? S.set.mosque : '') + ((F.a === ZK && !F.b) ? ' • شرح كتاب الزكاة' : ((F.a && F.a != F.b) || (!F.a && F.b)) ? ' • من ' + (F.a || '…') + ' إلى ' + (F.b || '…') : ''), line: (F.a && F.a == F.b && ss[0]) ? fd(F.a) + ' • حضر ' + S.stu.filter(s => (S.att[ss[0].id] || {})[s.id] === true).length + ' من أصل ' + S.stu.length : '',
      cols: ss.map(x => shortD(x.date)), tot: ss.length,
      colTot: ss.map(x => S.stu.filter(s => (S.att[x.id] || {})[s.id]).length),
      rows: r.map(s => ({ n: s.name, c: s.c, p: s.p, m: ss.map(x => { const v = (S.att[x.id] || {})[s.id]; return v === true ? 1 : v ? 2 : 0 }) }))
    });
  };

  // ---------- صورة قائمة (أسماء × جلسات) ----------
  function phrase(p, c, wird) {
    if (!c) return wird ? 'نشتاق لورْدك، عُد إلينا 🌿' : 'نشتاق لحضورك، عُد إلينا 🌿';
    if (p >= 90) return 'ما شاء الله، مثابرة تُحتذى 🌟';
    if (p >= 75) return 'أداء رائع، واصل هكذا 👏';
    if (p >= 50) return 'جيد جدًا، نتطلع لمزيد 🌱';
    if (p >= 25) return 'بداية طيبة، شدّ الهمة 💪';
    return 'كل خطوة تُحسب لك، ننتظرك 🤍';
  }
  function listImg(o) {
    const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
    { let g = 0, last = null, first = {}; o.rows.forEach((r, i) => { if (last === null || r.c !== last) { g++; last = r.c; first[g] = i } r.g = g; r.dup = r.c > 0 && first[g] !== i; r.lab = g <= 10 ? ORD[g - 1] : 'المركز ' + g; r.tl = r.lab + (r.dup ? ' مكرر' : '') }) }
    const n = o.rows.length, W = 1600, F0 = 'Tahoma,Arial', rh = 124, PER = 15, R = W - 50, WD = o.wird ? 'رفع' : 'حضر', NP = Math.max(1, Math.ceil(n / PER)), imgs = [];
    for (let pg = 0; pg < NP; pg++) {
      const rows = o.rows.slice(pg * PER, (pg + 1) * PER), first = pg == 0, HH = first ? 300 : 190, PH = first && n ? 540 : 0, H = HH + PH + rows.length * rh + 110;
      const SC = Math.max(1, Math.min(2, Math.sqrt(16e6 / (W * H))));
      const c = document.createElement('canvas'); c.width = Math.round(W * SC); c.height = Math.round(H * SC); const x = c.getContext('2d'); x.scale(SC, SC); x.direction = 'rtl';
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      const g = x.createLinearGradient(0, 0, W, HH); g.addColorStop(0, S.set.color || '#0a3d91'); g.addColorStop(1, '#1565d8'); x.fillStyle = g; x.fillRect(0, 0, W, HH);
      x.fillStyle = '#fff'; x.textAlign = 'center';
      if (first) {
        x.font = 'bold 64px ' + F0; x.fillText(o.T, W / 2, 125, W - 120); x.font = '38px ' + F0; x.fillText(o.sub, W / 2, 205, W - 120);
        if (o.line) { x.font = 'bold 40px ' + F0; x.fillText(o.line, W / 2, 263, W - 120) }
        const pb = HH + PH - 30, pw = 480, gp = 30;
        [[0, W / 2, 450], [1, W / 2 + pw + gp, 380], [2, W / 2 - pw - gp, 340]].forEach(p => {
          const r = o.rows[p[0]]; if (!r) return; p[3] = ['#f5b301', '#8d9bb5', '#c77d3a'][p[0]]; p[4] = ['🥇', '🥈', '🥉'][p[0]]; const t = pb - p[2];
          x.fillStyle = p[3]; x.beginPath(); x.roundRect(p[1] - pw / 2, t, pw, p[2], [30, 30, 8, 8]); x.fill();
          x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '72px ' + F0; x.fillText(p[4], p[1], t + 90);
          x.font = 'bold 44px ' + F0; x.fillText(r.n, p[1], t + 158, pw - 40);
          x.font = 'bold 34px ' + F0; x.fillText(r.tl, p[1], t + 205, pw - 40);
          x.font = '36px ' + F0; x.fillText(WD + ' ' + r.c + ' من أصل ' + o.tot, p[1], t + 255, pw - 40);
          x.font = 'bold 38px ' + F0; x.fillText(r.p + '%', p[1], t + 305, pw - 40);
        });
      } else {
        x.font = 'bold 56px ' + F0; x.fillText(o.T, W / 2, 85, W - 120); x.font = '38px ' + F0; x.fillText(o.sub, W / 2, 140, W - 120);
        x.font = 'bold 34px ' + F0; x.fillText('صفحة ' + (pg + 1) + ' من ' + NP, W / 2, 175);
      }
      const top = HH + PH;
      rows.forEach((r, i) => {
        const y = top + i * rh, col = r.p >= 75 ? '#1e9e5a' : r.p >= 40 ? '#f59e0b' : '#d92d2d';
        if (i % 2 == 0) { x.fillStyle = '#eef3fc'; x.fillRect(30, y, W - 60, rh) }
        x.fillStyle = '#0a3d91'; x.beginPath(); x.arc(R - 36, y + rh / 2, 32, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 32px ' + F0; x.fillText(r.g, R - 36, y + rh / 2 + 11);
        x.fillStyle = '#14213d'; x.textAlign = 'right'; x.font = 'bold 44px ' + F0; x.fillText(r.n, R - 96, y + 55, 780);
        x.fillStyle = col; x.font = '31px ' + F0; x.fillText((r.dup ? r.tl + ' • ' : '') + phrase(r.p, r.c, o.wird), R - 96, y + 100, 780);
        x.fillStyle = col; x.beginPath(); x.roundRect(60, y + 28, 190, 68, 34); x.fill();
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 36px ' + F0; x.fillText(r.p + '%', 155, y + 74);
        x.fillStyle = '#14213d'; x.font = 'bold 38px ' + F0; x.fillText(WD + ' ' + r.c + ' من ' + o.tot, 435, y + 74, 330);
      });
      x.fillStyle = '#1e9e5a'; x.fillRect(0, H - 110, W, 110); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '34px ' + F0;
      x.fillText('دروسي • ' + new Date().toLocaleDateString('ar-EG-u-nu-latn') + (NP > 1 ? ' • صفحة ' + (pg + 1) + ' من ' + NP : ''), W / 2, H - 42);
      imgs.push(c.toDataURL('image/png'));
    }
    $('#ov').innerHTML = `<div class="md"><p>اضغط «حفظ الصورة» لتنزيل ${NP > 1 ? 'كل الصفحات' : 'الصورة'} على الجهاز</p>${imgs.map((s, i) => `<img src="${s}" style="margin-bottom:6px">` + (NP > 1 ? `<button class="btn g" style="width:100%;margin-bottom:14px" onclick="saveOne(${i})">💾 حفظ صفحة ${i + 1} من ${NP}</button>` : '')).join('')}<br><button class="btn l" onclick="$('#ov').innerHTML=''">إغلاق</button></div>`;
    addSave();
  }
  // ---------- حفظ الصورة بلمسة واحدة ----------
  function addSave() {
    const m = $('#ov .md'); if (!m || m.querySelector('.sv')) return;
    const b = document.createElement('button'); b.className = 'btn g sv'; b.style.cssText = 'width:100%;margin-bottom:10px'; b.textContent = document.querySelectorAll('#ov img').length > 1 ? '💾 حفظ كل الصفحات (' + document.querySelectorAll('#ov img').length + ')' : '💾 حفظ الصورة'; b.onclick = saveImg; m.insertBefore(b, m.querySelector('img'));
  }
  async function dl(i) {
    const ims = [...document.querySelectorAll('#ov img')]; if (!ims[i]) return;
    const d = new Date().toISOString().slice(0, 10);
    const bl = await (await fetch(ims[i].src)).blob(), u = URL.createObjectURL(bl);
    const a = document.createElement('a'); a.href = u; a.download = 'drosi-' + d + '-p' + (i + 1) + '.png'; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(u) }, 20000);
  }
  window.saveOne = i => dl(i);
  async function saveImg() {
    const n = document.querySelectorAll('#ov img').length;
    for (let i = 0; i < n; i++) { await dl(i); await new Promise(r => setTimeout(r, 1500)) }
    if (n > 1) alert('لو صفحة لم تنزل، اضغط زر «حفظ صفحة» تحت صورتها');
  }
  window.sheetImg = function (o) { o.wird = /📿/.test(o.T || ''); listImg(o) };
  window.iw = function () { window.sheetImg(wSheet()) };
  ['sheetImg', 'img'].forEach(nm => { const o = window[nm]; if (typeof o == 'function') window[nm] = function () { const r = o.apply(this, arguments); addSave(); return r } });

  // ---------- التنقل والعناوين ----------
  window.nav = function () {
    const t = [['dash', '🏠', 'الرئيسية'], ['att', '✅', 'الحضور'], ['wird', '📿', 'الورد المجمع'], ['mq', '📗', 'الماهر'], ['stu', '👥', 'الطلاب'], ['rep', '📊', 'التقارير'], ['set', '⚙️', 'الإعدادات']];
    $('#nav').innerHTML = '<div class="br"><b>📖</b><span>دروسي</span></div>' + t.map(x => `<button class="${tab == x[0] ? 'on' : ''}" onclick="go('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('');
  };
  const oh = window.head;
  window.head = function () { oh(); if (tab == 'mq') { const M = MQ(); $('#h1').textContent = M.name; $('#h2').textContent = M.mosque } };
  window.render = function () { head(); nav(); $('#main').innerHTML = ({ dash: vDash, att: vAtt, wird: vWird, mq: vMq, stu: vStu, rep: vRep, set: vSet })[tab]() };

  // ---------- الرئيسية العامة: دروسي ----------
  const st2 = document.createElement('style');
  st2.textContent = 'body{font-family:"IBM Plex Sans Arabic","Segoe UI",Tahoma,"Noto Naskh Arabic",Arial,sans-serif!important;font-size:16px!important;font-weight:400}header h1 small{display:block;font-size:14px;font-weight:300;opacity:.92;margin-top:4px}.hero{border-radius:28px;padding:22px 20px;color:#fff;background:linear-gradient(135deg,var(--bl),var(--bl2));box-shadow:var(--sh);position:relative;overflow:hidden;margin-bottom:14px}.hero::after{content:"";position:absolute;left:-50px;top:-60px;width:180px;height:180px;border-radius:50%;background:radial-gradient(#ffffff45,transparent 70%)}.hero b{font-size:21px;font-weight:600;display:block;position:relative;z-index:1}.hero span{font-size:14px;font-weight:300;opacity:.92;position:relative;z-index:1}.tiles{display:flex;flex-direction:column;gap:10px;margin-bottom:16px}.tile{display:flex;align-items:center;gap:14px;background:var(--card);border-radius:24px;padding:14px 16px;box-shadow:var(--sh);cursor:pointer;border:0;font:inherit;color:var(--tx);text-align:start;width:100%;transition:transform .15s}.tile:active{transform:scale(.97)}.tile i{font-style:normal;font-size:26px;width:50px;height:50px;border-radius:16px;display:grid;place-items:center;flex:none;background:var(--soft,#eef1f6)}.tile div{flex:1;min-width:0}.tile strong{display:block;font-size:16px;font-weight:600}.tile em{font-style:normal;font-size:13px;font-weight:300;color:var(--mut)}.tile u{text-decoration:none;color:var(--mut);font-size:22px}.sec-t{font-size:15px;font-weight:600;color:var(--mut);margin:6px 4px 10px}';
  st2.textContent += 'button,[onclick],a,select,summary,label[for],input[type=checkbox],input[type=radio],input[type=date],input[type=file],.st,.tile,.cn,nav button,#tb,.seg button,.btn,.pill,[role=button]{cursor:pointer}';
  document.head.appendChild(st2);
  document.title = 'دروسي';
  const od = window.vDash;
  window.vDash = function () {
    const M = MQ(), W = (S.wstu || []).length, C = S.set.course || 'الدورة';
    const tile = (ic, t, sub, tb) => `<button class="tile" onclick="go('${tb}')"><i>${ic}</i><div><strong>${esc(t)}</strong><em>${esc(sub)}</em></div><u>‹</u></button>`;
    const mosque = M.mosque ? ' • ' + M.mosque : '';
    return `<div class="hero"><b>أهلاً بك في دروسي 🌿</b><span>حضورك وورِدك ودروسك في مكان واحد، وكل خطوة تُحسب لك</span></div>`
      + `<div class="sec-t">📚 دروسي</div><div class="tiles">`
      + tile('📅', C, S.stu.length + ' طالب • ' + S.ses.length + ' جلسة', 'att')
      + tile('📗', M.name || 'الماهر بالقرآن', M.stu.length + ' طالب • ' + M.ses.length + ' جلسة' + mosque, 'mq')
      + (S.xc || []).map(x => tile('📘', x.name, x.stu.length + ' طالب • ' + x.ses.length + ' جلسة' + (x.mosque ? ' • ' + x.mosque : ''), 'x_' + x.id)).join('')
      + `</div><div class="sec-t">📿 الورد المجمع</div><div class="tiles">`
      + tile('📿', wn(), W + ' من الأعضاء', 'wird')
      + `</div><div class="sec-t">📊 نظرة على ${esc(C)}</div>` + od();
  };
  const oh2 = window.head;
  window.head = function () { oh2(); if (tab == 'dash') { $('#h1').innerHTML = 'دروسي<small>كل درس.. نور في طريقك ✨</small>'; $('#h2').textContent = '' } };

  // ---------- دروسي تضم الدورتين، والورد المجمع لوحده ----------
  let dsSec = 'c', dsSub = 'att';
  const SUBS = { att: () => vAtt(), stu: () => vStu(), rep: () => vRep() };
  const segH = (arr, cur, fn) => `<div class="seg">${arr.map(t => `<button class="${cur == t[0] ? 'on' : ''}" onclick="${fn}('${t[0]}')">${t[1]}</button>`).join('')}</div>`;
  window.dsSec_ = v => { dsSec = v; mcur = null; MF = { a: '', b: '' }; render() };
  window.dsSub_ = v => { dsSub = v; render() };
  window.go = function (t) { if (String(t).startsWith('x_')) { dsSec = t; mcur = null; MF = { a: '', b: '' }; tab = 'ds' } else if (t == 'mq') { dsSec = 'mq'; tab = 'ds' } else if (SUBS[t]) { dsSec = 'c'; dsSub = t; tab = 'ds' } else tab = t; render() };
  window.vDs = function () {
    const top = segH([['c', '📅 ' + (S.set.course || 'الدورة')], ['mq', '📗 ' + (realMQ().name || 'الماهر')], ...XL('📘')], dsSec, 'dsSec_');
    if (dsSec == 'mq') return top + vMq();
    return top + segH([['att', '✅ الحضور'], ['stu', '👥 الطلاب'], ['rep', '📊 التقارير']], dsSub, 'dsSub_') + SUBS[dsSub]().replace(/اضغط:[^<]*/, 'اضغط على الاسم: ✓ حاضر ⇄ ✕ غائب');
  };
  window.tg = function (id) { const a = S.att[cur] = S.att[cur] || {}; a[id] = a[id] !== true; save(); render() };
  window.nav = function () {
    const t = [['dash', '🏠', 'الرئيسية'], ['ds', '📚', 'دروسي'], ['wird', '📿', 'الورد المجمع'], ['set', '⚙️', 'الإعدادات']];
    $('#nav').innerHTML = '<div class="br"><b>📖</b><span>دروسي</span></div>' + t.map(x => `<button class="${tab == x[0] ? 'on' : ''}" onclick="go('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('');
  };
  const oh3 = window.head;
  window.head = function () {
    oh3();
    if (tab == 'ds') {
      if (dsSec == 'mq') { const M = MQ(); $('#h1').textContent = M.name; $('#h2').textContent = M.mosque }
      else { $('#h1').textContent = S.set.course || 'الدورة'; $('#h2').textContent = S.set.sheikh || 'دروسي' }
    }
  };
  window.render = function () { head(); nav(); $('#main').innerHTML = ({ dash: vDash, ds: vDs, wird: vWird, mq: vMq, att: vAtt, stu: vStu, rep: vRep, set: vSet })[tab]() };
  // ---------- الطلاب والإضافة في أماكن مستقلة + فلتر الحاضرين فقط ----------
  delete SUBS.stu;
  let ONLY = false, stSec = 'c', stq = '', addKind = 's', addSec = 'c';
  const orank = rank, omr = mrank;
  window.rank = function () { const r = orank.apply(this, arguments); return ONLY ? r.filter(s => s.c > 0) : r };
  mrank = function () { const r = omr.apply(this, arguments); return ONLY ? r.filter(s => s.c > 0) : r };
  window.onlyT = () => { ONLY = !ONLY; render() };
  const onlyBar = () => `<label class="card row" style="cursor:pointer;margin-bottom:12px"><input type="checkbox" ${ONLY ? 'checked' : ''} onchange="onlyT()" style="width:26px;height:26px;flex:none"><b>👁 عرض الحاضرين فقط (إخفاء من لم يحضر حسب الفلتر)</b></label>`;
  const secName = new Proxy({ c: () => S.set.course || 'مالايسع المسلم جهله', mq: () => realMQ().name || 'الماهر بالقرآن', w: () => wn() }, { get: (t, k) => t[k] || (() => MQ().name) });
  window.vDs = function () {
    const top = segH([['c', '📅 ' + (S.set.course || 'الدورة')], ['mq', '📗 ' + (realMQ().name || 'الماهر')], ...XL('📘')], dsSec, 'dsSec_');
    if (dsSec == 'mq' || String(dsSec).startsWith('x_')) { if (mv == 'stu') mv = 'att'; return top + (mv == 'rep' ? onlyBar() : '') + vMq().replace(/<button[^>]*mvGo\('stu'\)[^>]*>[^<]*<\/button>/, '') }
    if (dsSub == 'stu') dsSub = 'att';
    return top + segH([['att', '✅ الحضور'], ['rep', '📊 التقارير']], dsSub, 'dsSub_') + (dsSub == 'rep' ? onlyBar() : '') + SUBS[dsSub]().replace(/اضغط:[^<]*/, 'اضغط على الاسم: ✓ حاضر ⇄ ✕ غائب');
  };
  window.stSec_ = v => { stSec = v; stq = ''; render() };
  window.stq_ = v => { stq = v; const e = $('#stl'); if (e) e.innerHTML = stRows() };
  function stRows() {
    const L = stSec == 'c' ? S.stu : (stSec == 'mq' || String(stSec).startsWith('x_')) ? MQ().stu : (S.wstu || []);
    const f = ({ c: ['ren', 'del'], mq: ['mRen', 'mDel'], w: ['wRen', 'wDel'] })[stSec] || ['mRen', 'mDel'];
    return L.filter(s => s.name.includes(stq)).map(s => `<div class="st"><b>${esc(s.name)}</b><button class="btn l" onclick="${f[0]}('${s.id}')">✏️</button><button class="btn r" onclick="${f[1]}('${s.id}')">🗑</button></div>`).join('') || '<div class="card" style="text-align:center">لا توجد أسماء</div>';
  }
  window.vStuHub = function () {
    const cn = { c: S.stu.length, mq: realMQ().stu.length, w: (S.wstu || []).length };
    if (String(stSec).startsWith('x_')) cn[stSec] = MQ().stu.length;
    let h = segH([['c', '📅 مالايسع'], ['mq', '📗 الماهر'], ...XL('📘'), ['w', '📿 الورد']], stSec, 'stSec_');
    if (stSec == 'mq' || String(stSec).startsWith('x_')) { const M = MQ(); h += `<div class="card"><label>اسم المقرأة</label><input id="mn" value="${esc(M.name)}"><br><br><label>اسم المسجد</label><input id="mm" value="${esc(M.mosque)}"><br><br><button class="btn g" style="width:100%" onclick="mSet()">💾 حفظ</button></div>` }
    return h + `<div class="card" style="text-align:center"><b>${esc(secName[stSec]())}: ${cn[stSec]} اسم</b></div><input placeholder="🔍 بحث عن اسم" value="${esc(stq)}" oninput="stq_(this.value)" style="margin-bottom:10px"><div id="stl">${stRows()}</div>`;
  };
  window.addK_ = v => { addKind = v; if (v == 'x' && addSec == 'w') addSec = 'c'; render() };
  window.addS_ = v => { addSec = v; render() };
  window.addGo = () => {
    const names = $('#ab').value.split('\n').map(x => x.trim()).filter(Boolean);
    const L = addSec == 'c' ? S.stu : (addSec == 'mq' || String(addSec).startsWith('x_')) ? MQ().stu : (S.wstu = S.wstu || []);
    let k = 0; names.forEach(n => { if (!L.some(s => s.name.trim() == n)) { L.push({ id: uid(), name: n }); k++ } });
    save(); alert('تمت إضافة ' + k + ' اسم' + (names.length - k ? ' (وتخطي ' + (names.length - k) + ' مكرر)' : '') + ' إلى ' + secName[addSec]()); render();
  };
  window.stAddGo = () => { addSec = stSec; addGo() };
  const ovs = window.vStuHub;
  window.vStuHub = function () {
    const h = ovs(), add = `<div class="card"><b>➕ إضافة أسماء إلى ${esc(secName[stSec]())}</b><textarea id="ab" placeholder="اكتب الأسماء، كل اسم في سطر" style="margin-top:8px"></textarea><button class="btn g" style="width:100%;margin-top:8px" onclick="stAddGo()">+ إضافة</button></div>`;
    return h.replace('<input placeholder="🔍', add + '<input placeholder="🔍');
  };
  window.addSesGo = () => { const d = $('#nd').value; if (!d) return; const ex = S.ses.some(s => s.date == d); addSes(); alert(ex ? 'هذا التاريخ مضاف من قبل' : 'تمت إضافة الدرس') };
  window.mAddSGo = () => { const n0 = MQ().ses.length; mAddS(); alert(MQ().ses.length > n0 ? 'تمت إضافة الجلسة' : 'هذه الجلسة مضافة من قبل أو التاريخ ناقص') };
  window.vAdd = function () {
    addKind = 'x'; const kinds = '';
    const secs = addKind == 's' ? [['c', '📅 مالايسع'], ['mq', '📗 الماهر'], ['w', '📿 الورد']] : [['c', '📅 مالايسع'], ['mq', '📗 الماهر'], ...XL('📘')];
    let body;
    if (addKind == 's') body = `<textarea id="ab" placeholder="اكتب الأسماء، كل اسم في سطر"></textarea><button class="btn g" style="width:100%;margin-top:8px" onclick="addGo()">+ إضافة الأسماء إلى ${esc(secName[addSec]())}</button>`;
    else if (addSec == 'mq' || String(addSec).startsWith('x_')) body = `<label>التاريخ الهجري (كما في الشيت)</label><input id="mh" placeholder="مثال: 9 جمادى الأولى 1448" style="margin-bottom:8px"><div class="row"><input type="date" id="md" value="${today()}"><button class="btn g" onclick="mAddSGo()">+ جلسة جديدة</button></div>`;
    else body = `<div class="row"><input type="date" id="nd" value="${today()}"><button class="btn g" onclick="addSesGo()">+ درس جديد</button></div>`;
    return kinds + `<div class="card"><b>إلى أي قسم؟</b>${segH(secs, addSec, 'addS_')}${body}</div>` + (addSec == 'w' && addKind == 's' ? '<div class="card" style="text-align:center;color:var(--mut)">أسابيع الورد (الجمعات) تُضاف تلقائيًا ولا تحتاج إضافة</div>' : '');
  };
  window.nav = function () {
    const t = [['dash', '🏠', 'الرئيسية'], ['ds', '📚', 'دروسي'], ['wird', '📿', 'الورد المجمع'], ['stu', '👥', 'الطلاب'], ['add', '➕', 'إضافة دورة'], ['set', '⚙️', 'الإعدادات']];
    $('#nav').innerHTML = '<div class="br"><b>📖</b><span>دروسي</span></div>' + t.map(x => `<button class="${tab == x[0] ? 'on' : ''}" onclick="go('${x[0]}')"><i>${x[1]}</i>${x[2]}</button>`).join('');
  };
  window.xcNew = () => {
    const n = ($('#xn').value || '').trim(), m = ($('#xm').value || '').trim(); if (!n) { alert('اكتب اسم الدورة'); return }
    S.xc = S.xc || []; if (S.xc.some(c => c.name.trim() == n)) { alert('يوجد دورة بنفس الاسم'); return }
    const x = { id: uid(), name: n, mosque: m, stu: [], ses: [], att: {} }; S.xc.push(x); save(); addSec = 'x_' + x.id; alert('تم إنشاء الدورة، تجدها في دروسي والطلاب والرئيسية'); render();
  };
  window.vAdd = function () { return `<div class="card"><b>🆕 دورة جديدة</b><br><br><label>اسم الدورة</label><input id="xn" placeholder="مثال: دورة التجويد"><br><br><label>اسم المسجد</label><input id="xm" placeholder="مثال: مسجد النور"><br><br><button class="btn g" style="width:100%" onclick="xcNew()">➕ إنشاء الدورة</button></div>` };
  const ohx = window.head;
  window.head = function () { ohx(); if (tab == 'ds' && String(dsSec).startsWith('x_')) { const M = MQ(); $('#h1').textContent = M.name; $('#h2').textContent = M.mosque || 'دروسي' } };
  window.cfm = (msg, fn, danger) => {
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:#000a;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px';
    d.innerHTML = '<div style="background:var(--card,#fff);color:var(--tx,#14213d);border-radius:24px;padding:24px 20px;max-width:340px;width:100%;text-align:center;box-shadow:0 20px 60px #0008"><div style="font-size:42px;margin-bottom:8px">' + (danger ? '⚠️' : '❓') + '</div><b style="font-size:18px;line-height:1.7;display:block;margin-bottom:18px">' + msg + '</b><div style="display:flex;gap:10px"><button id="cfy" style="flex:1;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:700;color:#fff;cursor:pointer;background:' + (danger ? '#d92d2d' : '#1e9e5a') + '">أوكي، تمام</button><button id="cfn" style="flex:1;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:700;cursor:pointer;background:var(--soft,#eef1f6);color:var(--tx,#14213d)">إلغاء</button></div></div>';
    document.body.appendChild(d); d.querySelector('#cfy').onclick = () => { d.remove(); fn() }; d.querySelector('#cfn').onclick = () => d.remove();
  };
  [['mAll', 'الماهر / الدورة الجديدة'], ['allAtt', 'مالايسع'], ['wAll', 'الورد']].forEach(([nm, who]) => {
    const o = window[nm]; if (typeof o != 'function') return;
    window[nm] = function (v) { const a = arguments, t = this; window.cfm(v ? 'هل تريد تسجيل <u>الكل</u> حاضرين؟' : 'هل أنت متأكد من <u>مسح</u> الحضور كله لهذا اليوم؟<br><small style="font-weight:400">لن تستطيع التراجع</small>', () => o.apply(t, a), !v) };
  });
  const stF = document.createElement('style');
  stF.textContent = '.fp{margin-top:12px}.fh{display:flex;align-items:center;gap:10px;margin-bottom:10px}.fh .ar{flex:none;width:40px;height:40px;border-radius:50%;border:0;background:var(--soft,#eef1f6);color:var(--tx,#14213d);font-size:24px;font-weight:700;cursor:pointer;transition:transform .15s}.fh .ar:active{transform:scale(.9)}.fh .ar:disabled{opacity:.3;cursor:default}.fh .ti{flex:1;text-align:center;line-height:1.5}.fh .ti b{display:block;font-size:17px;font-weight:600}.fh .ti span{font-size:14px;color:var(--mut,#6b7794)}.fs{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 10px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}.fs::-webkit-scrollbar{display:none}.fc{flex:none;min-width:78px;scroll-snap-align:center;border:0;border-radius:20px;padding:10px 6px;background:var(--soft,#eef1f6);color:var(--tx,#14213d);font:inherit;text-align:center;cursor:pointer;position:relative;transition:transform .15s}.fc:active{transform:scale(.95)}.fc i{display:block;font-style:normal;font-size:22px;font-weight:700;line-height:1.2}.fc em{display:block;font-style:normal;font-size:12px;opacity:.85}.fc small{display:block;font-size:11px;opacity:.7;margin-top:2px}.fc.on{background:linear-gradient(135deg,var(--bl,#0a3d91),var(--bl2,#1565d8));color:#fff;box-shadow:0 6px 16px #1565d855}.fc.fu{opacity:.55}.fc.fo{opacity:.45;text-decoration:line-through}.fc.nw::after{content:"";position:absolute;top:7px;left:9px;width:8px;height:8px;border-radius:50%;background:#1e9e5a}';
  document.head.appendChild(stF);
  const hp = d => { const o = {}; HL.formatToParts(new Date(d + 'T12:00:00Z')).forEach(p => o[p.type] = p.value); return o };
  const ovW = window.vWird;
  window.wpick = d => { curF = d; render() };
  window.wstep = k => { const all = fridays(curY()), i = all.indexOf(curF) + k; if (i >= 0 && i < all.length) { curF = all[i]; render() } };
  window.vWird = function () {
    const h = ovW(), y = curY(), all = fridays(y), off = S.wo || {}, t = today();
    const nowF = [...all].reverse().find(d => d <= t) || all[0], i = all.indexOf(curF), c = hp(curF);
    const picker = '<div class="fp"><div class="fh"><button class="ar" onclick="wstep(-1)" ' + (i <= 0 ? 'disabled' : '') + '>›</button><div class="ti"><b>الجمعة ' + c.day + ' ' + c.month + '</b><span>' + c.year + ' هـ • ' + curF.replace(/-/g, '/') + '<br>الجمعة ' + (i + 1) + ' من ' + all.length + (off[curF] ? ' • إجازة' : '') + '</span></div><button class="ar" onclick="wstep(1)" ' + (i >= all.length - 1 ? 'disabled' : '') + '>‹</button></div><div class="fs" id="wfs">' + all.map(d => { const q = hp(d), g = d.split('-'); return '<button class="fc ' + (d == curF ? 'on ' : '') + (d > t ? 'fu ' : '') + (off[d] ? 'fo ' : '') + (d == nowF ? 'nw' : '') + '" onclick="wpick(\'' + d + '\')"><em>الجمعة</em><i>' + q.day + '</i><em>' + q.month + '</em><small>' + +g[2] + '/' + +g[1] + '</small></button>' }).join('') + '</div></div>';
    return h.replace(/<div class="row" style="margin-top:10px"><select onchange="curF=this\.value;render\(\)">[\s\S]*?<\/select>(<button[\s\S]*?<\/button>)<\/div>/, (m, b) => picker + '<div class="row" style="margin-top:6px">' + b + '</div>');
  };
  window.wScroll = () => { const e = document.getElementById('wfs'); if (e) { const s = e.querySelector('.on'); if (s) s.scrollIntoView({ inline: 'center', block: 'nearest' }) } };
  const oh4 = window.head;
  window.head = function () {
    oh4();
    if (tab == 'stu') { $('#h1').textContent = 'الطلاب'; $('#h2').textContent = 'كل قسم وطلابه' }
    if (tab == 'add') { $('#h1').textContent = 'إضافة دورة'; $('#h2').textContent = 'أنشئ دورة جديدة باسمها ومسجدها' }
  };
  function cleanUp() {
    const m = $('#main');
    if (tab == 'wird') { const wb = $('#wbulk'); if (wb && wb.closest('.card')) wb.closest('.card').remove(); m.querySelectorAll('[onclick="wImp()"]').forEach(b => b.remove()) }
  }
  window.render = function () { head(); nav(); $('#main').innerHTML = ({ dash: vDash, ds: vDs, wird: vWird, mq: vMq, att: vAtt, stu: vStuHub, add: vAdd, rep: vRep, set: vSet })[tab](); cleanUp(); setTimeout(wScroll, 50) };
})();
