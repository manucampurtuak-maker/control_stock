/* =============================================
   WAREHOUSE CONTROL SYSTEM - MAIN SCRIPT
   ============================================= */

/* =============================================
   DUMMY DATA
   ============================================= */
const dummyData = {
  barang: [
    { kode:'52100002', nama:'Ni-Catalyst (BOM) Pricat',             kategori:'Bahan Baku', stok:520,  minStok:100, user:'Production', satuan:'Kg' },
    { kode:'52100006', nama:'Filter Aid (for Glycerine BOM)',       kategori:'Bahan Baku', stok:1250, minStok:300, user:'Production', satuan:'Kg' },
    { kode:'52100012', nama:'Aluminium Sulfate (BOM)',              kategori:'Bahan Baku', stok:80,   minStok:200, user:'Production', satuan:'Kg' },
    { kode:'52100018', nama:'BHT Food Grade',                       kategori:'Bahan Baku', stok:300,  minStok:150, user:'Production', satuan:'Kg' },
    { kode:'52100023', nama:'Hikalgen 351',                         kategori:'Bahan Baku', stok:20,   minStok:100, user:'Utility',    satuan:'Kg' },
    { kode:'52100025', nama:'OXYNON M-201',                         kategori:'Bahan Baku', stok:15,   minStok:80,  user:'Utility',    satuan:'Kg' },
    { kode:'52100027', nama:'Sodium Sulfite (Na2So3)',              kategori:'Bahan Baku', stok:890,  minStok:200, user:'Production', satuan:'Kg' },
    { kode:'52100029', nama:'Chemical Boiler Mate Type: SX-101E',   kategori:'Bahan Baku', stok:45,   minStok:150, user:'Utility',    satuan:'Kg' },
    { kode:'52100033', nama:'Calcium Hydroxide (Ca(OH)2) BOM',      kategori:'Bahan Baku', stok:630,  minStok:100, user:'Production', satuan:'Kg' },
    { kode:'52100035', nama:'ETDA solution BOM',                    kategori:'Bahan Baku', stok:1100, minStok:200, user:'Production', satuan:'Kg' },
  ],
  stokMasuk: [
    { id:'SM-001', tanggal:'2024-05-23', kodeBarang:'CH-001', namaBarang:'Asam Stearat',      jumlah:200, satuan:'Kg',    supplier:'PT Kimia Utama',    keterangan:'Pengiriman rutin' },
    { id:'SM-002', tanggal:'2024-05-23', kodeBarang:'GL-102', namaBarang:'Gliserin',           jumlah:30,  satuan:'Kg',    supplier:'CV Graha Kimia',    keterangan:'Restock bulanan' },
    { id:'SM-003', tanggal:'2024-05-22', kodeBarang:'PA-410', namaBarang:'Palm Acid Oil',      jumlah:300, satuan:'Kg',    supplier:'PT Palm Sejahtera', keterangan:'-' },
    { id:'SM-004', tanggal:'2024-05-22', kodeBarang:'SF-112', namaBarang:'Sorbitol',           jumlah:50,  satuan:'Kg',    supplier:'PT Kimia Utama',    keterangan:'Emergency restock' },
    { id:'SM-005', tanggal:'2024-05-21', kodeBarang:'GL-210', namaBarang:'Glycerin Batch',     jumlah:200, satuan:'Kg',    supplier:'CV Graha Kimia',    keterangan:'-' },
    { id:'SM-006', tanggal:'2024-05-20', kodeBarang:'FA-305', namaBarang:'Asam Lemak',         jumlah:150, satuan:'Kg',    supplier:'PT Lemak Jaya',     keterangan:'Pengiriman rutin' },
    { id:'SM-007', tanggal:'2024-05-19', kodeBarang:'ST-099', namaBarang:'Stearic Acid 1800',  jumlah:400, satuan:'Kg',    supplier:'PT Stearat Mas',    keterangan:'Batch baru' },
  ],
  stokKeluar: [
    { id:'SK-001', tanggal:'2024-05-23', kodeBarang:'GL-102', namaBarang:'Gliserin',           jumlah:80,  satuan:'Kg',    tujuan:'Produksi Line A',     keterangan:'Request produksi' },
    { id:'SK-002', tanggal:'2024-05-23', kodeBarang:'CH-001', namaBarang:'Asam Stearat',       jumlah:50,  satuan:'Kg',    tujuan:'Produksi Line B',     keterangan:'-' },
    { id:'SK-003', tanggal:'2024-05-22', kodeBarang:'PF-210', namaBarang:'Sabun Cair',         jumlah:55,  satuan:'Liter', tujuan:'Pengiriman Customer', keterangan:'Order #4521' },
    { id:'SK-004', tanggal:'2024-05-22', kodeBarang:'FA-305', namaBarang:'Asam Lemak',         jumlah:100, satuan:'Kg',    tujuan:'Produksi Line A',     keterangan:'-' },
    { id:'SK-005', tanggal:'2024-05-21', kodeBarang:'GL-210', namaBarang:'Glycerin Batch',     jumlah:70,  satuan:'Kg',    tujuan:'Produksi Line C',     keterangan:'Request produksi' },
    { id:'SK-006', tanggal:'2024-05-20', kodeBarang:'ST-099', namaBarang:'Stearic Acid 1800',  jumlah:200, satuan:'Kg',    tujuan:'Ekspor',              keterangan:'Shipment SIN-202' },
  ],
  chartWeekly: {
    labels: ['17 Mei','18 Mei','19 Mei','20 Mei','21 Mei','23 Mei','23 Mei'],
    masuk:  [800, 1450, 620, 1300, 900, 750, 1700],
    keluar: [400,  550, 200,  480, 350, 400,  780],
  }
};

/* =============================================
   UTILITIES
   ============================================= */
function getStatus(stok, minStok) {
  const r = stok / minStok;
  if (r <= 0.3) return { label:'Rendah',   cls:'badge-rendah' };
  if (r <= 0.8) return { label:'Cukup',    cls:'badge-cukup' };
  if (r <= 1.0) return { label:'Cukup',    cls:'badge-cukup' };
  return               { label:'Aman',     cls:'badge-aman' };
}

function formatNum(n)  { return n.toLocaleString('id-ID'); }
function setEl(id, val) { const e = document.getElementById(id); if (e) e.textContent = val; }

function formatDate(str) {
  return new Date(str).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' });
}

/* =============================================
   CLOCK
   ============================================= */
function startClock() {
  function tick() {
    const now = new Date();
    setEl('clock-time', now.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', second:'2-digit' }));
    setEl('clock-date', now.toLocaleDateString('id-ID', { weekday:'short', day:'numeric', month:'short', year:'numeric' }));
  }
  tick(); setInterval(tick, 1000);
}

/* =============================================
   HEADER USER DROPDOWN
   ============================================= */
function initHeaderDropdown() {
  const toggle = document.getElementById('header-user-toggle');
  const dropdown = document.getElementById('header-user-dropdown');
  if (!toggle || !dropdown) return;

  toggle.addEventListener('click', function(e) {
    e.stopPropagation();
    const isOpen = dropdown.classList.contains('show');
    dropdown.classList.toggle('show');
    toggle.classList.toggle('open');
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!toggle.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('show');
      toggle.classList.remove('open');
    }
  });

  // Close dropdown on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      dropdown.classList.remove('show');
      toggle.classList.remove('open');
    }
  });
}

/* =============================================
   LOAD COMPONENT
   ============================================= */
function getRootPrefix() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  return parts.length >= 2 ? '../' : '';
}

function normalizeComponentPaths(scopeEl) {
  const prefix = getRootPrefix();
  if (!scopeEl) return;

  scopeEl.querySelectorAll('[href]').forEach((el) => {
    const href = el.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('../')) return;
    if (href.startsWith('index.html') || href.startsWith('pages/')) {
      el.setAttribute('href', `${prefix}${href}`);
    }
  });

  scopeEl.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!src || src.startsWith('http') || src.startsWith('../')) return;
    if (src.startsWith('assets/')) {
      img.setAttribute('src', `${prefix}${src}`);
    }
  });
}

async function loadComponent(targetId, file, cb) {
  const url = `${getRootPrefix()}components/${file}`;
  try {
    const res  = await fetch(url);
    const html = await res.text();
    const el   = document.getElementById(targetId);
    if (el) {
      el.innerHTML = html;
      normalizeComponentPaths(el);
      if (cb) cb();
    }
  } catch(e) { console.warn('Component load failed:', url); }
}

function setActiveNav() {
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
}

/* =============================================
   LINE CHART
   ============================================= */
function initLineChart(data) {
  const ctx = document.getElementById('weeklyChart');
  if (!ctx || typeof Chart === 'undefined') return;
  const g1 = ctx.getContext('2d').createLinearGradient(0,0,0,230);
  g1.addColorStop(0,'rgba(224,32,32,0.25)'); g1.addColorStop(1,'rgba(224,32,32,0)');
  const g2 = ctx.getContext('2d').createLinearGradient(0,0,0,230);
  g2.addColorStop(0,'rgba(91,141,239,0.15)'); g2.addColorStop(1,'rgba(91,141,239,0)');

  new Chart(ctx, {
    type:'line',
    data:{
      labels: data.labels,
      datasets:[
        { label:'Barang Masuk', data:data.masuk,  borderColor:'#e02020', backgroundColor:g1, borderWidth:2.5, pointBackgroundColor:'#e02020', pointBorderColor:'#fff', pointBorderWidth:1.5, pointRadius:4, pointHoverRadius:6, fill:true, tension:0.35 },
        { label:'Barang Keluar',data:data.keluar, borderColor:'#5b8def', backgroundColor:g2, borderWidth:2.5, pointBackgroundColor:'#5b8def', pointBorderColor:'#fff', pointBorderWidth:1.5, pointRadius:4, pointHoverRadius:6, fill:true, tension:0.35 },
      ]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      interaction:{ mode:'index', intersect:false },
      plugins:{
        legend:{ display:false },
        tooltip:{ backgroundColor:'#fff', titleColor:'#1a2540', bodyColor:'#5a6787', padding:12, cornerRadius:8, borderWidth:1, borderColor:'#e2e8f4', callbacks:{ label: c => ` ${c.dataset.label}: ${formatNum(c.raw)} Kg` }}
      },
      scales:{
        x:{ grid:{display:false}, ticks:{font:{size:11},color:'rgba(255,255,255,0.55)'}, border:{display:false} },
        y:{ grid:{color:'rgba(255,255,255,0.06)'}, ticks:{font:{size:11},color:'rgba(255,255,255,0.55)',callback:v=>formatNum(v),stepSize:400}, border:{display:false}, beginAtZero:true, max:2000 }
      }
    }
  });
}

/* =============================================
   PIE CHART
   ============================================= */
function initPieChart() {
  const ctx = document.getElementById('pieChart');
  if (!ctx || typeof Chart === 'undefined') return;

  // Plugin: tampilkan persentase besar di dalam tiap slice
  const pieLabelPlugin = {
    id: 'pieLabel',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      const meta = chart.getDatasetMeta(0);
      const data = chart.data.datasets[0].data;
      meta.data.forEach((arc, i) => {
        const { x, y, startAngle, endAngle, outerRadius, innerRadius } = arc.getProps(
          ['x','y','startAngle','endAngle','outerRadius','innerRadius'], true
        );
        const mid = (startAngle + endAngle) / 2;
        const r = (outerRadius + innerRadius) / 2;
        const tx = x + Math.cos(mid) * r;
        const ty = y + Math.sin(mid) * r;
        ctx.save();
        ctx.fillStyle = '#fff';
        ctx.font = '700 22px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${data[i]}%`, tx, ty);
        ctx.restore();
      });
    }
  };

  new Chart(ctx, {
    type:'pie',
    data:{
      labels:['Bahan Baku','Produk Jadi','Bahan Tambahan'],
      datasets:[{ data:[45,35,20], backgroundColor:['#e02020','#1a3460','#2563eb'], borderWidth:0, hoverOffset:6 }]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{
        legend:{ display:false },
        tooltip:{ callbacks:{ label: c => ` ${c.label}: ${c.raw}%` }}
      }
    },
    plugins:[pieLabelPlugin]
  });
}

/* =============================================
   RENDER TABEL STOK
   ============================================= */
function renderStokTable(items, filter='semua', query='') {
  const tbody = document.getElementById('stok-tbody');
  if (!tbody) return;
  let list = items;
  if (filter !== 'semua') list = list.filter(b => b.kategori === filter);
  if (query) list = list.filter(b => b.kode.toLowerCase().includes(query) || b.nama.toLowerCase().includes(query));

  tbody.innerHTML = list.map(b => {
    const st = getStatus(b.stok, b.minStok);
    return `<tr>
      <td class="td-code">${b.kode}</td>
      <td class="td-name">${b.nama}</td>
      <td class="td-stock">${formatNum(b.stok)}</td>
      <td><span class="td-loc">${b.user || '-'}</span></td>
      <td><span class="badge ${st.cls}">${st.label}</span></td>
    </tr>`;
  }).join('') || `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:28px">Tidak ada data</td></tr>`;
}

/* =============================================
   DASHBOARD
   ============================================= */
function renderDashboard() {
  const { barang, chartWeekly } = dummyData;

  // Alert stok rendah - tampilkan 2 item teratas (sesuai mockup)
  const lowItems = barang
    .filter(b => b.stok < b.minStok)
    .sort((a,b)=>(a.stok/a.minStok)-(b.stok/b.minStok))
    .slice(0, 2);
  const alertList = document.getElementById('alert-list');
  if (alertList) {
    alertList.innerHTML = lowItems.map(b => `
      <div class="alert-item">
        <span class="alert-code">${b.kode}</span>
        <span class="alert-name">${b.nama}</span>
        <span class="alert-stock">Sisa: ${b.stok}</span>
      </div>`).join('');
  }

  // Tabel stok
  renderStokTable(barang);

  // Search
  document.getElementById('search-input')?.addEventListener('input', function() {
    const tab = document.querySelector('.filter-tab.active');
    renderStokTable(barang, tab?.dataset.filter||'semua', this.value.toLowerCase());
  });

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.filter-tab').forEach(t=>t.classList.remove('active'));
      this.classList.add('active');
      const q = document.getElementById('search-input')?.value.toLowerCase()||'';
      renderStokTable(barang, this.dataset.filter, q);
    });
  });

  // Chart filter toggle
  document.querySelectorAll('.chart-filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.chart-filter-btn').forEach(b=>b.classList.remove('active'));
      this.classList.add('active');
    });
  });

  initLineChart(chartWeekly);
  initPieChart();
}

/* =============================================
   DATA BARANG
   ============================================= */
function renderDataBarang() {
  const { barang } = dummyData;
  renderStokTable(barang);
  document.getElementById('search-input')?.addEventListener('input', function() {
    const tab = document.querySelector('.filter-tab.active');
    renderStokTable(barang, tab?.dataset.filter||'semua', this.value.toLowerCase());
  });
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.filter-tab').forEach(t=>t.classList.remove('active'));
      this.classList.add('active');
      const q = document.getElementById('search-input')?.value.toLowerCase()||'';
      renderStokTable(barang, this.dataset.filter, q);
    });
  });
}

/* =============================================
   STOK MASUK
   ============================================= */
function renderStokMasuk() {
  const { stokMasuk } = dummyData;
  const tbody = document.getElementById('masuk-tbody');
  if (tbody) {
    tbody.innerHTML = stokMasuk.map(s=>`<tr>
      <td class="td-code">${s.id}</td>
      <td>${formatDate(s.tanggal)}</td>
      <td class="td-code">${s.kodeBarang}</td>
      <td class="td-name">${s.namaBarang}</td>
      <td class="td-stock" style="color:var(--green)">${formatNum(s.jumlah)} ${s.satuan}</td>
      <td>${s.supplier}</td>
      <td>${s.keterangan}</td>
    </tr>`).join('');
  }
  setEl('total-masuk-hari',  stokMasuk.filter(s=>s.tanggal==='2024-05-23').length);
  setEl('total-masuk-semua', stokMasuk.length);
  setEl('total-masuk-qty',   formatNum(stokMasuk.reduce((s,x)=>s+x.jumlah,0)) + ' Kg');
}

/* =============================================
   STOK KELUAR
   ============================================= */
function renderStokKeluar() {
  const { stokKeluar } = dummyData;
  const tbody = document.getElementById('keluar-tbody');
  if (tbody) {
    tbody.innerHTML = stokKeluar.map(s=>`<tr>
      <td class="td-code">${s.id}</td>
      <td>${formatDate(s.tanggal)}</td>
      <td class="td-code">${s.kodeBarang}</td>
      <td class="td-name">${s.namaBarang}</td>
      <td class="td-stock" style="color:var(--red)">${formatNum(s.jumlah)} ${s.satuan}</td>
      <td>${s.tujuan}</td>
      <td>${s.keterangan}</td>
    </tr>`).join('');
  }
  setEl('total-keluar-hari',  stokKeluar.filter(s=>s.tanggal==='2024-05-23').length);
  setEl('total-keluar-semua', stokKeluar.length);
  setEl('total-keluar-qty',   formatNum(stokKeluar.reduce((s,x)=>s+x.jumlah,0)) + ' Kg');
}

/* =============================================
   INIT
   ============================================= */
document.addEventListener('DOMContentLoaded', async function() {
  await Promise.all([
    loadComponent('sidebar-container', 'sidebar.html', setActiveNav),
    loadComponent('header-container',  'header.html'),
  ]);
  startClock();
  initHeaderDropdown();

  const page = document.body.dataset.page;
  if (page === 'dashboard')   renderDashboard();
  if (page === 'barang')      renderDataBarang();
  if (page === 'stok-masuk')  renderStokMasuk();
  if (page === 'stok-keluar') renderStokKeluar();
});
