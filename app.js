/* ============================================================
   ENVELOPPES — app de gestion de finances personnelles
   Tout est stocké en local (localStorage). Aucune donnée envoyée
   nulle part.
   ============================================================ */

const STORE_KEY = 'enveloppes_data_v1';

const I18N = {
  fr: {
    'home.eyebrow':'Ce mois-ci','home.remaining':'Reste à dépenser','home.savings':'Épargne totale',
    'home.streak':'Défi en cours','home.trend':'Tendance des dépenses','home.byCategory':'Par catégorie',
    'home.coach':'🧭 Analyser mes dépenses',
    'range.week':'Sem.','range.month':'Mois','range.year':'Année',
    'exp.eyebrow':'Journal','exp.title':'Dépenses','exp.totalMonth':'Total du mois',
    'inc.title':'Revenus','inc.totalMonth':'Revenus du mois','home.income':'Revenus du mois',
    'add.income':'Nouveau revenu','unallocated':'non affectés',
    'env.eyebrow':'Budget','env.title':'Enveloppes',
    'sav.eyebrow':'Objectifs','sav.title':'Épargne','sav.wishlist':'Carnet de souhaits',
    'chal.eyebrow':'Se challenger','chal.title':'Défis',
    'tab.home':'Accueil','tab.expenses':'Dépenses','tab.envelopes':'Enveloppes','tab.savings':'Épargne','tab.challenges':'Défis',
    'spent':'dépensés','budgeted':'budgétés',
    'noData':'Rien à afficher pour l\'instant.',
    'add.expense':'Nouvelle dépense','add.envelope':'Nouvelle enveloppe','add.goal':'Nouvel objectif',
    'add.wish':'Nouveau souhait','add.challenge':'Nouveau défi','add.transfer':'Transférer entre enveloppes',
    'save':'Enregistrer','cancel':'Annuler','delete':'Supprimer','close':'Fermer',
  },
  en: {
    'home.eyebrow':'This month','home.remaining':'Left to spend','home.savings':'Total savings',
    'home.streak':'Active challenge','home.trend':'Spending trend','home.byCategory':'By category',
    'home.coach':'🧭 Analyse my spending',
    'range.week':'Week','range.month':'Month','range.year':'Year',
    'exp.eyebrow':'Log','exp.title':'Expenses','exp.totalMonth':'Total this month',
    'inc.title':'Income','inc.totalMonth':'Income this month','home.income':'Income this month',
    'add.income':'New income','unallocated':'unallocated',
    'env.eyebrow':'Budget','env.title':'Envelopes',
    'sav.eyebrow':'Goals','sav.title':'Savings','sav.wishlist':'Wishlist',
    'chal.eyebrow':'Challenge yourself','chal.title':'Challenges',
    'tab.home':'Home','tab.expenses':'Expenses','tab.envelopes':'Envelopes','tab.savings':'Savings','tab.challenges':'Challenges',
    'spent':'spent','budgeted':'budgeted',
    'noData':'Nothing to show yet.',
    'add.expense':'New expense','add.envelope':'New envelope','add.goal':'New goal',
    'add.wish':'New wish','add.challenge':'New challenge','add.transfer':'Transfer between envelopes',
    'save':'Save','cancel':'Cancel','delete':'Delete','close':'Close',
  }
};
function t(key){ const l = state.settings.lang || 'fr'; return (I18N[l] && I18N[l][key]) || key; }

const CATEGORY_COLORS = ['#2F5D62','#C89B3C','#B65C38','#6B7FB0','#8C6E9C','#5C8A5C','#B0777D','#7A6A53'];

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function todayISO(){ return new Date().toISOString().slice(0,10); }
function monthKey(dateStr){ return (dateStr||todayISO()).slice(0,7); }
function fmt(amount){
  const cur = state.settings.currency || 'EUR';
  const symbol = cur === 'EUR' ? '€' : 'DH';
  const n = Number(amount||0).toLocaleString(state.settings.lang==='en'?'en-US':'fr-FR', {minimumFractionDigits:2, maximumFractionDigits:2});
  return cur === 'EUR' ? `${n} ${symbol}` : `${n} ${symbol}`;
}
function fmtDate(d){
  const dt = new Date(d+'T00:00:00');
  return dt.toLocaleDateString(state.settings.lang==='en'?'en-US':'fr-FR', {day:'2-digit', month:'short'});
}

/* ---------------- default data ---------------- */
function defaultData(){
  const baseCats = [
    {id:'logement', name:'Logement', custom:false},
    {id:'courses', name:'Courses', custom:false},
    {id:'transport', name:'Transport', custom:false},
    {id:'loisirs', name:'Loisirs', custom:false},
    {id:'sante', name:'Santé', custom:false},
    {id:'autres', name:'Autres', custom:false},
  ];
  return {
    settings:{ lang:'fr', currency:'EUR', alertThreshold:0.8, reminderDay:6, lastReminderWeek:null },
    categories: baseCats,
    expenses: [],
    incomes: [],
    envelopes: [
      {id:'env-log', name:'Logement', categoryId:'logement', type:'budget', monthlyBudget:0, allowNegative:true, color:CATEGORY_COLORS[0]},
      {id:'env-cou', name:'Courses', categoryId:'courses', type:'budget', monthlyBudget:0, allowNegative:true, color:CATEGORY_COLORS[1]},
    ],
    goals: [
      {id:'goal-urg', name:'Fonds d\'urgence', targetAmount:1000, currentAmount:0, targetDate:null, color:'#2F5D62'},
    ],
    wishlist: [],
    challenges: [],
  };
}

function load(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return defaultData();
    const parsed = JSON.parse(raw);
    // merge safety for missing fields after updates
    const d = defaultData();
    return Object.assign({}, d, parsed, {
      settings: Object.assign({}, d.settings, parsed.settings||{})
    });
  }catch(e){ console.error('load error', e); return defaultData(); }
}
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

let state = load();

/* ---------------- computed helpers ---------------- */
function expensesForMonth(mKey){ return state.expenses.filter(e=>monthKey(e.date)===mKey); }
function currentMonthKey(){ return monthKey(todayISO()); }

function totalBudget(mKey){
  return state.envelopes.filter(e=>e.type==='budget').reduce((s,e)=>s+Number(e.monthlyBudget||0),0);
}
function totalSpent(mKey){
  return expensesForMonth(mKey).reduce((s,e)=>s+Number(e.amount||0),0);
}
function incomesForMonth(mKey){ return state.incomes.filter(i=>monthKey(i.date)===mKey); }
function totalIncome(mKey){
  return incomesForMonth(mKey).reduce((s,i)=>s+Number(i.amount||0),0);
}
function envelopeSpent(env, mKey){
  return expensesForMonth(mKey).filter(e=>e.categoryId===env.categoryId).reduce((s,e)=>s+Number(e.amount||0),0);
}
function totalSavings(){
  return state.goals.reduce((s,g)=>s+Number(g.currentAmount||0),0);
}
function catName(id){ const c = state.categories.find(c=>c.id===id); return c ? c.name : id; }
function catColor(id){ const idx = state.categories.findIndex(c=>c.id===id); return CATEGORY_COLORS[idx % CATEGORY_COLORS.length] || '#999'; }

/* ============================================================
   RENDER: HOME
   ============================================================ */
function renderHome(){
  const mKey = currentMonthKey();
  const budget = totalBudget(mKey);
  const spent = totalSpent(mKey);
  const remaining = budget - spent;
  document.getElementById('home-month-label').textContent =
    new Date().toLocaleDateString(state.settings.lang==='en'?'en-US':'fr-FR', {month:'long', year:'numeric'});
  const remEl = document.getElementById('home-remaining');
  remEl.textContent = fmt(remaining);
  remEl.classList.toggle('neg', remaining < 0);
  document.getElementById('home-spent-pill').textContent = `${fmt(spent)} ${t('spent')}`;
  document.getElementById('home-budget-pill').textContent = `${fmt(budget)} ${t('budgeted')}`;
  document.getElementById('home-savings').textContent = fmt(totalSavings());

  const income = totalIncome(mKey);
  document.getElementById('home-income').textContent = fmt(income);
  document.getElementById('home-unallocated-pill').textContent = `${fmt(income-budget)} ${t('unallocated')}`;

  const activeChallenge = state.challenges.find(c=>c.status==='active');
  document.getElementById('home-streak').textContent = activeChallenge ?
    `🔥 ${activeChallenge.streak||0}` : '—';

  renderBanners();
  drawTrendChart(document.getElementById('trend-seg').querySelector('.active').dataset.range);
  drawCategoryChart();
}

function renderBanners(){
  const box = document.getElementById('home-banners');
  box.innerHTML = '';
  const mKey = currentMonthKey();
  // envelope threshold alerts
  state.envelopes.filter(e=>e.type==='budget' && Number(e.monthlyBudget)>0).forEach(env=>{
    const spent = envelopeSpent(env, mKey);
    const pct = spent / Number(env.monthlyBudget);
    if(pct >= 1){
      box.insertAdjacentHTML('beforeend', `<div class="banner"><div><b>${env.name}</b>Enveloppe dépassée : ${fmt(spent)} / ${fmt(env.monthlyBudget)}</div><button class="close" onclick="this.parentElement.remove()">×</button></div>`);
    } else if(pct >= (state.settings.alertThreshold||0.8)){
      box.insertAdjacentHTML('beforeend', `<div class="banner"><div><b>${env.name}</b>${Math.round(pct*100)}% du budget utilisé (${fmt(spent)} / ${fmt(env.monthlyBudget)})</div><button class="close" onclick="this.parentElement.remove()">×</button></div>`);
    }
  });
  // saturday weekly reminder
  const now = new Date();
  const weekKey = `${now.getFullYear()}-W${Math.ceil((((now - new Date(now.getFullYear(),0,1))/86400000)+new Date(now.getFullYear(),0,1).getDay()+1)/7)}`;
  if(now.getDay() === (state.settings.reminderDay ?? 6) && state.settings.lastReminderWeek !== weekKey){
    box.insertAdjacentHTML('beforeend', `<div class="banner saturday"><div><b>Rappel hebdo</b>C'est samedi — pense à logger tes dépenses de la semaine.</div><button class="close" onclick="dismissReminder('${weekKey}')">×</button></div>`);
    if('Notification' in window && Notification.permission === 'granted'){
      new Notification('Enveloppes', {body:'Pense à logger tes dépenses de la semaine 📒'});
    }
  }
}
function dismissReminder(weekKey){
  state.settings.lastReminderWeek = weekKey;
  save();
  renderBanners();
}

/* ---------------- charts (lightweight canvas, no lib) ---------------- */
function drawTrendChart(range){
  const canvas = document.getElementById('trend-chart');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = 150;
  canvas.width = w*dpr; canvas.height = h*dpr; ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,w,h);

  let labels=[], values=[];
  const now = new Date();
  if(range==='week'){
    for(let i=6;i>=0;i--){
      const d = new Date(now); d.setDate(d.getDate()-i);
      const iso = d.toISOString().slice(0,10);
      labels.push(d.toLocaleDateString('fr-FR',{weekday:'narrow'}));
      values.push(state.expenses.filter(e=>e.date===iso).reduce((s,e)=>s+Number(e.amount),0));
    }
  } else if(range==='month'){
    const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
    for(let d=1; d<=daysInMonth; d+=Math.ceil(daysInMonth/12)){
      const iso = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const rangeEnd = Math.min(d+Math.ceil(daysInMonth/12)-1, daysInMonth);
      let sum=0;
      for(let dd=d; dd<=rangeEnd; dd++){
        const iso2 = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
        sum += state.expenses.filter(e=>e.date===iso2).reduce((s,e)=>s+Number(e.amount),0);
      }
      labels.push(d); values.push(sum);
    }
  } else {
    for(let i=11;i>=0;i--){
      const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
      const mk = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      labels.push(d.toLocaleDateString('fr-FR',{month:'narrow'}));
      values.push(expensesForMonth(mk).reduce((s,e)=>s+Number(e.amount),0));
    }
  }
  drawLineChart(ctx, w, h, labels, values, '#2F5D62');
}

function drawLineChart(ctx, w, h, labels, values, color){
  const pad = {l:8,r:8,t:14,b:20};
  const max = Math.max(...values, 1);
  const stepX = (w-pad.l-pad.r) / Math.max(values.length-1,1);
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath();
  values.forEach((v,i)=>{
    const x = pad.l + i*stepX;
    const y = pad.t + (1-(v/max))*(h-pad.t-pad.b);
    if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  });
  ctx.stroke();
  // fill
  ctx.lineTo(pad.l+(values.length-1)*stepX, h-pad.b);
  ctx.lineTo(pad.l, h-pad.b);
  ctx.closePath();
  ctx.fillStyle = color+'18';
  ctx.fill();
  // dots
  ctx.fillStyle = color;
  values.forEach((v,i)=>{
    const x = pad.l + i*stepX;
    const y = pad.t + (1-(v/max))*(h-pad.t-pad.b);
    ctx.beginPath(); ctx.arc(x,y,2.5,0,7); ctx.fill();
  });
  // labels
  ctx.fillStyle = '#5C6763'; ctx.font = '10px Inter'; ctx.textAlign='center';
  labels.forEach((l,i)=>{
    if(labels.length>14 && i%2!==0) return;
    const x = pad.l + i*stepX;
    ctx.fillText(String(l), x, h-4);
  });
}

function drawCategoryChart(){
  const canvas = document.getElementById('cat-chart');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = 150;
  canvas.width = w*dpr; canvas.height = h*dpr; ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,w,h);
  const mKey = currentMonthKey();
  const byCategory = {};
  expensesForMonth(mKey).forEach(e=>{ byCategory[e.categoryId] = (byCategory[e.categoryId]||0) + Number(e.amount); });
  const entries = Object.entries(byCategory).sort((a,b)=>b[1]-a[1]);
  if(entries.length===0){
    ctx.fillStyle='#5C6763'; ctx.font='13px Inter'; ctx.textAlign='center';
    ctx.fillText(t('noData'), w/2, h/2);
    return;
  }
  const max = Math.max(...entries.map(e=>e[1]));
  const barH = Math.min(26, (h-10)/entries.length - 8);
  entries.forEach(([catId,val],i)=>{
    const y = 8 + i*(barH+10);
    const barW = (val/max) * (w-90);
    ctx.fillStyle = catColor(catId);
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(78, y, Math.max(barW,3), barH, 6) : ctx.rect(78,y,barW,barH);
    ctx.fill();
    ctx.fillStyle = '#1E2A2E'; ctx.font='11px Inter'; ctx.textAlign='left';
    ctx.fillText(catName(catId).slice(0,10), 0, y+barH/2+4);
    ctx.textAlign='right'; ctx.font='11px IBM Plex Mono';
    ctx.fillText(fmt(val), w, y+barH/2+4);
  });
}

document.getElementById('trend-seg').addEventListener('click', (e)=>{
  const btn = e.target.closest('button'); if(!btn) return;
  document.querySelectorAll('#trend-seg button').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  drawTrendChart(btn.dataset.range);
});

/* ============================================================
   RENDER: EXPENSES
   ============================================================ */
function renderExpenses(){
  const mKey = currentMonthKey();
  document.getElementById('exp-total-month').textContent = fmt(totalSpent(mKey));
  const list = document.getElementById('expenses-list');
  const items = [...state.expenses].sort((a,b)=> b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if(items.length===0){
    list.innerHTML = `<div class="empty"><span class="glyph">📒</span>${t('noData')}</div>`;
    return;
  }
  list.innerHTML = `<div class="card">` + items.map(e=>`
    <div class="list-row">
      <div class="dot" style="background:${catColor(e.categoryId)}"></div>
      <div class="list-main">
        <div class="list-title">${catName(e.categoryId)}</div>
        <div class="list-sub">${fmtDate(e.date)}${e.note? ' · '+escapeHtml(e.note):''}</div>
      </div>
      <div class="list-amount">${fmt(e.amount)}</div>
      <button class="icon-btn" style="background:none;color:#B4453A;width:24px;height:24px;font-size:14px;" onclick="deleteExpense('${e.id}')">×</button>
    </div>`).join('') + `</div>`;
}
function deleteExpense(id){
  state.expenses = state.expenses.filter(e=>e.id!==id);
  save(); renderAll();
}

function renderIncomes(){
  const mKey = currentMonthKey();
  const income = totalIncome(mKey);
  const budget = totalBudget(mKey);
  document.getElementById('inc-total-month').textContent = fmt(income);
  document.getElementById('inc-allocated-pill').textContent = `${fmt(budget)} ${t('budgeted')}`;
  document.getElementById('inc-unallocated-pill').textContent = `${fmt(income-budget)} ${t('unallocated')}`;

  const list = document.getElementById('incomes-list');
  const items = [...state.incomes].sort((a,b)=> b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if(items.length===0){
    list.innerHTML = `<div class="empty"><span class="glyph">💶</span>${t('noData')}</div>`;
  } else {
    list.innerHTML = `<div class="card">` + items.map(i=>`
      <div class="list-row">
        <div class="dot" style="background:#2F6B47"></div>
        <div class="list-main">
          <div class="list-title">${escapeHtml(i.source)}</div>
          <div class="list-sub">${fmtDate(i.date)}</div>
        </div>
        <div class="list-amount" style="color:#2F6B47;">${fmt(i.amount)}</div>
        <button class="icon-btn" style="background:none;color:#B4453A;width:24px;height:24px;font-size:14px;" onclick="deleteIncome('${i.id}')">×</button>
      </div>`).join('') + `</div>`;
  }
  list.innerHTML += `<button class="btn secondary" onclick="openAddIncome()">+ ${t('add.income')}</button>`;
}
function deleteIncome(id){
  state.incomes = state.incomes.filter(i=>i.id!==id);
  save(); renderAll();
}
function openAddIncome(){
  openModal(`
    <div class="modal-head"><h3>${t('add.income')}</h3><button onclick="closeModal()">×</button></div>
    <label>Source</label>
    <input id="f-source" placeholder="Ex: Salaire, Prime...">
    <label>Montant</label>
    <input id="f-amount" type="number" inputmode="decimal" step="0.01" placeholder="0.00">
    <label>Date</label>
    <input id="f-date" type="date" value="${todayISO()}">
    <button class="btn" onclick="saveIncome()">${t('save')}</button>
  `);
}
function saveIncome(){
  const source = document.getElementById('f-source').value.trim();
  const amount = parseFloat(document.getElementById('f-amount').value);
  if(!source) return alert('Source requise');
  if(!amount || amount<=0) return alert('Montant invalide');
  const date = document.getElementById('f-date').value || todayISO();
  state.incomes.push({id:uid(), source, amount, date});
  save(); closeModal(); renderAll();
}

document.getElementById('exp-seg').addEventListener('click', (e)=>{
  const btn = e.target.closest('button'); if(!btn) return;
  document.querySelectorAll('#exp-seg button').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  const isIncome = btn.dataset.sub === 'incomes';
  document.getElementById('sub-expenses').style.display = isIncome ? 'none':'block';
  document.getElementById('sub-incomes').style.display = isIncome ? 'block':'none';
  document.getElementById('exp-view-title').textContent = isIncome ? t('inc.title') : t('exp.title');
});

/* ============================================================
   RENDER: ENVELOPES
   ============================================================ */
function renderEnvelopes(){
  const mKey = currentMonthKey();
  const list = document.getElementById('envelopes-list');
  if(state.envelopes.length===0){
    list.innerHTML = `<div class="empty"><span class="glyph">✉️</span>${t('noData')}</div>`;
  } else {
    list.innerHTML = state.envelopes.map(env=>{
      const spent = envelopeSpent(env, mKey);
      const budget = Number(env.monthlyBudget||0);
      const pct = budget>0 ? Math.min(100, Math.round(spent/budget*100)) : 0;
      const over = spent > budget;
      return `
      <div class="envelope" onclick="openEditEnvelope('${env.id}')">
        <div class="flap-shade"></div>
        <div class="envelope-inner">
          <div class="envelope-head">
            <div class="envelope-name">${escapeHtml(env.name)}</div>
            <div class="seal" style="--pct:${pct};--seal-col:${over?'#B4453A':env.color||'#2F5D62'}"><span>${pct}%</span></div>
          </div>
          <div class="envelope-bar-track"><div class="envelope-bar-fill" style="width:${Math.min(pct,100)}%; background:${over?'#B4453A':env.color||'#2F5D62'}"></div></div>
          <div class="envelope-meta">
            <span>${fmt(spent)} ${t('spent')}</span>
            <span class="${over?'mono':''}" style="${over?'color:#B4453A;font-weight:600':''}">${fmt(budget-spent)} ${over ? '(dépassé)' : 'restant'}</span>
          </div>
        </div>
      </div>`;
    }).join('');
  }
  list.innerHTML += `<button class="btn secondary" onclick="openAddEnvelope()">+ ${t('add.envelope')}</button>`;
}

/* ============================================================
   RENDER: SAVINGS + WISHLIST
   ============================================================ */
function renderSavings(){
  const goalsList = document.getElementById('goals-list');
  if(state.goals.length===0){
    goalsList.innerHTML = `<div class="empty"><span class="glyph">🌱</span>${t('noData')}</div>`;
  } else {
    goalsList.innerHTML = state.goals.map(g=>{
      const pct = g.targetAmount>0 ? Math.min(100, Math.round(g.currentAmount/g.targetAmount*100)) : 0;
      let dateInfo = '';
      if(g.targetDate){
        const daysLeft = Math.ceil((new Date(g.targetDate) - new Date())/86400000);
        const monthsLeft = Math.max(1, Math.ceil(daysLeft/30));
        const remaining = Math.max(0, g.targetAmount - g.currentAmount);
        const perMonth = remaining/monthsLeft;
        dateInfo = daysLeft>0
          ? `<div class="list-sub" style="margin-top:6px;">🎯 ${fmtDate(g.targetDate)} · ~${fmt(perMonth)}/mois pour y arriver</div>`
          : `<div class="list-sub" style="margin-top:6px;color:#B65C38;">Date cible dépassée</div>`;
      }
      return `
      <div class="envelope" style="--seal-col:${g.color}" onclick="openEditGoal('${g.id}')">
        <div class="flap-shade"></div>
        <div class="envelope-inner">
          <div class="envelope-head">
            <div class="envelope-name">${escapeHtml(g.name)}</div>
            <div class="seal" style="--pct:${pct};--seal-col:${g.color||'#C89B3C'}"><span>${pct}%</span></div>
          </div>
          <div class="envelope-bar-track"><div class="envelope-bar-fill" style="width:${pct}%; background:${g.color||'#C89B3C'}"></div></div>
          <div class="envelope-meta"><span>${fmt(g.currentAmount)}</span><span>/ ${fmt(g.targetAmount)}</span></div>
          ${dateInfo}
        </div>
      </div>`;
    }).join('');
  }
  goalsList.innerHTML += `<button class="btn secondary" onclick="openAddGoal()">+ ${t('add.goal')}</button>`;

  const wishBox = document.getElementById('wishlist-list');
  if(state.wishlist.length===0){
    wishBox.innerHTML = `<div class="empty"><span class="glyph">✨</span>${t('noData')}</div>`;
  } else {
    wishBox.innerHTML = state.wishlist.map(w=>{
      const goal = state.goals.find(g=>g.id===w.envelopeId);
      const saved = goal ? Number(goal.currentAmount) : 0;
      const gap = Math.max(0, Number(w.price) - saved);
      const gapText = goal
        ? (gap<=0 ? `✅ Objectif atteint via ${goal.name}` : `Il manque ${fmt(gap)} (via ${goal.name})`)
        : '';
      return `
      <div class="wish-card" onclick="openEditWish('${w.id}')">
        <div class="wish-photo">${w.photo? `<img src="${w.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">` : '🎁'}</div>
        <div class="wish-info">
          <div class="list-title">${escapeHtml(w.name)} ${w.bought?'✅':''}</div>
          <div class="list-sub">${fmt(w.price)}${w.link? ' · <a href="'+w.link+'" target="_blank" onclick="event.stopPropagation()">lien</a>':''}</div>
          ${gapText? `<div class="wish-gap ${gap<=0?'done':''}">${gapText}</div>`:''}
        </div>
      </div>`;
    }).join('');
  }
  wishBox.innerHTML += `<button class="btn secondary" onclick="openAddWish()">+ ${t('add.wish')}</button>`;
}

/* ============================================================
   RENDER: CHALLENGES
   ============================================================ */
function renderChallenges(){
  const list = document.getElementById('challenges-list');
  if(state.challenges.length===0){
    list.innerHTML = `<div class="empty"><span class="glyph">🎯</span>${t('noData')}</div>`;
  } else {
    list.innerHTML = state.challenges.map(c=>{
      let dotsHtml = '';
      if(c.type==='nospend'){
        dotsHtml = `<div class="streak-dots">` + Array.from({length:c.duration}).map((_,i)=>{
          const d = new Date(c.startDate); d.setDate(d.getDate()+i);
          const iso = d.toISOString().slice(0,10);
          const rec = (c.days||[]).find(x=>x.date===iso);
          const isToday = iso === todayISO();
          const cls = rec ? (rec.success?'success':'fail') : '';
          return `<div class="streak-dot ${cls} ${isToday?'today':''}" onclick="toggleChallengeDay('${c.id}','${iso}')">${i+1}</div>`;
        }).join('') + `</div>`;
      }
      const roundupInfo = c.type==='roundup' ? `<div class="list-sub" style="margin-top:8px;">Total arrondi épargné : <b class="mono">${fmt(c.roundupTotal||0)}</b></div>` : '';
      return `
      <div class="challenge-card">
        <div class="row">
          <div>
            <div class="list-title">${c.type==='roundup'?'🪙':'🚫'} ${escapeHtml(c.name)}</div>
            <div class="list-sub">${c.type==='nospend' ? (c.duration+' jours · streak actuel: '+(c.streak||0)) : 'En continu'}</div>
          </div>
          <span class="pill ${c.status==='active'?'ok':''}">${c.status==='active'?'Actif':'Terminé'}</span>
        </div>
        ${dotsHtml}
        ${roundupInfo}
        <button class="btn danger" style="margin-top:12px;" onclick="deleteChallenge('${c.id}')">${t('delete')}</button>
      </div>`;
    }).join('');
  }
  list.innerHTML += `<button class="btn secondary" onclick="openAddChallenge()">+ ${t('add.challenge')}</button>`;
}
function toggleChallengeDay(challengeId, iso){
  const c = state.challenges.find(x=>x.id===challengeId);
  if(!c) return;
  c.days = c.days || [];
  const existing = c.days.find(d=>d.date===iso);
  if(!existing) c.days.push({date:iso, success:true});
  else if(existing.success) existing.success = false;
  else c.days = c.days.filter(d=>d.date!==iso);
  // recompute streak (consecutive success ending today or most recent day)
  let streak = 0;
  const sorted = [...c.days].sort((a,b)=>a.date.localeCompare(b.date));
  for(let i=sorted.length-1;i>=0;i--){
    if(sorted[i].success) streak++; else break;
  }
  c.streak = streak;
  save(); renderAll();
}
function deleteChallenge(id){
  state.challenges = state.challenges.filter(c=>c.id!==id);
  save(); renderAll();
}

/* ============================================================
   COACH (analyse basée sur des règles, 100% local)
   ============================================================ */
function runCoach(){
  const mKey = currentMonthKey();
  const now = new Date();
  const prevDate = new Date(now.getFullYear(), now.getMonth()-1, 1);
  const prevKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth()+1).padStart(2,'0')}`;
  const msgs = [];

  // 1. envelopes over budget
  state.envelopes.filter(e=>e.type==='budget' && Number(e.monthlyBudget)>0).forEach(env=>{
    const spent = envelopeSpent(env, mKey);
    const pct = spent/Number(env.monthlyBudget);
    if(pct >= 1) msgs.push(`<b>${env.name}</b> : dépassement de ${fmt(spent-env.monthlyBudget)} ce mois-ci.`);
    else if(pct >= 0.8) msgs.push(`<b>${env.name}</b> : ${Math.round(pct*100)}% du budget déjà utilisé — vigilance jusqu'à la fin du mois.`);
  });

  // 2. compare to previous month per category
  const byCat = {}, byCatPrev = {};
  expensesForMonth(mKey).forEach(e=> byCat[e.categoryId] = (byCat[e.categoryId]||0)+Number(e.amount));
  expensesForMonth(prevKey).forEach(e=> byCatPrev[e.categoryId] = (byCatPrev[e.categoryId]||0)+Number(e.amount));
  Object.keys(byCat).forEach(catId=>{
    const prev = byCatPrev[catId]||0;
    if(prev>0){
      const diff = ((byCat[catId]-prev)/prev)*100;
      if(diff >= 25) msgs.push(`<b>${catName(catId)}</b> a augmenté de ${Math.round(diff)}% par rapport au mois dernier.`);
      else if(diff <= -25) msgs.push(`<b>${catName(catId)}</b> a baissé de ${Math.round(Math.abs(diff))}% par rapport au mois dernier — bien joué.`);
    }
  });

  // 3. savings goals on track?
  state.goals.forEach(g=>{
    if(g.targetDate && g.targetAmount>0){
      const daysLeft = Math.ceil((new Date(g.targetDate) - now)/86400000);
      if(daysLeft>0){
        const monthsLeft = Math.max(1, daysLeft/30);
        const needed = (g.targetAmount-g.currentAmount)/monthsLeft;
        msgs.push(`Pour <b>${g.name}</b>, il te faudrait épargner environ ${fmt(needed)}/mois pour tenir ta date cible.`);
      }
    }
  });

  // 4. no-spend challenge streaks
  state.challenges.filter(c=>c.status==='active' && c.type==='nospend').forEach(c=>{
    if((c.streak||0) >= 3) msgs.push(`Ton défi <b>${c.name}</b> tient depuis ${c.streak} jours — continue comme ça.`);
  });

  // 5. general tip if nothing critical
  const tips = [
    "Vire l'épargne dès le début du mois, avant de dépenser le reste : elle devient une dépense fixe comme une autre.",
    "Une petite dépense récurrente (abonnement, café) pèse plus sur l'année qu'un gros achat ponctuel — regarde tes habitudes plus que les extrêmes.",
    "Fixer une date à un objectif d'épargne transforme une intention vague en engagement mensuel concret.",
  ];
  if(msgs.length===0) msgs.push(tips[Math.floor(Math.random()*tips.length)]);

  document.getElementById('coach-output').innerHTML = msgs.map(m=>`<div class="coach-msg">${m}</div>`).join('');
}

/* ============================================================
   MODALS / FORMS
   ============================================================ */
function openModal(html){
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-bg').classList.add('active');
}
function closeModal(){
  document.getElementById('modal-bg').classList.remove('active');
}
document.getElementById('modal-bg').addEventListener('click', (e)=>{ if(e.target.id==='modal-bg') closeModal(); });

function categoryOptions(selected){
  return state.categories.map(c=>`<option value="${c.id}" ${c.id===selected?'selected':''}>${escapeHtml(c.name)}</option>`).join('');
}
function goalOptions(selected){
  return `<option value="">—</option>` + state.goals.map(g=>`<option value="${g.id}" ${g.id===selected?'selected':''}>${escapeHtml(g.name)}</option>`).join('');
}

function openQuickAdd(){
  const view = document.querySelector('.view.active').id;
  if(view==='view-expenses'){
    const activeSub = document.querySelector('#exp-seg .active').dataset.sub;
    return activeSub==='incomes' ? openAddIncome() : openAddExpense();
  }
  if(view==='view-envelopes') return openAddEnvelope();
  if(view==='view-savings') return openAddGoal();
  if(view==='view-challenges') return openAddChallenge();
  return openAddExpense();
}

function openAddExpense(){
  openModal(`
    <div class="modal-head"><h3>${t('add.expense')}</h3><button onclick="closeModal()">×</button></div>
    <label>Catégorie</label>
    <select id="f-cat">${categoryOptions()}<option value="__new__">+ Nouvelle catégorie…</option></select>
    <div id="f-new-cat-wrap" style="display:none;"><label>Nom de la nouvelle catégorie</label><input id="f-new-cat" placeholder="Ex: Patinage"></div>
    <label>Montant</label>
    <input id="f-amount" type="number" inputmode="decimal" step="0.01" placeholder="0.00">
    <label>Date</label>
    <input id="f-date" type="date" value="${todayISO()}">
    <label>Note (optionnel)</label>
    <input id="f-note" placeholder="Ex: Courses de la semaine">
    <button class="btn" onclick="saveExpense()">${t('save')}</button>
  `);
  document.getElementById('f-cat').addEventListener('change', (e)=>{
    document.getElementById('f-new-cat-wrap').style.display = e.target.value==='__new__' ? 'block':'none';
  });
}
function saveExpense(){
  let catId = document.getElementById('f-cat').value;
  if(catId === '__new__'){
    const name = document.getElementById('f-new-cat').value.trim();
    if(!name) return alert('Nom de catégorie requis');
    catId = uid();
    state.categories.push({id:catId, name, custom:true});
  }
  const amount = parseFloat(document.getElementById('f-amount').value);
  if(!amount || amount<=0) return alert('Montant invalide');
  const date = document.getElementById('f-date').value || todayISO();
  const note = document.getElementById('f-note').value.trim();
  state.expenses.push({id:uid(), categoryId:catId, amount, date, note});

  // handle active roundup challenges
  const roundup = Math.ceil(amount*10)/10 - amount;
  state.challenges.filter(c=>c.status==='active' && c.type==='roundup').forEach(c=>{
    c.roundupTotal = (c.roundupTotal||0) + roundup;
    if(c.targetGoalId){
      const g = state.goals.find(g=>g.id===c.targetGoalId);
      if(g) g.currentAmount = Number(g.currentAmount||0) + roundup;
    }
  });

  save(); closeModal(); renderAll();
}

function openAddEnvelope(){
  openModal(`
    <div class="modal-head"><h3>${t('add.envelope')}</h3><button onclick="closeModal()">×</button></div>
    <label>Nom</label>
    <input id="f-name" placeholder="Ex: Restauration">
    <label>Catégorie de dépense liée</label>
    <select id="f-cat">${categoryOptions()}</select>
    <label>Budget mensuel</label>
    <input id="f-budget" type="number" inputmode="decimal" step="0.01" placeholder="0.00">
    <button class="btn" onclick="saveEnvelope()">${t('save')}</button>
  `);
}
function saveEnvelope(){
  const name = document.getElementById('f-name').value.trim();
  const categoryId = document.getElementById('f-cat').value;
  const monthlyBudget = parseFloat(document.getElementById('f-budget').value)||0;
  if(!name) return alert('Nom requis');
  const idx = state.envelopes.length % CATEGORY_COLORS.length;
  state.envelopes.push({id:uid(), name, categoryId, type:'budget', monthlyBudget, allowNegative:true, color:CATEGORY_COLORS[idx]});
  save(); closeModal(); renderAll();
}
function openEditEnvelope(id){
  const env = state.envelopes.find(e=>e.id===id);
  if(!env) return;
  openModal(`
    <div class="modal-head"><h3>${escapeHtml(env.name)}</h3><button onclick="closeModal()">×</button></div>
    <label>Nom</label><input id="f-name" value="${escapeHtml(env.name)}">
    <label>Budget mensuel</label><input id="f-budget" type="number" step="0.01" value="${env.monthlyBudget}">
    <div class="btn-row">
      <button class="btn" onclick="updateEnvelope('${id}')">${t('save')}</button>
      <button class="btn danger" onclick="deleteEnvelope('${id}')">${t('delete')}</button>
    </div>
  `);
}
function updateEnvelope(id){
  const env = state.envelopes.find(e=>e.id===id);
  env.name = document.getElementById('f-name').value.trim() || env.name;
  env.monthlyBudget = parseFloat(document.getElementById('f-budget').value)||0;
  save(); closeModal(); renderAll();
}
function deleteEnvelope(id){
  state.envelopes = state.envelopes.filter(e=>e.id!==id);
  save(); closeModal(); renderAll();
}

function openTransferModal(){
  const opts = env => state.envelopes.map(e=>`<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('');
  openModal(`
    <div class="modal-head"><h3>${t('add.transfer')}</h3><button onclick="closeModal()">×</button></div>
    <label>Depuis</label><select id="f-from">${opts()}</select>
    <label>Vers</label><select id="f-to">${opts()}</select>
    <label>Montant</label><input id="f-amount" type="number" step="0.01">
    <button class="btn" onclick="doTransfer()">${t('save')}</button>
  `);
}
function doTransfer(){
  const from = state.envelopes.find(e=>e.id===document.getElementById('f-from').value);
  const to = state.envelopes.find(e=>e.id===document.getElementById('f-to').value);
  const amount = parseFloat(document.getElementById('f-amount').value)||0;
  if(!from||!to||from.id===to.id||amount<=0) return alert('Vérifie ta sélection');
  from.monthlyBudget = Number(from.monthlyBudget) - amount;
  to.monthlyBudget = Number(to.monthlyBudget) + amount;
  save(); closeModal(); renderAll();
}

function openAddGoal(){
  openModal(`
    <div class="modal-head"><h3>${t('add.goal')}</h3><button onclick="closeModal()">×</button></div>
    <label>Nom</label><input id="f-name" placeholder="Ex: Voyage, Patinage, Couture...">
    <label>Montant cible</label><input id="f-target" type="number" step="0.01" placeholder="0.00">
    <label>Déjà épargné</label><input id="f-current" type="number" step="0.01" value="0">
    <label>Date cible (optionnel)</label><input id="f-date" type="date">
    <button class="btn" onclick="saveGoal()">${t('save')}</button>
  `);
}
function saveGoal(){
  const name = document.getElementById('f-name').value.trim();
  const targetAmount = parseFloat(document.getElementById('f-target').value)||0;
  const currentAmount = parseFloat(document.getElementById('f-current').value)||0;
  const targetDate = document.getElementById('f-date').value || null;
  if(!name) return alert('Nom requis');
  const colors = ['#C89B3C','#2F5D62','#B65C38','#6B7FB0','#8C6E9C'];
  state.goals.push({id:uid(), name, targetAmount, currentAmount, targetDate, color:colors[state.goals.length % colors.length]});
  save(); closeModal(); renderAll();
}
function openEditGoal(id){
  const g = state.goals.find(g=>g.id===id);
  if(!g) return;
  openModal(`
    <div class="modal-head"><h3>${escapeHtml(g.name)}</h3><button onclick="closeModal()">×</button></div>
    <label>Nom</label><input id="f-name" value="${escapeHtml(g.name)}">
    <label>Montant cible</label><input id="f-target" type="number" step="0.01" value="${g.targetAmount}">
    <label>Date cible</label><input id="f-date" type="date" value="${g.targetDate||''}">
    <label>Ajouter une contribution</label><input id="f-add" type="number" step="0.01" placeholder="0.00">
    <div class="btn-row">
      <button class="btn" onclick="contributeGoal('${id}')">Ajouter</button>
      <button class="btn secondary" onclick="updateGoal('${id}')">${t('save')}</button>
    </div>
    <button class="btn danger" onclick="deleteGoal('${id}')">${t('delete')}</button>
  `);
}
function contributeGoal(id){
  const g = state.goals.find(g=>g.id===id);
  const add = parseFloat(document.getElementById('f-add').value)||0;
  g.currentAmount = Number(g.currentAmount) + add;
  save(); closeModal(); renderAll();
}
function updateGoal(id){
  const g = state.goals.find(g=>g.id===id);
  g.name = document.getElementById('f-name').value.trim() || g.name;
  g.targetAmount = parseFloat(document.getElementById('f-target').value)||0;
  g.targetDate = document.getElementById('f-date').value || null;
  save(); closeModal(); renderAll();
}
function deleteGoal(id){
  state.goals = state.goals.filter(g=>g.id!==id);
  save(); closeModal(); renderAll();
}

function openAddWish(){
  openModal(`
    <div class="modal-head"><h3>${t('add.wish')}</h3><button onclick="closeModal()">×</button></div>
    <label>Nom</label><input id="f-name" placeholder="Ex: Nouvelle machine à coudre">
    <label>Prix</label><input id="f-price" type="number" step="0.01">
    <label>Lien (optionnel)</label><input id="f-link" placeholder="https://...">
    <label>Photo (optionnel)</label><input id="f-photo" type="file" accept="image/*">
    <label>Lier à un objectif d'épargne</label><select id="f-goal">${goalOptions()}</select>
    <button class="btn" onclick="saveWish()">${t('save')}</button>
  `);
}
function saveWish(){
  const name = document.getElementById('f-name').value.trim();
  const price = parseFloat(document.getElementById('f-price').value)||0;
  const link = document.getElementById('f-link').value.trim();
  const envelopeId = document.getElementById('f-goal').value || null;
  const fileInput = document.getElementById('f-photo');
  if(!name) return alert('Nom requis');
  const finish = (photo)=>{
    state.wishlist.push({id:uid(), name, price, link, photo, envelopeId, bought:false});
    save(); closeModal(); renderAll();
  };
  if(fileInput.files && fileInput.files[0]){
    const reader = new FileReader();
    reader.onload = ()=> finish(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else finish(null);
}
function openEditWish(id){
  const w = state.wishlist.find(w=>w.id===id);
  if(!w) return;
  openModal(`
    <div class="modal-head"><h3>${escapeHtml(w.name)}</h3><button onclick="closeModal()">×</button></div>
    <label>Nom</label><input id="f-name" value="${escapeHtml(w.name)}">
    <label>Prix</label><input id="f-price" type="number" step="0.01" value="${w.price}">
    <label>Lien</label><input id="f-link" value="${w.link||''}">
    <label>Lier à un objectif</label><select id="f-goal">${goalOptions(w.envelopeId)}</select>
    <label style="display:flex;align-items:center;gap:8px;margin-top:14px;text-transform:none;"><input type="checkbox" id="f-bought" style="width:auto;" ${w.bought?'checked':''}> Acheté</label>
    <div class="btn-row">
      <button class="btn" onclick="updateWish('${id}')">${t('save')}</button>
      <button class="btn danger" onclick="deleteWish('${id}')">${t('delete')}</button>
    </div>
  `);
}
function updateWish(id){
  const w = state.wishlist.find(w=>w.id===id);
  w.name = document.getElementById('f-name').value.trim()||w.name;
  w.price = parseFloat(document.getElementById('f-price').value)||0;
  w.link = document.getElementById('f-link').value.trim();
  w.envelopeId = document.getElementById('f-goal').value || null;
  w.bought = document.getElementById('f-bought').checked;
  save(); closeModal(); renderAll();
}
function deleteWish(id){
  state.wishlist = state.wishlist.filter(w=>w.id!==id);
  save(); closeModal(); renderAll();
}

function openAddChallenge(){
  openModal(`
    <div class="modal-head"><h3>${t('add.challenge')}</h3><button onclick="closeModal()">×</button></div>
    <label>Type de défi</label>
    <select id="f-type">
      <option value="nospend">No-spend days</option>
      <option value="roundup">Objectif arrondi</option>
    </select>
    <label>Nom</label><input id="f-name" placeholder="Ex: Semaine sans folies">
    <div id="f-duration-wrap">
      <label>Durée (jours)</label><input id="f-duration" type="number" value="7">
    </div>
    <div id="f-goal-wrap" style="display:none;">
      <label>Verser les arrondis vers</label><select id="f-goal">${goalOptions()}</select>
    </div>
    <button class="btn" onclick="saveChallenge()">${t('save')}</button>
  `);
  document.getElementById('f-type').addEventListener('change', (e)=>{
    const isRoundup = e.target.value==='roundup';
    document.getElementById('f-duration-wrap').style.display = isRoundup ? 'none':'block';
    document.getElementById('f-goal-wrap').style.display = isRoundup ? 'block':'none';
  });
}
function saveChallenge(){
  const type = document.getElementById('f-type').value;
  const name = document.getElementById('f-name').value.trim();
  if(!name) return alert('Nom requis');
  if(type==='nospend'){
    const duration = parseInt(document.getElementById('f-duration').value)||7;
    state.challenges.push({id:uid(), type, name, duration, startDate:todayISO(), days:[], streak:0, status:'active'});
  } else {
    const targetGoalId = document.getElementById('f-goal').value || null;
    state.challenges.push({id:uid(), type, name, targetGoalId, roundupTotal:0, startDate:todayISO(), status:'active'});
  }
  save(); closeModal(); renderAll();
}

/* ---------------- settings ---------------- */
function openSettings(){
  openModal(`
    <div class="modal-head"><h3>Réglages</h3><button onclick="closeModal()">×</button></div>
    <label>Langue</label>
    <select id="f-lang"><option value="fr" ${state.settings.lang==='fr'?'selected':''}>Français</option><option value="en" ${state.settings.lang==='en'?'selected':''}>English</option></select>
    <label>Devise</label>
    <select id="f-currency"><option value="EUR" ${state.settings.currency==='EUR'?'selected':''}>Euro (€)</option><option value="MAD" ${state.settings.currency==='MAD'?'selected':''}>Dirham (DH)</option></select>
    <label>Seuil d'alerte enveloppe</label>
    <input id="f-threshold" type="number" min="10" max="100" value="${Math.round((state.settings.alertThreshold||0.8)*100)}">
    <label>Jour du rappel hebdo</label>
    <select id="f-reminder-day">
      ${['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'].map((d,i)=>`<option value="${i}" ${state.settings.reminderDay===i?'selected':''}>${d}</option>`).join('')}
    </select>
    <button class="btn" onclick="requestNotifPermission()">🔔 Activer les notifications</button>
    <button class="btn" style="margin-top:10px;" onclick="saveSettings()">${t('save')}</button>
    <button class="btn ghost" style="margin-top:10px;" onclick="exportData()">Exporter mes données</button>
  `);
}
function saveSettings(){
  state.settings.lang = document.getElementById('f-lang').value;
  state.settings.currency = document.getElementById('f-currency').value;
  state.settings.alertThreshold = (parseInt(document.getElementById('f-threshold').value)||80)/100;
  state.settings.reminderDay = parseInt(document.getElementById('f-reminder-day').value);
  save(); closeModal(); applyI18n(); renderAll();
}
function requestNotifPermission(){
  if('Notification' in window) Notification.requestPermission();
}
function exportData(){
  const blob = new Blob([JSON.stringify(state,null,2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'enveloppes-sauvegarde.json'; a.click();
}

/* ---------------- misc ---------------- */
function escapeHtml(s){ return (s||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function applyI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    el.textContent = t(el.dataset.i18n);
  });
}

function switchTab(name){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById('view-'+name).classList.add('active');
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active', b.dataset.view===name));
  renderAll();
}

function renderAll(){
  renderHome();
  renderExpenses();
  renderIncomes();
  renderEnvelopes();
  renderSavings();
  renderChallenges();
}

/* ---------------- init ---------------- */
applyI18n();
renderAll();

if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').catch(e=>console.log('SW registration failed', e));
  });
}
