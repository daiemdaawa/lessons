// sections.js - مقرأة الماهر بالقرآن (قسم منفصل) + فلاتر الدورة (كتاب الزكاة / يوم محدد) + صور الحضور + حفظ بلمسة
(function () {
  const ZK = '2026-08-22';
  const SCOL = ['#f4c4c4', '#1e9e5a', '#f59e0b', '#c9d1e0', '#eef1f6'];
  const st = document.createElement('style');
  st.textContent = '.seg{display:flex;gap:4px;background:var(--soft,#eef1f6);padding:4px;border-radius:14px;margin-bottom:12px}.seg button{flex:1;border:0;padding:11px 4px;border-radius:11px;background:transparent;font:inherit;font-weight:700;color:var(--mut,#6b7280);font-size:14px}.seg button.on{background:var(--card,#fff);color:var(--bl2,#1565d8);box-shadow:0 1px 6px #0002}.chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.chips button{border:0;border-radius:999px;padding:10px 14px;font:inherit;font-weight:700;font-size:14px;background:var(--soft,#eef1f6);color:var(--tx,#14213d)}.chips button.on{background:var(--bl2,#1565d8);color:#fff}';
  document.head.appendChild(st);

  // ---------- مقرأة الماهر بالقرآن ----------
  const MQ = () => { S.mq = S.mq || { name: 'الماهر بالقرآن', mosque: 'مسجد الصالحين', stu: [], ses: [], att: {} }; return S.mq; };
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
    const M = MQ(), d = $('#md').value, hl = ($('#mh').value || '').trim(); if (!d) return;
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
      T: '📗 ' + M.name, sub: M.mosque + ' • ' + lab + ' • ' + (only ? 'الحاضرون' : 'كل الطلاب'),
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
      T: '📅 ' + S.set.course, sub: (S.set.mosque && S.set.mosque != 'اسم المسجد' ? S.set.mosque + ' • ' : '') + lab + ' • ' + (only ? 'الحاضرون' : 'كل الطلاب'),
      cols: ss.map(x => shortD(x.date)), tot: ss.length,
      colTot: ss.map(x => S.stu.filter(s => (S.att[x.id] || {})[s.id]).length),
      rows: r.map(s => ({ n: s.name, c: s.c, p: s.p, m: ss.map(x => { const v = (S.att[x.id] || {})[s.id]; return v === true ? 1 : v ? 2 : 0 }) }))
    });
  };

  // ---------- صورة قائمة (أسماء × جلسات) ----------
  function listImg(o) {
    const N = o.cols.length || 1, n = o.rows.length, W = 2480, F0 = 'Cairo,Tahoma,Arial', nmw = 720, stw = 330, rn = 90, R = W - 60;
    const cw = Math.max(26, Math.min(150, (W - 120 - nmw - stw - rn) / N)), rot = N > 7 || cw < 120, hh = rot ? 270 : 150, PH = n ? 580 : 0, top = 330 + PH, rh = 76, H = Math.max(1300, top + hh + (n + 1) * rh + 230);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.direction = 'rtl';
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, 300); g.addColorStop(0, S.set.color || '#0a3d91'); g.addColorStop(1, '#1565d8'); x.fillStyle = g; x.fillRect(0, 0, W, 300);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 84px ' + F0; x.fillText(o.T, W / 2, 130, W - 160); x.font = '48px ' + F0; x.fillText(o.sub, W / 2, 225, W - 160);
    const WD = o.wird ? 'رفع' : 'حضر';
    { const pb = 330 + PH - 24, pw = 640, gp = 40;
      [[0, W / 2, 500, '#f5b301', '🥇'], [1, W / 2 + pw + gp, 430, '#8d9bb5', '🥈'], [2, W / 2 - pw - gp, 380, '#c77d3a', '🥉']].forEach(p => {
        const r = o.rows[p[0]]; if (!r) return;
        x.fillStyle = p[3]; x.beginPath(); x.roundRect(p[1] - pw / 2, pb - p[2], pw, p[2], [36, 36, 8, 8]); x.fill();
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '84px ' + F0; x.fillText(p[4], p[1], pb - p[2] + 100);
        x.font = 'bold 54px ' + F0; x.fillText(r.n, p[1], pb - p[2] + 180, pw - 50);
        x.font = '44px ' + F0; x.fillText(WD + ' ' + r.c + ' من أصل ' + o.tot, p[1], pb - p[2] + 245, pw - 50);
        x.font = 'bold 44px ' + F0; x.fillText(r.p + '%', p[1], pb - p[2] + 305, pw - 50);
      }); }
    const xs = R - rn - nmw, sx = xs - N * cw - stw, by = top + hh;
    x.fillStyle = '#0a3d91'; x.font = 'bold 44px ' + F0; x.textAlign = 'center'; x.fillText('الاسم', xs + nmw / 2, by - 20); x.fillText(o.wird ? 'الرفع' : 'الحضور', sx + stw / 2, by - 20);
    o.cols.forEach((lb, j) => {
      const cx = xs - (j + .5) * cw; x.save(); x.fillStyle = '#0a3d91';
      if (rot) { x.translate(cx + 14, by - 12); x.rotate(-Math.PI / 2); x.textAlign = 'left'; x.font = `bold ${Math.min(40, Math.max(22, cw * .8))}px ${F0}`; x.fillText(lb, 0, 0, hh - 30) }
      else { x.textAlign = 'center'; x.font = `bold ${Math.min(40, cw * .2)}px ${F0}`; x.fillText(lb, cx, by - 20, cw - 8) }
      x.restore();
    });
    o.rows.forEach((r, i) => {
      const y = by + i * rh;
      if (i % 2 == 0) { x.fillStyle = '#eef3fc'; x.fillRect(60, y, W - 120, rh) }
      x.fillStyle = '#6b7a99'; x.textAlign = 'center'; x.font = `bold ${rh * .45}px ${F0}`; x.fillText(i + 1, R - rn / 2, y + rh * .68);
      x.fillStyle = '#14213d'; x.textAlign = 'right'; x.font = `bold ${rh * .5}px ${F0}`; x.fillText(r.n, xs + nmw - 14, y + rh * .7, nmw - 30);
      r.m.forEach((v, j) => { x.fillStyle = SCOL[v]; x.beginPath(); x.roundRect(xs - (j + 1) * cw + 3, y + 6, cw - 6, rh - 12, 8); x.fill() });
      x.fillStyle = '#14213d'; x.textAlign = 'center'; x.font = `bold ${rh * .46}px ${F0}`; x.font = `bold ${rh * .38}px ${F0}`; x.fillText(WD + ' ' + r.c + ' من ' + o.tot, sx + stw * .36, y + rh * .67, stw * .62);
      x.fillStyle = '#d92d2d'; x.fillText(r.p + '%', sx + stw * .8, y + rh * .68);
    });
    const ty = by + n * rh; x.fillStyle = '#dfe8f7'; x.fillRect(60, ty, W - 120, rh);
    x.fillStyle = '#0a3d91'; x.textAlign = 'right'; x.font = `bold ${rh * .5}px ${F0}`; x.fillText(o.wird ? 'عدد من رفع' : 'عدد الحاضرين', xs + nmw - 14, ty + rh * .7);
    (o.colTot || []).forEach((v, j) => { x.textAlign = 'center'; x.font = `bold ${Math.min(rh * .45, cw * .6)}px ${F0}`; x.fillText(v, xs - (j + .5) * cw, ty + rh * .68) });
    x.fillStyle = '#1e9e5a'; x.fillRect(0, H - 150, W, 150); x.font = 'bold 46px ' + F0; x.textAlign = 'right'; let lx = W - 120;
    (o.wird ? [['رفع', SCOL[1]], ['لم يرفع', SCOL[0]], ['إجازة', SCOL[3]]] : [['حاضر', SCOL[1]], ['متأخر', SCOL[2]], ['غائب', SCOL[0]]]).forEach(t => { x.fillStyle = t[1]; x.fillRect(lx - 50, H - 105, 50, 50); x.fillStyle = '#fff'; x.fillText(t[0], lx - 70, H - 62); lx -= x.measureText(t[0]).width + 170 });
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '40px ' + F0; x.fillText(new Date().toLocaleDateString('ar-EG-u-nu-latn') + ' • ' + n + ' طالب • ' + o.tot + ' جلسة', 80, H - 62);
    $('#ov').innerHTML = `<div class="md"><p>اضغط «حفظ الصورة» أو اضغط مطولاً عليها</p><img src="${c.toDataURL('image/png')}"><br><br><button class="btn l" onclick="$('#ov').innerHTML=''">إغلاق</button></div>`;
    addSave();
  }
  // ---------- حفظ الصورة بلمسة واحدة ----------
  function addSave() {
    const m = $('#ov .md'); if (!m || m.querySelector('.sv')) return;
    const b = document.createElement('button'); b.className = 'btn g sv'; b.style.cssText = 'width:100%;margin-bottom:10px'; b.textContent = '💾 حفظ الصورة'; b.onclick = saveImg; m.insertBefore(b, m.querySelector('img'));
  }
  async function saveImg() {
    const im = $('#ov img'); if (!im) return;
    const bl = await (await fetch(im.src)).blob(), f = new File([bl], 'حضور.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return } catch (e) { if (e.name == 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'حضور.png'; document.body.appendChild(a); a.click(); a.remove();
  }
  window.sheetImg = function (o) { o.wird = /📿/.test(o.T || ''); listImg(o) };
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
  window.dsSec_ = v => { dsSec = v; render() };
  window.dsSub_ = v => { dsSub = v; render() };
  window.go = function (t) { if (t == 'mq') { dsSec = 'mq'; tab = 'ds' } else if (SUBS[t]) { dsSec = 'c'; dsSub = t; tab = 'ds' } else tab = t; render() };
  window.vDs = function () {
    const top = segH([['c', '📅 ' + (S.set.course || 'الدورة')], ['mq', '📗 ' + (MQ().name || 'الماهر')]], dsSec, 'dsSec_');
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
})();
