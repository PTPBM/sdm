// SDM Hi.PRIMA - web app (GitHub Pages + Supabase)
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const rp=n=>'Rp'+Math.round(n||0).toLocaleString('id-ID');
const jt=n=>{const v=(n||0)/1e6;return 'Rp'+v.toLocaleString('id-ID',{maximumFractionDigits:1})+' jt'};
const pct=n=>(n==null||isNaN(n))?'-':Math.round(n*100)+'%';
const num=v=>{if(v===''||v==null)return null;const x=Number(String(v).replace(',','.'));return isNaN(x)?null:x};
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const ymName=ym=>{const[y,m]=ym.split('-');return BLN[+m-1]+' '+y};
const parseD=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const fmtD=s=>{if(!s)return'-';const d=parseD(s);return d.getDate()+' '+BLN[d.getMonth()].slice(0,3)+' '+d.getFullYear()};
const mins=t=>{if(!t)return null;const[h,m]=t.split(':').map(Number);return h*60+m};
// TER PP 58/2023: [batas bawah (lebih dari), tarif]
const TER={
A:[[0,0],[5400000,.0025],[5650000,.005],[5950000,.0075],[6300000,.01],[6750000,.0125],[7500000,.015],[8550000,.0175],[9650000,.02],[10050000,.0225],[10350000,.025],[10700000,.03],[11050000,.035],[11600000,.04],[12500000,.05],[13750000,.06],[15100000,.07],[16950000,.08],[19750000,.09],[24150000,.10],[26450000,.11],[28000000,.12],[30050000,.13],[32400000,.14],[35400000,.15],[39100000,.16],[43850000,.17],[47800000,.18],[51400000,.19],[56300000,.20],[62200000,.21],[68600000,.22],[77500000,.23],[89000000,.24],[103000000,.25],[125000000,.26],[157000000,.27],[206000000,.28],[337000000,.29],[454000000,.30],[550000000,.31],[695000000,.32],[910000000,.33],[1400000000,.34]],
B:[[0,0],[6200000,.0025],[6500000,.005],[6850000,.0075],[7300000,.01],[9200000,.015],[10750000,.02],[11250000,.025],[11600000,.03],[12600000,.04],[13600000,.05],[14950000,.06],[16400000,.07],[18450000,.08],[21850000,.09],[26000000,.10],[27700000,.11],[29350000,.12],[31450000,.13],[33950000,.14],[37100000,.15],[41100000,.16],[45800000,.17],[49500000,.18],[53800000,.19],[58500000,.20],[64000000,.21],[71000000,.22],[80000000,.23],[93000000,.24],[109000000,.25],[129000000,.26],[163000000,.27],[211000000,.28],[374000000,.29],[459000000,.30],[555000000,.31],[704000000,.32],[957000000,.33],[1405000000,.34]],
C:[[0,0],[6600000,.0025],[6950000,.005],[7350000,.0075],[7800000,.01],[8850000,.0125],[9800000,.015],[10950000,.0175],[11200000,.02],[12050000,.03],[12950000,.04],[14150000,.05],[15550000,.06],[17050000,.07],[19500000,.08],[22700000,.09],[26600000,.10],[28100000,.11],[30100000,.12],[32600000,.13],[35400000,.14],[38900000,.15],[43000000,.16],[47400000,.17],[51200000,.18],[55800000,.19],[60400000,.20],[66700000,.21],[74500000,.22],[83200000,.23],[95600000,.24],[110000000,.25],[134000000,.26],[169000000,.27],[221000000,.28],[390000000,.29],[463000000,.30],[561000000,.31],[709000000,.32],[965000000,.33],[1419000000,.34]]};
const terCat=p=>['TK/0','TK/1','K/0'].includes(p)?'A':p==='K/3'?'C':'B';
const terRate=(cat,b)=>{let r=0;for(const[lo,t]of TER[cat])if(b>lo)r=t;return r};

const DEF={umk:5659011.72,mulai:26,norm:8,hb:26,jam:'08:00',dtier:5000,dmax:6,bazar:15000,groom:100000,uu:false,appr:true,dasarPB:true,fl:.025,jhtp:.037,jhtk:.02,jkk:.0024,jkm:.003,jpp:.02,jpk:.01,jpcap:10547000,kesp:.04,kesk:.01,kescap:12000000,dtp:false,dtpcap:10000000,amb:.75,cap:1.2,ied:'2027-03-10'};
const S={set:{...DEF},emp:{},div:{},absen:{},kpi:{},bulan:{},kom:{},lem:{},user:{},got:{}};
let db=null,live=false,ro=false,setExists=false;
const ymOf=d=>{const st=Math.min(28,Math.max(1,num(S.set.mulai)||1));if(st===1)return d.slice(0,7);const x=parseD(d);if(x.getDate()>=st)x.setDate(1),x.setMonth(x.getMonth()+1);return x.getFullYear()+'-'+pad(x.getMonth()+1)};
let ui={view:'ringkasan',date:today(),ym:'',edit:null,slip:null,newDiv:false,fdiv:'',open:''};ui.ym=ymOf(ui.date);
const SKEMA={jam:'Per jam',host:'Host live',tetap:'Tetap bulanan',fee:'Fee'};
const STAT=['Aktif','Freelance','Perbantuan','Non Aktif'];
const emps=()=>Object.values(S.emp).sort((a,b)=>(divOrder(a.div)-divOrder(b.div))||String(a.nama).localeCompare(b.nama));
const divs=()=>Object.values(S.div).sort((a,b)=>(a.urut??99)-(b.urut??99));
const divOrder=k=>S.div[k]?.urut??99;
const divName=k=>S.div[k]?.nama||'Tanpa divisi';
const daysIn=ym=>{const[y,m]=ym.split('-').map(Number);return new Date(y,m,0).getDate()};
const iso=x=>x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate());
// periode gaji: tanggal "mulai" bulan sebelumnya sampai sehari sebelum tanggal "mulai" bulan ini (file lama: 26 sampai 25)
function perStart(ym){const st=Math.min(28,Math.max(1,num(S.set.mulai)||1));const[y,m]=ym.split('-').map(Number);return st===1?ym+'-01':iso(new Date(y,m-2,st))}
function perEnd(ym){const st=Math.min(28,Math.max(1,num(S.set.mulai)||1));const[y,m]=ym.split('-').map(Number);return st===1?ym+'-'+pad(daysIn(ym)):iso(new Date(y,m-1,st-1))}
function perDays(ym){const o=[];const a=parseD(perStart(ym)),b=parseD(perEnd(ym));for(const x=new Date(a);x<=b;x.setDate(x.getDate()+1))o.push(iso(x));return o}
const inPer=(d,ym)=>d>=perStart(ym)&&d<=perEnd(ym);
const hkDefault=ym=>perDays(ym).filter(d=>parseD(d).getDay()!==0).length;
const hk=ym=>num(S.bulan[ym]?.hk)??hkDefault(ym);
const perLabel=ym=>fmtD(perStart(ym))+' sampai '+fmtD(perEnd(ym));
const isHourly=e=>(e.skema||'jam')==='jam';
// denda telat per hari: tiap 10 menit (dibulatkan ke atas) = dtier, maksimal dmax tingkat
const dendaHari=m=>m>0?Math.min(Math.ceil(m/10),num(S.set.dmax)||6)*(num(S.set.dtier)||0):0;
const telatMenit=v=>{const std=mins(S.set.jam),m=mins(v?.m);return v?.s==='H'&&m!=null&&std!=null&&m>std?m-std:0};
const jamHari=v=>v?.s!=='H'?0:(num(v.j)??(num(S.set.norm)||8));
// lembur: hanya jam yang disetujui line manager yang dibayar (bila saklar appr nyala)
const lemList=(id,d)=>Object.values(S.lem).filter(x=>x.emp_id===id&&x.tgl===d);
const lemOk=(id,d)=>lemList(id,d).filter(x=>x.status==='disetujui').reduce((a,x)=>a+(num(x.jam)||0),0);
const jamBayarHari=(id,d,v)=>{const j=jamHari(v),N=num(S.set.norm)||8;return S.set.appr?Math.min(j,N+lemOk(id,d)):j};

function rekap(id,ym){
  const r={H:0,S:0,I:0,C:0,A:0,telatX:0,telatM:0,denda:0,jam:0,jamAkt:0,jamN:0,setara:0,over4:0,tanpa:0};const N=num(S.set.norm)||8;
  for(const d of perDays(ym)){const v=S.absen[d]?.v?.[id];if(!v||!v.s)continue;r[v.s]=(r[v.s]||0)+1;
    if(v.s==='H'){const t=telatMenit(v);if(t){r.telatX++;r.telatM+=t;r.denda+=dendaHari(t)}
      const ja=jamHari(v),j=jamBayarHari(id,d,v);r.jamAkt+=ja;if(ja-N>4)r.over4++;r.tanpa+=ja-j;
      r.jam+=j;r.jamN+=Math.min(j,N);const x=Math.max(0,j-N);if(x>0)r.setara+=Math.min(x,1)*1.5+Math.max(x-1,0)*2}}
  r.hk=hk(ym);const el=elapsed(ym);r.el=el;r.belum=Math.max(0,el-r.H-r.S-r.I-r.C-r.A);r.hadir=el?Math.min(1,r.H/el):0;r.tepat=el?(r.H-r.telatX)/el:0;return r}
function elapsed(ym){const t=today();if(perStart(ym)>t)return 0;if(perEnd(ym)<t)return hk(ym);return Math.min(perDays(ym).filter(d=>d<=t&&parseD(d).getDay()!==0).length,hk(ym))}

function skor(e,ym){
  const ks=S.div[e.div]?.kpis||[];const act=S.kpi[ym]?.v?.[e.id]||{};const cap=num(S.set.cap)||1.2;
  let sb=0,ss=0;const rows=ks.map((k,i)=>{const t=num(k.t),a=num(act[i]);let s=null;
    if(t&&a!=null){s=k.a==='Turun'?(a<=0?cap:Math.min(cap,t/a)):Math.min(cap,Math.max(0,a/t))}
    if(s!=null){sb+=num(k.b)||0;ss+=(num(k.b)||0)*s}return{...k,a2:a,s}});
  const tot=sb?ss/sb:null;const g=tot==null?'':tot>=1?'A':tot>=.9?'B':tot>=.75?'C':'D';
  const ins=tot==null||tot<(num(S.set.amb)??.75)?0:Math.round((num(e.ins)||0)*Math.min(tot,cap)/1000)*1000;
  return{rows,tot,g,ins}}

// komponen bulanan yang diisi admin (sama dengan kolom kuning di Rincian Gaji)
const KOMF=[['ls','Jam live siang','j'],['lm','Jam live malam & pagi','j'],['lk','Jumlah konten','j'],['bz','Jam bazar','j'],['gr','Grooming (Rp)','n'],['ach','Achieve target / GMV (Rp)','n'],['tbh','Tambahan jobdesc (Rp)','n'],['rew','Reward bulanan (Rp)','n'],['sos','Tunjangan sosmed (Rp)','n'],['kur','Kekurangan bulan lalu (Rp)','n'],['kas','Kasbon / potongan lain (Rp)','n']];
const kom=(id,ym)=>S.kom[ym]?.[id]||{};
function gaji(e,ym){
  const st=S.set,r=rekap(e.id,ym),k=skor(e,ym),c=kom(e.id,ym),K=f=>num(c[f])||0;const N=num(st.norm)||8,HB=num(st.hb)||26;
  const sk=e.skema||'jam',pokokH=num(e.pokok)||0,bonusH=num(e.tetap)||0;
  const jamBayar=sk==='jam'?(st.uu?r.jamN:r.jam):0;
  const pokok=Math.round(pokokH/N*jamBayar),bonus=Math.round(bonusH/N*jamBayar);
  const dasarL=(pokokH+(st.dasarPB?bonusH:0))*HB/173;
  const lembur=sk==='jam'&&st.uu?Math.round(r.setara*dasarL):0;
  const fee=Math.round(K('ls')*(num(e.fs)||0)+K('lm')*(num(e.fm)||0)+K('lk')*(num(e.fk)||0));
  const bazar=Math.round(K('bz')*(num(st.bazar)||0));
  const lain=K('gr')+K('ach')+K('tbh')+K('rew')+K('sos');
  const kur=K('kur');const tetapB=(sk==='tetap'||sk==='fee')?(num(e.bulanan)||0):0;
  const bruto=pokok+bonus+lembur+fee+bazar+lain+kur+tetapB+k.ins;
  const upahB=sk==='jam'?(pokokH+bonusH)*HB:sk==='host'?bruto:tetapB;
  const base=e.bpjs?Math.max(upahB,num(st.umk)||0):0;
  const jkkjkm=Math.round(base*(st.jkk+st.jkm)),kesP=Math.round(Math.min(base,st.kescap)*st.kesp);
  const jht=Math.round(base*st.jhtk),jp=Math.round(Math.min(base,st.jpcap)*st.jpk),kes=Math.round(Math.min(base,st.kescap)*st.kesk);
  const bpjsP=Math.round(base*st.jhtp)+Math.round(Math.min(base,st.jpcap)*st.jpp)+jkkjkm+kesP;
  const free=e.status==='Freelance'||sk==='fee';
  const brutoPph=bruto+jkkjkm+kesP;const cat=terCat(e.ptkp);const rate=free?(num(st.fl)||0):brutoPph>0?terRate(cat,brutoPph):0;
  const pph=bruto<=0?0:free?Math.round(bruto*rate):st.dtp&&brutoPph<=st.dtpcap?0:Math.round(brutoPph*rate);
  const denda=r.denda,kas=K('kas');
  const thp=bruto-denda-jht-jp-kes-pph-kas;
  const flags=[];if(e.status==='Aktif'&&sk!=='host'&&upahB>0&&upahB<st.umk)flags.push('Info: di bawah UMK');if(r.over4)flags.push(`Lembur >4 jam ${r.over4} hari`);if(r.tanpa>0)flags.push(`${r.tanpa} jam lebih belum disetujui`);
  const b2=Math.max(upahB,num(st.umk)||0);const bpjsIf=!e.bpjs&&e.status==='Aktif'&&upahB>0?Math.round(b2*(st.jhtp+st.jkk+st.jkm))+Math.round(Math.min(b2,st.jpcap)*st.jpp)+Math.round(Math.min(b2,st.kescap)*st.kesp):0;
  // perkiraan bila lembur dihitung sesuai UU (hanya saat saklar UU mati)
  const selisihUU=sk==='jam'&&!st.uu?Math.round((pokokH+bonusH)/N*r.jamN)+Math.round(r.setara*dasarL)-(pokok+bonus):0;
  return{r,k,c,sk,pokok,bonus,lembur,fee,bazar,lain,kur,tetapB,upah:pokok+bonus+tetapB,tambah:lembur+fee+bazar+lain+kur+k.ins,bruto,upahB,base,jkkjkm,kesP,brutoPph,cat,rate,free,pph,jht,jp,kes,denda,kas,pot:denda+jht+jp+kes+pph+kas,thp,bpjsP,biaya:bruto+bpjsP,umk:flags.join(', '),selisihUU,bpjsIf}}

function thr(e){
  if(e.status==='Non Aktif')return{m:null,v:0,ket:'Non aktif'};
  if(!e.masuk)return{m:null,v:0,ket:'Tanggal masuk kosong'};const a=parseD(e.masuk),b=parseD(S.set.ied);if(a>b)return{m:0,v:0};
  let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;
  const sk=e.skema||'jam',HB=num(S.set.hb)||26;
  const up=num(e.rata)||(sk==='jam'?((num(e.pokok)||0)+(S.set.dasarPB?(num(e.tetap)||0):0))*HB:sk==='tetap'?(num(e.bulanan)||0):0);
  return{m,v:m>=12?up:m>=1?Math.round(up*m/12):0,ket:up?'':'Isi rata-rata upah 12 bulan'}}
// ---------- look ----------
const IC={
home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
wal:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
team:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.8 6 5.5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
gift:'<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const ic=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const NAV=[['ringkasan','Ringkasan','home'],['absensi','Absensi','cal'],['kinerja','Kinerja','star'],['gaji','Gaji','wal'],['tim','Tim','team'],['atur','Atur','gear']];
function drawNav(){const ok=NAV.filter(([k])=>allowed(k));const html=ok.map(([k,l,i])=>`<a href="#${k}" data-v="${k}">${ic(i)}<span>${l}</span></a>`).join('');$('#navT').innerHTML=html;$('#navB').innerHTML=html;$('#navB').style.gridTemplateColumns=`repeat(${Math.max(1,ok.length)},minmax(0,1fr))`;$('#navB').hidden=!ok.length}
const PAL=['#008080','#045D5D','#009193','#00A693','#20B2AA','#00637C','#007474','#01796F','#0A7E8C'];
const divColor=k=>PAL[(divOrder(k)-1+PAL.length*9)%PAL.length]||PAL[0];
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const av=e=>`<span class="av" style="background:${divColor(e.div)}">${esc(initials(e.nama))}</span>`;
const SC={H:['Hadir','var(--sage)'],S:['Sakit','var(--gold)'],I:['Izin','var(--sky)'],C:['Cuti','var(--plum2)'],A:['Alpa','var(--rose)']};
const gcls=g=>g?'g'+g:'g';
function ring(v,col,label){const r=26,c=2*Math.PI*r,f=v==null?0:Math.min(1,v/1.2);
  return `<svg class="ring" viewBox="0 0 64 64" role="img" aria-label="${esc(label)}"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--blush)" stroke-width="7"/><circle class="arc" style="--c:${c}" cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c*f} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${v==null?'-':Math.round(v*100)}</text></svg>`}
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1600)};
const monthCtl=()=>`<label for="ym" style="color:inherit;opacity:.85">Bulan gaji</label><input id="ym" type="month" value="${esc(ui.ym)}">`;
const workDays=ym=>perDays(ym);

// ---------- views ----------
const V={};
const sapa=()=>{const h=new Date().getHours();return h<11?'Selamat pagi':h<15?'Selamat siang':h<18?'Selamat sore':'Selamat malam'};
function sorotan(G,byDiv,hadir){
  const sk=G.filter(x=>x.g.k.tot!=null).sort((a,b)=>b.g.k.tot-a.g.k.tot);
  const tp=G.filter(x=>x.g.r.H>=3).sort((a,b)=>(b.g.r.H-b.g.r.telatX)/b.g.r.H-(a.g.r.H-a.g.r.telatX)/a.g.r.H||b.g.r.H-a.g.r.H);
  const dv=byDiv.filter(x=>x.v!=null).sort((a,b)=>b.v-a.v);
  const items=[];
  if(sk[0])items.push(['star','Bintang KPI',sk[0].e.nama,'Skor '+pct(sk[0].g.k.tot)+' dari target']);
  if(tp[0])items.push(['clock','Paling tepat waktu',tp[0].e.nama,(tp[0].g.r.H-tp[0].g.r.telatX)+' dari '+tp[0].g.r.H+' hari datang tepat waktu']);
  if(dv[0])items.push(['team','Divisi terkuat',dv[0].d.nama,'Rata-rata KPI '+pct(dv[0].v)]);
  if(!items.length)return '';
  const msg=hadir>=.95?'Kehadiran tim luar biasa bulan ini. Pertahankan!':hadir>=.85?'Tim sudah di jalur yang baik. Sedikit lagi menuju sempurna.':'Setiap hari adalah kesempatan baru. Yuk dorong kehadiran tim.';
  return `<section class="box hl"><div class="sub"><h2>Sorotan bulan ini</h2><span class="note">${esc(msg)}</span></div><div class="hlg">${items.map(([i,t,n,d])=>`<div class="hli">${ic(i,'ic')}<div><span>${esc(t)}</span><b>${esc(n)}</b><small>${esc(d)}</small></div></div>`).join('')}</div></section>`}
let cheered={};
function cheer(){const d=ui.date,all=emps();if(!all.length||cheered[d])return;const v=S.absen[d]?.v||{};if(!all.every(e=>v[e.id]?.s))return;cheered[d]=1;
  setTimeout(()=>{toast('Absensi hari ini lengkap. Terima kasih!');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const box=document.createElement('div');box.className='confetti';const C=['#008080','#20B2AA','#48D1CC','#7FFFD4','#01F9C6','#30BA8F'];
  box.innerHTML=Array.from({length:60},(_,i)=>`<i style="left:${Math.random()*100}%;background:${C[i%C.length]};animation-delay:${Math.random()*.4}s;--x:${(Math.random()*2-1)*120}px;--r:${Math.random()*720}deg"></i>`).join('');document.body.appendChild(box);setTimeout(()=>box.remove(),2600)},450)}
V.ringkasan=()=>{
  const ym=ui.ym,list=emps();$('#ctl').innerHTML=monthCtl();
  if(!list.length){$('#ttl').textContent='Dashboard SDM';return `<div class="box">Belum ada data karyawan. Mulai dari <a href="#tim">Tim &amp; divisi</a>.</div>`}
  const G=list.map(e=>({e,g:gaji(e,ym)}));
  const biaya=G.reduce((s,x)=>s+x.g.biaya,0),thpT=G.reduce((s,x)=>s+x.g.thp,0);
  const hadir=G.reduce((s,x)=>s+x.g.r.hadir,0)/G.length;
  const sk=G.filter(x=>x.g.k.tot!=null);const skAvg=sk.length?sk.reduce((s,x)=>s+x.g.k.tot,0)/sk.length:null;
  const thrT=list.reduce((s,e)=>s+thr(e).v,0);
  const dl=parseD(S.set.ied);dl.setDate(dl.getDate()-7);const dlS=dl.getFullYear()+'-'+pad(dl.getMonth()+1)+'-'+pad(dl.getDate());
  const sisa=Math.round((dl-parseD(today()))/864e5);
  const isCur=ym===ymOf(today());
  $('#ttl').textContent=`${ymName(ym)}: kehadiran ${pct(hadir)}, skor KPI ${skAvg==null?'-':pct(skAvg)}`;
  $('#sub').textContent=`${sapa()}, ${me?.nama||'tim'}! ${list.length} orang di ${new Set(list.map(e=>e.div)).size} divisi. Periode ${perLabel(ym)}. Biaya tim ${jt(biaya)}.`;
  // today donut
  const td=S.absen[today()]?.v||{};const tc={H:0,S:0,I:0,C:0,A:0};let belum=0;list.forEach(e=>{const s=td[e.id]?.s;s?tc[s]++:belum++});
  const segs=[...Object.entries(tc).map(([k,v])=>[v,SC[k][1],SC[k][0]]),[belum,'var(--ln)','Belum diisi']];
  const R=46,C=2*Math.PI*R;let off=0;
  const donut=`<svg viewBox="0 0 120 120" role="img" aria-label="Status absensi hari ini">${segs.filter(s=>s[0]).map(([v,c])=>{const l=C*v/list.length;const el=`<circle class="arc" style="--c:${C}" cx="60" cy="60" r="${R}" fill="none" stroke="${c}" stroke-width="16" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=l;return el}).join('')}<text x="60" y="58" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${tc.H}</text><text x="60" y="76" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">dari ${list.length} hadir</text></svg>`;
  // daily columns
  const wd=workDays(ym);const t=today();
  const cols=wd.map(d=>{const v=S.absen[d]?.v||{};const n=list.filter(e=>v[e.id]?.s).length,h=list.filter(e=>v[e.id]?.s==='H').length;const p=list.length?h/list.length:0;
    return {d,n,h,p,fut:d>t}});
  const colH=cols.map(c=>`<button class="col ${c.n?(c.p<.8?'low':''):'empty'} ${c.d===t?'td':''}" data-act="day1" data-d="${c.d}" aria-label="${fmtD(c.d)}: ${c.h} hadir"><i style="height:${c.n?Math.max(6,c.p*100):c.fut?0:4}%"></i></button>`).join('');
  const colX=cols.map((c,i)=>`<span>${(i%3===0)?+c.d.slice(8):''}</span>`).join('');
  // divisions
  const byDiv=divs().map(d=>{const mem=G.filter(x=>x.e.div===d.key);const xs=mem.filter(x=>x.g.k.tot!=null);return{d,mem,v:xs.length?xs.reduce((s,x)=>s+x.g.k.tot,0)/xs.length:null}}).filter(x=>x.mem.length);
  const grades={A:0,B:0,C:0,D:0};sk.forEach(x=>grades[x.g.k.g]++);
  // composition
  const sm=f=>G.reduce((s,x)=>s+f(x.g),0);
  const comp=[['Upah per jam',sm(g=>g.pokok+g.bonus),'#045D5D'],['Gaji / fee tetap',sm(g=>g.tetapB),'#007474'],['Fee live & konten',sm(g=>g.fee),'#008080'],['Lembur',sm(g=>g.lembur),'#00A693'],['Bazar, grooming, bonus lain',sm(g=>g.bazar+g.lain+g.kur),'#20B2AA'],['Insentif KPI',sm(g=>g.k.ins),'#48D1CC'],['BPJS perusahaan',sm(g=>g.bpjsP),'#82CBB2']];
  const ct=comp.reduce((s,c)=>s+c[1],0)||1;
  // alerts
  const al=[];
  const bu=G.filter(x=>x.g.umk.includes('UMK'));if(bu.length)al.push(`Info: <b>${bu.length} orang</b> upah setara sebulannya di bawah UMK ${rp(S.set.umk)}. Tarif belum disesuaikan.`);
  const lw=Object.values(S.lem).filter(x=>x.status==='diajukan'&&inPer(x.tgl,ym)).length;if(lw)al.push(`<b>${lw} pengajuan lembur</b> menunggu persetujuan line manager. <a href="#absensi">Lihat</a>`);
  const tz=sm(g=>g.r.tanpa);if(tz>0)al.push(`<b>${tz} jam</b> kerja lebih belum disetujui, jadi belum dibayar.`);
  const o4=G.filter(x=>x.g.r.over4);if(o4.length)al.push(`<b>${o4.length} orang</b> punya hari dengan lembur lebih dari 4 jam, batas UU 27/2026.`);
  const su=sm(g=>g.selisihUU);if(!S.set.uu&&su>0)al.push(`Bila lembur dihitung sesuai UU, biaya bulan ini naik sekitar <b>${jt(su)}</b>. Saklarnya di <a href="#atur">Atur</a>.`);
  const tb=G.filter(x=>x.g.bpjsIf).length;if(tb)al.push(`Info: ${tb} staf aktif belum terdaftar BPJS. Bila didaftarkan, iuran perusahaan sekitar ${jt(sm(g=>g.bpjsIf))} sebulan.`);
  G.forEach(({e,g})=>{if(g.k.g==='D')al.push(`<b>Skor KPI ${pct(g.k.tot)}</b>: ${esc(e.nama)}. Jadwalkan obrolan 15 menit.`)});
  const blm=G.reduce((s,x)=>s+x.g.r.belum,0);if(blm)al.push(`<b>${blm} hari-orang</b> absensi ${esc(ymName(ym))} belum diisi. <a href="#absensi">Isi absensi</a>`);
  const nokpi=G.filter(x=>x.g.k.tot==null).length;if(nokpi)al.push(`<b>${nokpi} orang</b> belum diisi capaian KPI bulan ini. <a href="#kinerja">Isi KPI</a>`);
  if(!S.set.dtp)al.push(`PPh 21 masih dipotong penuh, karena aturan PPh 21 ditanggung pemerintah 2027 belum terbit.`);
  return `<div class="view">
  <div class="cards">
   <div class="kc k1"><div class="top"><span>Biaya tim</span>${ic('wal','ic')}</div><b>${jt(biaya)}</b><span>Gaji + BPJS perusahaan</span></div>
   <div class="kc k2"><div class="top"><span>Gaji diterima</span>${ic('gift','ic')}</div><b>${jt(thpT)}</b><span>Total ke ${list.length} orang</span></div>
   <div class="kc k3"><div class="top"><span>Kehadiran</span>${ic('cal','ic')}</div><b>${pct(hadir)}</b><span>${isCur?'Sampai hari ini':'Sebulan penuh'}</span></div>
   <div class="kc k4"><div class="top"><span>Skor KPI</span>${ic('star','ic')}</div><b>${skAvg==null?'-':pct(skAvg)}</b><span>${sk.length} dari ${list.length} dinilai</span></div>
  </div>
  ${sorotan(G,byDiv,hadir)}
  <div class="thrbar"><div class="big">${sisa>=0?sisa:0}<small>hari lagi</small></div><div><b>THR Lebaran ${jt(thrT)}</b><div class="note">Wajib dibayar penuh paling lambat ${fmtD(dlS)}, 7 hari sebelum Idul Fitri ${fmtD(S.set.ied)}. <a href="#gaji">Lihat rincian</a></div></div></div>
  <div class="g2">
   <section class="box"><div class="sub"><h2>Absensi hari ini</h2><a href="#absensi" class="note">Isi sekarang</a></div>
    <div class="donut">${donut}<div class="leg">${segs.map(([v,c,l])=>`<span style="--c:${c}">${esc(l)} <b>${v}</b></span>`).join('')}</div></div></section>
   <section class="box"><div class="sub"><h2>Kehadiran harian</h2><span class="note">${esc(ymName(ym))}</span></div>
    <div class="cols">${colH}</div><div class="colx">${colX}</div>
    <div class="tip note" id="tip">Ketuk batang untuk melihat harinya. Merah = hadir di bawah 80%.</div></section>
  </div>
  <section class="box"><div class="sub"><h2>Skor KPI per divisi</h2><span class="note">Garis = 100% target · ketuk untuk lihat orangnya</span></div>
   ${byDiv.map(x=>`<button class="bar" data-act="open" data-k="${esc(x.d.key)}" aria-expanded="${ui.open===x.d.key}"><span>${esc(x.d.nama)}</span><span class="track"><span class="fill ${x.v==null?'':x.v<.75?'low':x.v<1?'mid':''}" style="display:block;width:${x.v==null?0:Math.min(100,x.v/1.2*100)}%"></span><i></i></span><span style="text-align:right;font-weight:700">${pct(x.v)}</span></button>
   ${ui.open===x.d.key?`<div class="members">${x.mem.map(m=>`<span class="chip"><span class="gr ${gcls(m.g.k.g)}">${m.g.k.g||'-'}</span>${esc(m.e.nama)} ${pct(m.g.k.tot)}</span>`).join('')}</div>`:''}`).join('')}
   <div class="row" style="margin-top:10px">${['A','B','C','D'].map(g=>`<span class="chip"><span class="gr g${g}">${g}</span>${grades[g]} orang</span>`).join('')}</div></section>
  <div class="g2">
   <section class="box"><h2>Komposisi biaya</h2><div class="stack3">${comp.map(([l,v,c])=>`<i class="fill" style="width:${v/ct*100}%;background:${c}" title="${esc(l)}"></i>`).join('')}</div>
    <div class="leg">${comp.map(([l,v,c])=>`<span style="--c:${c}">${esc(l)} <b>${jt(v)}</b></span>`).join('')}</div></section>
   <section class="box"><h2>Perlu perhatian</h2><ul class="al">${al.map(a=>`<li>${ic('alert')}<span>${a}</span></li>`).join('')||`<li>${ic('star')}<span>Semua aman bulan ini.</span></li>`}</ul></section>
  </div></div>`};

V.absensi=()=>{
  $('#ttl').textContent='Absensi '+fmtD(ui.date);
  const d=ui.date,doc=S.absen[d]?.v||{},all=emps(),list=ui.fdiv?all.filter(e=>e.div===ui.fdiv):all;
  const filled=all.filter(e=>doc[e.id]?.s).length;
  $('#sub').textContent=`${filled} dari ${all.length} orang sudah diisi. Jam masuk ${S.set.jam}, jam normal ${S.set.norm} jam per hari.`;
  $('#ctl').innerHTML=`<button data-act="day" data-n="-1" aria-label="Hari sebelumnya">‹</button><input id="date" type="date" value="${esc(d)}"><button data-act="day" data-n="1" aria-label="Hari berikutnya">›</button>`;
  return `<div class="view"><div class="box" style="margin-top:0"><div class="sub"><b>${filled}/${all.length} terisi</b><span class="note">${!all.length?'':filled>=all.length?'Lengkap, terima kasih!':filled===0?'Yuk mulai isi absensi hari ini.':'Tinggal '+(all.length-filled)+' orang lagi.'}</span><button data-act="allH" class="pri">Tandai sisanya hadir</button></div><div class="prog"><i style="width:${all.length?filled/all.length*100:0}%"></i></div>
   <div class="row" style="margin-top:10px"><input id="q" type="search" placeholder="Cari nama" aria-label="Cari nama" style="flex:1 1 200px"></div>
   <div class="chips">${chipsDiv()}</div>
   ${lemBox(list)}
   <p class="note" style="margin:0">H hadir, S sakit, I izin, C cuti, A alpa. Isi jam masuk untuk hitung telat dan dendanya. Isi jam kerja bila tidak sama dengan ${esc(S.set.norm)} jam. Lembur di atas 4 jam per hari melewati batas UU.</p></div>
  <div style="margin-top:12px">${list.length?'':'<p>Belum ada karyawan di sini.</p>'}
  ${list.map(e=>{const v=doc[e.id]||{};const tm=telatMenit(v),late=tm>0,jh=jamHari(v),N=num(S.set.norm)||8;return `<div class="emp" data-name="${esc(String(e.nama).toLowerCase())}">${av(e)}<div class="who"><b>${esc(e.nama)}</b><span>${esc(divName(e.div))}${late?` · <span style="color:var(--rose)">telat ${tm} menit${isAdmin()?', denda '+rp(dendaHari(tm)):''}</span>`:''}${v.s==='H'&&jh>N?lemTag(e,d,jh-N):''}</span></div>
   <div class="ctrls"><div class="seg" role="group" aria-label="Status ${esc(e.nama)}">${['H','S','I','C','A'].map(s=>`<button data-act="st" data-id="${esc(e.id)}" data-s="${s}" class="s-${s} ${v.s===s?'on':''}" aria-pressed="${v.s===s}" title="${SC[s][0]}">${s}</button>`).join('')}</div>
   <div class="mini"><label>Jam masuk<input type="time" data-f="m" data-id="${esc(e.id)}" value="${esc(v.m||'')}"></label><label>Jam kerja<input type="number" min="0" max="24" step="0.5" inputmode="decimal" data-f="j" data-id="${esc(e.id)}" value="${esc(v.j??'')}" placeholder="${esc(S.set.norm)}"></label></div></div></div>`}).join('')}</div></div>`};

function lemTag(e,d,x){const ok=lemOk(e.id,d),L=lemList(e.id,d),wait=L.some(y=>y.status==='diajukan');
  const col=x>4?'var(--rose)':'var(--gold)';let st;
  if(!S.set.appr)st='';else if(ok>=x)st=', disetujui';else if(wait)st=', menunggu persetujuan';else st=ok?`, baru ${ok} jam disetujui`:', belum diajukan';
  const btn=S.set.appr&&ok<x&&!wait?` <button data-act="ajukan" data-id="${esc(e.id)}" data-j="${x-ok}" style="padding:2px 8px;font-size:12px">Ajukan lembur</button>`:'';
  return ` · <span style="color:${col}">lebih ${x} jam${st}</span>${btn}`}
function lemBox(list){if(!S.set.appr)return '';const ids=new Set(list.map(e=>e.id));const ym=ymOf(ui.date);
  const L=Object.values(S.lem).filter(x=>ids.has(x.emp_id)&&inPer(x.tgl,ym)).sort((a,b)=>(a.status==='diajukan'?0:1)-(b.status==='diajukan'?0:1)||b.tgl.localeCompare(a.tgl));
  const wait=L.filter(x=>x.status==='diajukan').length;const lab={diajukan:'Menunggu',disetujui:'Disetujui',ditolak:'Ditolak'};
  return `<details class="lem" ${wait||ui.lemOpen?'open':''} style="margin:10px 0"><summary><b>Pengajuan lembur</b> <span class="note">${wait} menunggu · ${esc(ymName(ym))}</span></summary>
  <p class="note">Lembur diajukan dulu, lalu disetujui kepala divisi (line manager) atau admin. Jam di atas ${esc(S.set.norm)} jam hanya dibayar sebatas yang disetujui.</p>
  ${L.map(x=>{const e=S.emp[x.emp_id]||{nama:x.emp_id};return `<div class="emp" style="grid-template-columns:minmax(0,1fr) auto"><div class="who"><b>${esc(e.nama)} · ${fmtD(x.tgl)} · ${esc(x.jam)} jam</b><span>${esc(x.alasan||'')}${x.alasan?' · ':''}<span class="pill ${x.status==='ditolak'?'bad':''}">${lab[x.status]||esc(x.status)}</span>${x.diputus_oleh?' oleh '+esc(x.diputus_oleh):''}</span></div>
   <div class="row">${x.status==='diajukan'?`<button class="pri" data-act="lemSet" data-lid="${esc(x.id)}" data-s="disetujui">Setujui</button><button data-act="lemSet" data-lid="${esc(x.id)}" data-s="ditolak">Tolak</button>`:''}</div></div>`}).join('')||'<p class="note">Belum ada pengajuan di periode ini.</p>'}
  <form id="lemF" class="form" style="align-items:end;margin-top:8px"><label>Karyawan<select name="emp">${list.map(e=>`<option value="${esc(e.id)}">${esc(e.nama)}</option>`).join('')}</select></label><label>Tanggal<input name="tgl" type="date" value="${esc(ui.date)}" required></label><label>Jam lembur<input name="jam" inputmode="decimal" required></label><label>Pekerjaan<input name="alasan"></label><button type="submit">Ajukan</button></form></details>`}

function chipsDiv(){const present=new Set(emps().map(e=>e.div));return `<button class="chip ${ui.fdiv?'':'on'}" data-act="fdiv" data-k="">Semua</button>`+divs().filter(d=>present.has(d.key)).map(d=>`<button class="chip ${ui.fdiv===d.key?'on':''}" data-act="fdiv" data-k="${esc(d.key)}">${esc(d.nama)}</button>`).join('')}

V.kinerja=()=>{
  const all=emps(),list=ui.fdiv?all.filter(e=>e.div===ui.fdiv):all;$('#ctl').innerHTML=monthCtl();
  const K=all.map(e=>skor(e,ui.ym)).filter(k=>k.tot!=null);
  $('#ttl').textContent='Kinerja '+ymName(ui.ym);
  $('#sub').textContent=`${K.length} dari ${all.length} orang sudah dinilai. Nilai A ≥ 100%, B ≥ 90%, C ≥ 75%, D di bawahnya.`;
  return `<div class="view"><div class="chips">${chipsDiv()}</div>
  <p class="note">Isi capaian tiap KPI di akhir bulan. Skor = aktual ÷ target (atau target ÷ aktual bila makin kecil makin baik), maksimal ${pct(S.set.cap)}. Insentif nol bila skor di bawah ${pct(S.set.amb)}. Target diubah di <a href="#tim">Tim</a>.</p>
  ${list.map(e=>{const k=skor(e,ui.ym);const col=k.g==='A'?'var(--sage)':k.g==='B'?'var(--sky)':k.g==='C'?'var(--gold)':'var(--rose)';
   return `<div class="pc"><div class="hd">${av(e)}<div class="who"><b>${esc(e.nama)}</b><span>${esc(divName(e.div))}${isAdmin()?' · insentif '+rp(k.ins):''}</span></div><div style="display:flex;align-items:center;gap:6px">${k.g==='A'?'<span class="pill">Target tercapai</span>':''}<span class="gr ${gcls(k.g)}">${k.g||'-'}</span>${ring(k.tot,col,'Skor '+pct(k.tot))}</div></div>
   ${k.rows.length?k.rows.map((r,i)=>{const w=r.s==null?0:Math.min(100,r.s/1.2*100);const c=r.s==null?'var(--ln)':r.s<.75?'var(--rose)':r.s<1?'var(--gold)':'var(--sage)';return `<div class="kp"><span>${esc(r.n)}<small>Target ${esc(r.t)} ${esc(r.u||'')} · ${r.a==='Turun'?'makin kecil makin baik':'makin besar makin baik'} · bobot ${pct(num(r.b))} · skor ${r.s==null?'-':pct(r.s)}</small></span><input inputmode="decimal" aria-label="Aktual ${esc(r.n)}" data-k="${i}" data-id="${esc(e.id)}" value="${esc(r.a2??'')}" placeholder="aktual"><span class="mb"><i style="width:${w}%;background:${c}"></i></span></div>`}).join(''):'<p class="note">Divisi ini belum punya KPI.</p>'}</div>`}).join('')}</div>`};

V.gaji=()=>{
  const ym=ui.ym,list=emps();$('#ctl').innerHTML=monthCtl();
  const G=list.map(e=>({e,g:gaji(e,ym)}));const sum=f=>G.reduce((s,x)=>s+x.g[f],0);
  $('#ttl').textContent='Gaji '+ymName(ym);$('#sub').textContent=`Periode ${perLabel(ym)}. Total diterima ${jt(sum('thp'))}, biaya perusahaan ${jt(sum('biaya'))}. Ketuk nama untuk slip dan isian bulan ini.`;
  const sl=ui.slip&&S.emp[ui.slip]?G.find(x=>x.e.id===ui.slip):null;
  const mx=Math.max(1,...G.map(x=>x.g.biaya));
  return `<div class="view"><div class="cards" style="margin-top:0">
   <div class="kc k2"><span>Gaji diterima</span><b>${jt(sum('thp'))}</b></div><div class="kc k1"><span>Biaya perusahaan</span><b>${jt(sum('biaya'))}</b></div>
   <div class="kc k4"><span>PPh 21 dipotong</span><b>${jt(sum('pph'))}</b></div><div class="kc k3"><span>BPJS perusahaan</span><b>${jt(sum('bpjsP'))}</b></div></div>
  <div class="box"><div class="row"><label for="hk" style="display:inline">Hari kerja (untuk % hadir)</label><input id="hk" type="number" min="1" max="31" style="width:6em" value="${hk(ym)}"><button data-act="copyTab">Salin tabel</button><span id="cpy" class="note"></span></div>
  ${ym.endsWith('-12')?'<p class="note">Desember: PPh 21 dihitung ulang setahun dengan tarif Pasal 17, jadi angka di sini masih perkiraan.</p>':''}
  <div class="scroll"><table class="stack"><thead><tr><th>Nama</th><th class="n">Upah</th><th class="n">Tambahan</th><th class="n">Potongan</th><th class="n">Diterima</th><th>Biaya</th><th>Cek</th></tr></thead><tbody>
  ${G.map(({e,g})=>`<tr class="click" data-act="slip" data-id="${esc(e.id)}" tabindex="0"><td><b>${esc(e.nama)}</b><br><span class="note">${esc(divName(e.div))}</span></td><td class="n">${rp(g.upah)}<br><span class="note">${esc(SKEMA[g.sk]||'')}${g.sk==='jam'?' · '+g.r.jam+' jam':''}</span></td><td class="n">${rp(g.tambah)}</td><td class="n">${rp(g.pot)}</td><td class="n"><b>${rp(g.thp)}</b></td><td><span class="track" style="display:block;min-width:60px"><span class="fill" style="display:block;width:${g.biaya/mx*100}%;background:var(--plum2)"></span></span><span class="note">${jt(g.biaya)}</span></td><td>${g.umk?`<span class="pill bad">${esc(g.umk)}</span>`:'<span class="pill">OK</span>'}</td></tr>`).join('')}
  </tbody><tfoot><tr><td>Total ${list.length} orang</td><td class="n">${rp(sum('upah'))}</td><td class="n">${rp(sum('tambah'))}</td><td class="n">${rp(sum('pot'))}</td><td class="n">${rp(sum('thp'))}</td><td>${rp(sum('biaya'))}</td><td></td></tr></tfoot></table></div></div>
  <section class="box"><h2>THR Lebaran 2027</h2><p class="note">Idul Fitri ${fmtD(S.set.ied)}. Bayar penuh, tidak dicicil, paling lambat 7 hari sebelumnya. Masa kerja 12 bulan ke atas dapat 1 bulan upah; 1 sampai 12 bulan proporsional.</p>
  ${list.map(e=>{const t=thr(e);const f=t.m==null?0:Math.min(1,t.m/12);return `<div class="bar" style="cursor:default"><span>${esc(e.nama)}<br><span class="note">${t.m==null?esc(t.ket||''):t.m+' bulan kerja'}${t.m!=null&&t.ket?' · '+esc(t.ket):''}</span></span><span class="track"><span class="fill ${f<1?'mid':''}" style="display:block;width:${f*100}%"></span></span><span style="text-align:right;font-weight:700;font-size:13px">${jt(t.v)}</span></div>`}).join('')}
  <p style="margin:10px 0 0"><b>Total THR ${rp(list.reduce((s,e)=>s+thr(e).v,0))}</b></p></section>
  ${sl?slip(sl.e,sl.g):''}</div>`};

function slip(e,g){
  const N=num(S.set.norm)||8,pctx=x=>(x*100).toFixed(2).replace('.',',')+'%';
  const L=[[`Gaji pokok (${g.sk==='jam'?(S.set.uu?g.r.jamN:g.r.jam)+' jam':'-'})`,g.pokok],['Bonus / tunjangan jabatan',g.bonus],[`Lembur sesuai UU (setara ${g.r.setara} jam)`,g.lembur],['Fee live & konten',g.fee],['Bazar',g.bazar],['Grooming, achieve, tambahan, reward, sosmed',g.lain],['Kekurangan bulan lalu',g.kur],['Gaji / fee tetap',g.tetapB],[`Insentif KPI (${pct(g.k.tot)})`,g.k.ins],
    [`Denda telat (${g.r.telatX} kali, ${g.r.telatM} menit)`,-g.denda],[`PPh 21 (${g.free?'non pegawai '+pctx(g.rate):'TER '+g.cat+' '+pctx(g.rate)})`,-g.pph],['BPJS JHT 2%',-g.jht],['BPJS JP 1%',-g.jp],['BPJS Kesehatan 1%',-g.kes],['Kasbon / potongan lain',-g.kas]].filter(([k,v],i)=>v||(i<2&&g.sk==='jam'));
  const c=g.c||{};
  return `<div class="sheet" data-act="closeBg"><div class="slip" role="dialog" aria-modal="true" aria-label="Slip gaji ${esc(e.nama)}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap">${av(e)}<div style="flex:1"><h3>${esc(e.nama)}</h3><span class="note">Slip gaji ${esc(ymName(ui.ym))} · ${esc(perLabel(ui.ym))}</span></div><button data-act="close" aria-label="Tutup">✕</button></div>
  <dl>${L.map(([k,v])=>`<dt>${esc(k)}</dt><dd class="${v<0?'m':''}">${v<0?'-'+rp(-v):rp(v)}</dd>`).join('')}<dt class="tot">Gaji diterima</dt><dd class="tot">${rp(g.thp)}</dd></dl>
  <p class="note">Hadir ${g.r.H} hari, ${g.r.jam} jam kerja (normal ${N} jam per hari) · sakit ${g.r.S} · izin ${g.r.I} · cuti ${g.r.C} · alpa ${g.r.A}. ${g.base?'BPJS dibayar perusahaan '+rp(g.bpjsP)+'.':'Belum terdaftar BPJS.'}${g.umk?' Cek: '+esc(g.umk)+'.':''}${g.selisihUU>0?' Bila lembur sesuai UU: +'+rp(g.selisihUU)+'.':''}</p>
  <h3 style="margin-top:12px">Isian bulan ini</h3><div class="form">${KOMF.map(([f,l])=>`<label>${esc(l)}<input data-kf="${f}" data-id="${esc(e.id)}" inputmode="decimal" value="${esc(c[f]??'')}"></label>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="pri" data-act="copySlip" data-id="${esc(e.id)}">Salin slip</button><span id="cps" class="note"></span></div></div></div>`}

V.tim=()=>{
  $('#ttl').textContent='Tim & divisi';$('#ctl').innerHTML='';const list=emps(),ed=ui.edit?(ui.edit==='new'?{}:S.emp[ui.edit]||{}):null;
  $('#sub').textContent=`${list.length} orang di ${divs().length} divisi. Tarif hanya diisi di sini, dan dipakai di semua hitungan.`;
  return `<div class="view"><div class="row"><button class="pri" data-act="newEmp">Tambah karyawan</button></div>
  ${ed?empForm(ed):''}
  <div style="margin-top:12px">${list.map(e=>`<div class="emp">${av(e)}<div class="who"><b>${esc(e.nama)}</b><span>${esc(divName(e.div))} · ${esc(e.jab||'')} · ${esc(e.status||'Aktif')} · ${esc(SKEMA[e.skema||'jam'])}${isHourly(e)?' '+rp((num(e.pokok)||0)+(num(e.tetap)||0))+'/hari':e.skema==='host'?'':' '+rp(e.bulanan)}</span></div><div class="ctrls" style="justify-items:end"><button data-act="editEmp" data-id="${esc(e.id)}">Ubah</button></div></div>`).join('')}</div>
  <h2 style="margin-top:26px">Divisi dan KPI</h2><p class="note">Ganti nama divisi, KPI, target dan bobot, lalu tekan Simpan. Bobot tiap divisi sebaiknya total 100%.</p>
  ${divs().map(divForm).join('')}
  ${ui.newDiv?divForm({key:'',nama:'',kpis:[{n:'',a:'Naik',t:'',b:1}]}):'<button data-act="newDiv">Tambah divisi</button>'}</div>`};

function empForm(e){
  const o=(v,l,cur)=>`<option value="${esc(v)}" ${cur===v?'selected':''}>${esc(l)}</option>`;
  return `<form id="empF" class="box"><h3>${e.id?'Ubah '+esc(e.nama):'Karyawan baru'}</h3><div class="form">
  <label>Nama<input name="nama" required value="${esc(e.nama||'')}"></label>
  <label>Divisi<select name="div">${divs().map(d=>o(d.key,d.nama,e.div)).join('')}</select></label>
  <label>Jabatan<input name="jab" value="${esc(e.jab||'')}"></label>
  <label>Status<select name="status">${STAT.map(v=>o(v,v,e.status||'Aktif')).join('')}</select></label>
  <label>Status kontrak<select name="kontrak">${['PKWTT','PKWT','Harian lepas','Magang','Freelance'].map(v=>o(v,v,e.kontrak)).join('')}</select></label>
  <label>Skema gaji<select name="skema">${Object.entries(SKEMA).map(([v,l])=>o(v,l,e.skema||'jam')).join('')}</select></label>
  <label>Tanggal masuk<input name="masuk" type="date" value="${esc(e.masuk||'')}"></label>
  <label>Status PTKP<select name="ptkp">${['TK/0','TK/1','TK/2','TK/3','K/0','K/1','K/2','K/3'].map(v=>o(v,v,e.ptkp)).join('')}</select></label>
  <label>Terdaftar BPJS<select name="bpjs">${o('1','Ya',e.bpjs?'1':'0')}${o('0','Tidak',e.bpjs?'1':'0')}</select></label>
  <label>Pokok per hari (Rp)<input name="pokok" inputmode="numeric" value="${esc(e.pokok??'')}"></label>
  <label>Bonus / tunj. jabatan per hari (Rp)<input name="tetap" inputmode="numeric" value="${esc(e.tetap??'')}"></label>
  <label>Fee live siang per jam (Rp)<input name="fs" inputmode="numeric" value="${esc(e.fs??'')}"></label>
  <label>Fee live malam & pagi per jam (Rp)<input name="fm" inputmode="numeric" value="${esc(e.fm??'')}"></label>
  <label>Fee per konten (Rp)<input name="fk" inputmode="numeric" value="${esc(e.fk??'')}"></label>
  <label>Gaji / fee tetap sebulan (Rp)<input name="bulanan" inputmode="numeric" value="${esc(e.bulanan??'')}"></label>
  <label>Rata-rata upah 12 bulan, untuk THR (Rp)<input name="rata" inputmode="numeric" value="${esc(e.rata??'')}" placeholder="untuk upah tidak tetap"></label>
  <label>Insentif KPI penuh (Rp)<input name="ins" inputmode="numeric" value="${esc(e.ins??'')}"></label>
  </div><div class="row"><button class="pri" type="submit">Simpan</button><button type="button" data-act="cancel">Batal</button>${e.id?`<button type="button" class="red" data-act="delEmp" data-id="${esc(e.id)}">${ui.del===e.id?'Yakin hapus? Ketuk lagi':'Hapus'}</button>`:''}</div></form>`}

function divForm(d){
  const k=d.key||'new';const tb=(d.kpis||[]).reduce((s,x)=>s+(num(x.b)||0),0);
  return `<form class="box divF" data-key="${esc(d.key||'')}" style="border-left:6px solid ${d.key?divColor(d.key):'var(--ln)'}"><div class="row"><label style="flex:1 1 240px">Nama divisi<input name="nama" required value="${esc(d.nama)}" style="width:100%"></label><span class="pill ${Math.abs(tb-1)>.001?'bad':''}">Bobot ${pct(tb)}</span></div>
  ${(d.kpis||[]).map((x,i)=>`<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));margin:8px 0"><label style="grid-column:span 2">KPI<input name="n${i}" value="${esc(x.n)}"></label><label>Satuan<input name="u${i}" value="${esc(x.u||'')}"></label><label>Arah<select name="a${i}"><option ${x.a!=='Turun'?'selected':''}>Naik</option><option ${x.a==='Turun'?'selected':''}>Turun</option></select></label><label>Target<input name="t${i}" inputmode="decimal" value="${esc(x.t)}"></label><label>Bobot (%)<input name="b${i}" inputmode="decimal" value="${esc(Math.round((num(x.b)||0)*100))}"></label></div>`).join('')}
  <input type="hidden" name="cnt" value="${(d.kpis||[]).length}">
  <div class="row"><button class="pri" type="submit">Simpan</button><button type="button" data-act="addKpi" data-key="${esc(k)}">Tambah KPI</button>${d.key?`<button type="button" class="red" data-act="delDiv" data-key="${esc(d.key)}">${ui.del===d.key?'Yakin hapus? Ketuk lagi':'Hapus divisi'}</button>`:'<button type="button" data-act="cancel">Batal</button>'}<span class="note dmsg"></span></div></form>`}

const SETF=[['mulai','Tanggal mulai periode gaji','n','26 = periode 26 sampai 25, seperti file lama'],['norm','Jam kerja normal per hari','n','Upah per jam = tarif per hari ÷ angka ini'],['hb','Hari kerja dasar upah sebulan','n','File lama: tarif per hari x 26'],['jam','Jam masuk standar','t','Untuk hitung telat'],['dtier','Denda telat per 10 menit (Rp)','n','1-10 menit 5.000, 11-20 menit 10.000, dst'],['dmax','Tingkat denda maksimal','n','6 = maksimal 30.000 per kejadian'],['bazar','Tarif bazar per jam (Rp)','n',''],['groom','Grooming per bulan (Rp)','n','Diisi per orang di slip'],['appr','Lembur wajib disetujui line manager','b','Ya: jam di atas jam normal hanya dibayar bila pengajuannya disetujui'],['uu','Hitung lembur sesuai UU','b','Ya: jam di atas jam normal dibayar 1,5x lalu 2x dari upah sebulan ÷ 173'],['dasarPB','Bonus ikut dasar lembur dan THR','b',''],['umk','UMK Kota Surabaya 2027 (Rp)','n','Kepgub Jatim 1003.3.1/T78/013/2026'],['jkk','JKK perusahaan (%)','p','0,24 sampai 1,74 sesuai kelompok risiko di BPJS TK'],['jpcap','Batas upah JP (Rp)','n','Biasanya naik tiap Maret'],['kescap','Batas upah BPJS Kesehatan (Rp)','n','Perpres 64/2020'],['fl','PPh 21 freelance dan fee (%)','p','50% x 5%'],['dtp','PPh 21 ditanggung pemerintah','b','Nyalakan hanya setelah PMK 2027 terbit'],['dtpcap','Batas bruto PPh 21 DTP (Rp)','n',''],['amb','Ambang skor dapat insentif (%)','p',''],['cap','Skor maksimal per KPI (%)','p',''],['ied','Tanggal Idul Fitri 2027','d','SKB 3 Menteri']];
V.atur=()=>{$('#ttl').textContent='Pengaturan';$('#ctl').innerHTML='';$('#sub').textContent='Tarif dan aturan yang dipakai untuk menghitung gaji.';const s=S.set;
  return `<div class="view"><form id="setF" class="box" style="margin-top:0"><div class="form">${SETF.map(([k,l,t,n])=>`<label>${esc(l)}${t==='b'?`<select name="${k}"><option value="1" ${s[k]?'selected':''}>Ya</option><option value="0" ${!s[k]?'selected':''}>Tidak</option></select>`:`<input name="${k}" ${t==='t'?'type="time"':t==='d'?'type="date"':'inputmode="decimal"'} value="${esc(t==='p'?+(s[k]*100).toFixed(2):s[k])}" style="width:100%">`}<span class="note">${esc(n)}</span></label>`).join('')}</div>
  <div class="row"><button class="pri" type="submit">Simpan pengaturan</button><span id="smsg" class="note"></span></div></form>
  <section class="box"><h2>Tarif tetap</h2><p class="note">BPJS TK: JHT 3,7% perusahaan + 2% karyawan; JP 2% + 1%; JKM 0,3%. BPJS Kesehatan 4% + 1%. PPh 21 pakai TER PP 58/2023 (Januari sampai November). Lembur sesuai UU: upah sebulan ÷ 173 per jam, jam pertama 1,5x, berikutnya 2x, maksimal 4 jam per hari dan 18 jam per minggu (UU 27/2026). PPh 21 freelance dan fee: 50% dari bruto x 5%. Dicek 22 Desember 2026.</p></section>
  ${penggunaBox()}<section class="box"><h2>Cadangan data</h2><p class="note">Paket gratis Supabase tidak membuat cadangan otomatis. Unduh cadangan tiap akhir bulan dan simpan di tempat aman.</p><div class="row"><button data-act="backup">Unduh cadangan (JSON)</button><span id="bmsg" class="note"></span></div></section></div>`};

// ---------- render ----------
let pending=false;
function render(anim){
  if(document.activeElement&&$('#app').contains(document.activeElement)&&document.activeElement.matches('input,select')){pending=true;return}
  pending=false;
  if(!me){$('#app').classList.toggle('anim',!!anim);$('#app').innerHTML=loginView();return}
  if(!(V[ui.view]&&allowed(ui.view)))ui.view=allowed('ringkasan')?'ringkasan':'absensi';
  const v=ui.view;needMonths();
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  $('#app').classList.toggle('anim',!!anim);
  $('#app').innerHTML=V[v]();
  if(v==='absensi'&&ui.q)filterQ();
}
function filterQ(){const q=(ui.q||'').toLowerCase().trim();document.querySelectorAll('#app .emp[data-name]').forEach(el=>el.hidden=!!q&&!el.dataset.name.includes(q));const i=$('#q');if(i&&i.value!==ui.q)i.value=ui.q||''}
$('#app').addEventListener('focusout',()=>setTimeout(()=>{if(pending)render()},0));
function route(){ui.view=(location.hash||'#ringkasan').slice(1);ui.edit=null;ui.slip=null;ui.del=null;ui.open='';render(true);try{window.scrollTo(0,0)}catch(e){}}
addEventListener('hashchange',route);
addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.slip){ui.slip=null;render()}if(e.key==='Enter'&&e.target.matches('tr.click')){ui.slip=e.target.dataset.id;render()}});
const say=t=>{$('#msg').textContent=t};
// ---------- akun & peran ----------
let me=null,session=null,recovery=false;
const isAdmin=()=>me?.peran==='admin';
const allowed=v=>isAdmin()?true:['absensi','kinerja','atur'].includes(v);
const CFGOK=!!(window.SDM_CONFIG&&/^https:\/\/.+\.supabase\.co$/.test(window.SDM_CONFIG.url||'')&&(window.SDM_CONFIG.key||'').length>20);
const sb=CFGOK&&window.supabase?window.supabase.createClient(window.SDM_CONFIG.url,window.SDM_CONFIG.key):null;

function loginView(){
  $('#ttl').textContent='Masuk ke SDM Hi.PRIMA';$('#sub').textContent='Khusus tim yang sudah diberi akses oleh admin.';$('#ctl').innerHTML='';$('#navT').innerHTML='';$('#navB').hidden=true;
  if(!CFGOK)return `<div class="box">Web ini belum disambungkan ke Supabase. Isi alamat proyek dan kunci publik di file <b>config.js</b>.</div>`;
  if(recovery)return `<form id="pwF" class="box" style="max-width:420px"><h2>Buat password baru</h2><label>Password baru (minimal 10 karakter)<input name="pw" type="password" autocomplete="new-password" minlength="10" required style="width:100%"></label><div class="row" style="margin-top:12px"><button class="pri" type="submit">Simpan password</button><span class="note fmsg"></span></div></form>`;
  if(session&&!me)return `<div class="box" style="max-width:480px"><h2>Akses belum diberikan</h2><p>Email ${esc(session.user?.email||'')} sudah bisa masuk, tapi belum terdaftar sebagai pengguna SDM. Minta admin menambahkannya di menu Atur.</p><button data-act="logout">Keluar</button></div>`;
  return `<form id="loginF" class="box" style="max-width:420px"><h2>Masuk</h2><div class="form" style="grid-template-columns:1fr"><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="pw" type="password" autocomplete="current-password" required></label></div>
  <div class="row"><button class="pri" type="submit">Masuk</button><button type="button" data-act="forgot">Lupa password</button></div><p class="note fmsg"></p></form>`}

function penggunaBox(){
  if(!isAdmin())return `<section class="box"><h2>Akun</h2><p class="note">Masuk sebagai ${esc(me.email)} (${me.peran==='kepala'?'kepala '+esc(divName(me.divisi_key)):'admin'}).</p><button data-act="logout">Keluar</button></section>`;
  const L=Object.values(S.user).sort((a,b)=>a.email.localeCompare(b.email));
  return `<section class="box"><h2>Pengguna web</h2><p class="note">Admin melihat semua termasuk gaji. Kepala divisi hanya mengisi absensi dan KPI divisinya, tanpa melihat gaji. Setelah menambah di sini, buat juga login-nya di Supabase: Authentication > Users > Add user.</p>
  ${L.map(u=>`<div class="emp" style="grid-template-columns:minmax(0,1fr) auto"><div class="who"><b>${esc(u.nama||u.email)}</b><span>${esc(u.email)} · ${u.peran==='admin'?'Admin':'Kepala '+esc(divName(u.divisi_key))}</span></div>${u.email===me.email?'<span class="pill">Kamu</span>':`<button class="red" data-act="delUser" data-e="${esc(u.email)}">${ui.del===u.email?'Yakin? Ketuk lagi':'Hapus'}</button>`}</div>`).join('')}
  <form id="userF" class="form" style="align-items:end"><label>Email<input name="email" type="email" required></label><label>Nama<input name="nama"></label><label>Peran<select name="peran"><option value="kepala">Kepala divisi</option><option value="admin">Admin (lihat gaji)</option></select></label><label>Divisi (untuk kepala)<select name="div">${divs().map(d=>`<option value="${esc(d.key)}">${esc(d.nama)}</option>`).join('')}</select></label><button class="pri" type="submit">Tambah pengguna</button></form>
  <div class="row" style="margin-top:8px"><button data-act="logout">Keluar dari web</button></div></section>`}

// ---------- muat data ----------
const loaded=new Set(),loading=new Set();
const monthEnd=ym=>ym+'-'+pad(daysIn(ym));
async function q(p){const{data,error}=await p;if(error)throw error;return data||[]}
async function loadBase(){
  const [dv,ky,st]=await Promise.all([q(sb.from('divisi').select('*')),q(sb.from('karyawan').select('*')),q(sb.from('pengaturan').select('*').eq('id',1))]);
  S.div={};dv.forEach(d=>S.div[d.key]={...d,kpis:d.kpis||[]});
  S.emp={};ky.forEach(k=>S.emp[k.id]={...k,masuk:k.masuk||'',status:k.status||'Aktif'});
  if(st[0])S.set={...DEF,...st[0].data};
  if(isAdmin()){const [gj,us]=await Promise.all([q(sb.from('gaji_karyawan').select('*')),q(sb.from('pengguna').select('*'))]);
    gj.forEach(g=>{if(S.emp[g.emp_id])Object.assign(S.emp[g.emp_id],{ptkp:g.ptkp,skema:g.skema||'jam',bpjs:!!g.bpjs,pokok:+g.pokok,tetap:+g.tetap,fs:+g.fs,fm:+g.fm,fk:+g.fk,bulanan:+g.bulanan,rata:+g.rata,ins:+g.ins})});
    S.user={};us.forEach(u=>S.user[u.email]=u)}
}
async function loadMonth(ym){
  if(loaded.has(ym)||loading.has(ym))return;loading.add(ym);
  try{const a0=perStart(ym),a1=perEnd(ym);const [ab,kp,bl,ks,lm]=await Promise.all([q(sb.from('absen').select('tgl,emp_id,s,m,j').gte('tgl',a0).lte('tgl',a1).range(0,4999)),q(sb.from('kpi').select('*').eq('bulan',ym).range(0,4999)),q(sb.from('bulan').select('*').eq('bulan',ym)),isAdmin()?q(sb.from('komponen').select('*').eq('bulan',ym)):Promise.resolve([]),q(sb.from('lembur').select('*').gte('tgl',a0).lte('tgl',a1).range(0,4999))]);
    for(const d of Object.keys(S.absen))if(d>=a0&&d<=a1)delete S.absen[d];for(const[k,x]of Object.entries(S.lem))if(x.tgl>=a0&&x.tgl<=a1)delete S.lem[k];lm.forEach(x=>S.lem[x.id]=x);
    ab.forEach(r=>{const o=S.absen[r.tgl]||(S.absen[r.tgl]={tgl:r.tgl,v:{}});o.v[r.emp_id]={s:r.s,m:r.m||'',j:r.j??''}});
    const kv={};kp.forEach(r=>{(kv[r.emp_id]=kv[r.emp_id]||{})[r.idx]=r.aktual==null?null:+r.aktual});S.kpi[ym]={bulan:ym,v:kv};
    const km={};ks.forEach(r=>km[r.emp_id]=r.data||{});S.kom[ym]=km;S.bulan[ym]={bulan:ym,hk:bl[0]?.hk??null};
    loaded.add(ym)}catch(e){say('Gagal memuat data '+ymName(ym)+': '+(e.message||e))}
  finally{loading.delete(ym);render()}}
function needMonths(){[ui.ym,ymOf(today()),ymOf(ui.date)].forEach(m=>{if(!loaded.has(m))loadMonth(m)})}
async function boot(){
  if(!sb){render(true);say('');return}
  try{const r=await sb.auth.getSession();session=r.data.session}catch(e){session=null}
  await afterAuth()}
async function afterAuth(){
  me=null;loaded.clear();S.absen={};S.kpi={};S.bulan={};S.kom={};S.lem={};
  if(session){try{const u=await q(sb.from('pengguna').select('*').eq('email',String(session.user.email||'').toLowerCase()));me=u[0]||null;
      if(me){await loadBase();ui.ym=ymOf(ui.date);drawNav()}}catch(e){say('Gagal memuat: '+(e.message||e))}}
  say('');if(me&&!location.hash)location.hash=allowed('ringkasan')?'ringkasan':'absensi';route()}
if(sb)sb.auth.onAuthStateChange((ev,s)=>{if(ev==='PASSWORD_RECOVERY'){recovery=true;session=s;render(true);return}
  if(ev==='SIGNED_OUT'){session=null;me=null;S.emp={};S.user={};render(true)}});
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&me){try{await loadBase();loaded.clear();render()}catch(e){}}});

// ---------- simpan ----------
async function run(p,okMsg='Tersimpan'){const{error}=await p;if(error){say('Gagal menyimpan: '+error.message);return false}toast(okMsg);return true}
function absenSet(id,patch){const d=ui.date;const cur=S.absen[d]||{tgl:d,v:{}};const row={...(cur.v?.[id]||{}),...patch};S.absen[d]={tgl:d,v:{...cur.v,[id]:row}};render();
  return run(sb.from('absen').upsert({tgl:d,emp_id:id,s:row.s||null,m:row.m||null,j:num(row.j),diubah:new Date().toISOString()},{onConflict:'tgl,emp_id'}))}

// ---------- events ----------
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id;
  if(a==='closeBg'){if(ev.target===b){ui.slip=null;render()}return}
  if(a==='logout'){try{await sb.auth.signOut()}catch(e){}session=null;me=null;S.emp={};S.user={};S.absen={};S.kpi={};S.bulan={};S.kom={};S.lem={};loaded.clear();history.replaceState(null,'',location.pathname);render(true);return}
  if(a==='forgot'){const f=$('#loginF');const em=f.email.value.trim();if(!em){f.querySelector('.fmsg').textContent='Isi email dulu.';return}
    const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});f.querySelector('.fmsg').textContent=error?'Gagal: '+error.message:'Kalau email ini terdaftar, link ganti password sudah dikirim.';return}
  if(!me)return;
  if(a==='fdiv'){ui.fdiv=b.dataset.k;render();return}
  if(a==='open'){ui.open=ui.open===b.dataset.k?'':b.dataset.k;render();return}
  if(a==='day1'){const d=b.dataset.d,v=S.absen[d]?.v||{},L=emps();const c={H:0,S:0,I:0,C:0,A:0};let n=0;L.forEach(e=>{const s=v[e.id]?.s;if(s){c[s]++;n++}});$('#tip').textContent=n?`${fmtD(d)}: hadir ${c.H}, sakit ${c.S}, izin ${c.I}, cuti ${c.C}, alpa ${c.A}, belum diisi ${L.length-n}`:`${fmtD(d)}: belum ada data`;return}
  if(a==='st'){absenSet(id,{s:b.dataset.s,...(b.dataset.s!=='H'?{m:'',j:''}:{})});cheer()}
  if(a==='day'){const d=parseD(ui.date);d.setDate(d.getDate()+Number(b.dataset.n));ui.date=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());render(true)}
  if(a==='allH'){const d=ui.date,cur=S.absen[d]?.v||{};const rows=[];const add={};emps().forEach(e=>{if(!cur[e.id]?.s){add[e.id]={s:'H',m:S.set.jam,j:''};rows.push({tgl:d,emp_id:e.id,s:'H',m:S.set.jam,j:null,diubah:new Date().toISOString()})}});
    if(!rows.length)return;S.absen[d]={tgl:d,v:{...cur,...add}};render();run(sb.from('absen').upsert(rows,{onConflict:'tgl,emp_id'}));cheer()}
  if(a==='ajukan'){const{data,error}=await sb.from('lembur').insert({tgl:ui.date,emp_id:id,jam:num(b.dataset.j),alasan:''}).select();if(error){say('Gagal menyimpan: '+error.message);return}(data||[]).forEach(x=>S.lem[x.id]=x);toast('Lembur diajukan');render()}
  if(a==='lemSet'){const lid=b.dataset.lid;const{data,error}=await sb.from('lembur').update({status:b.dataset.s}).eq('id',lid).select();if(error){say('Gagal menyimpan: '+error.message);return}(data||[]).forEach(x=>S.lem[x.id]=x);toast(b.dataset.s==='disetujui'?'Disetujui':'Ditolak');render()}
  if(a==='slip'){ui.slip=id;render()}
  if(a==='close'){ui.slip=null;render()}
  if(a==='newEmp'){ui.edit='new';ui.del=null;render()}
  if(a==='editEmp'){ui.edit=id;ui.del=null;render();try{$('#empF')?.scrollIntoView({block:'start'})}catch(e){}}
  if(a==='cancel'){ui.edit=null;ui.newDiv=false;ui.del=null;render()}
  if(a==='delEmp'){if(ui.del!==id){ui.del=id;render();return}if(await run(sb.from('karyawan').delete().eq('id',id),'Dihapus')){delete S.emp[id]}ui.edit=null;ui.del=null;render()}
  if(a==='newDiv'){ui.newDiv=true;render()}
  if(a==='addKpi'){const f=b.closest('form');const cnt=+f.cnt.value;const box=document.createElement('div');box.className='form';box.style.cssText='grid-template-columns:repeat(auto-fit,minmax(110px,1fr));margin:8px 0';
    box.innerHTML=`<label style="grid-column:span 2">KPI<input name="n${cnt}"></label><label>Satuan<input name="u${cnt}"></label><label>Arah<select name="a${cnt}"><option>Naik</option><option>Turun</option></select></label><label>Target<input name="t${cnt}" inputmode="decimal"></label><label>Bobot (%)<input name="b${cnt}" inputmode="decimal"></label>`;
    f.cnt.value=cnt+1;f.cnt.before(box)}
  if(a==='delDiv'){const k=b.dataset.key;if(emps().some(e=>e.div===k)){say('Pindahkan dulu karyawan di divisi ini sebelum menghapusnya.');return}
    if(ui.del!==k){ui.del=k;render();return}if(await run(sb.from('divisi').delete().eq('key',k),'Dihapus'))delete S.div[k];ui.del=null;render()}
  if(a==='delUser'){const e=b.dataset.e;if(ui.del!==e){ui.del=e;render();return}if(await run(sb.from('pengguna').delete().eq('email',e),'Dihapus'))delete S.user[e];ui.del=null;render()}
  if(a==='backup'){$('#bmsg').textContent='Menyiapkan...';try{const out={dibuat:new Date().toISOString()};
      for(const t of ['pengguna','divisi','karyawan','gaji_karyawan','bulan','komponen','lembur','kpi','pengaturan','absen']){let all=[],i=0;for(;;){const part=await q(sb.from(t).select('*').range(i,i+999));all=all.concat(part);if(part.length<1000)break;i+=1000}out[t]=all}
      const blob=new Blob([JSON.stringify(out,null,1)],{type:'application/json'});const u=URL.createObjectURL(blob);const l=document.createElement('a');l.href=u;l.download='cadangan-sdm-hiprima-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);$('#bmsg').textContent='Cadangan diunduh.'}catch(e){$('#bmsg').textContent='Gagal: '+(e.message||e)}}
  if(a==='copyTab'||a==='copySlip'){let t='';
    if(a==='copyTab'){t=['Nama','Divisi','Skema','Total jam','Gaji pokok','Bonus','Lembur UU','Fee live & konten','Bazar','Lain-lain','Kekurangan','Gaji tetap','Insentif KPI','Total pendapatan','Denda telat','BPJS karyawan','PPh 21','Kasbon','Diterima','BPJS perusahaan','Biaya perusahaan','Cek'].join('\t')+'\n'+emps().map(e=>{const g=gaji(e,ui.ym);return[e.nama,divName(e.div),SKEMA[g.sk],g.r.jam,g.pokok,g.bonus,g.lembur,g.fee,g.bazar,g.lain,g.kur,g.tetapB,g.k.ins,g.bruto,g.denda,g.jht+g.jp+g.kes,g.pph,g.kas,g.thp,g.bpjsP,g.biaya,g.umk].join('\t')}).join('\n')}
    else{const e=S.emp[id],g=gaji(e,ui.ym);const L=[['Gaji pokok',g.pokok],['Bonus / tunjangan jabatan',g.bonus],['Lembur',g.lembur],['Fee live & konten',g.fee],['Bazar',g.bazar],['Grooming, achieve, tambahan, reward, sosmed',g.lain],['Kekurangan bulan lalu',g.kur],['Gaji / fee tetap',g.tetapB],['Insentif KPI',g.k.ins],['Denda telat',-g.denda],['BPJS (JHT, JP, Kesehatan)',-(g.jht+g.jp+g.kes)],['PPh 21',-g.pph],['Kasbon',-g.kas]].filter(([,v])=>v);
      t=`Slip gaji ${e.nama} - ${ymName(ui.ym)} (${perLabel(ui.ym)})\n`+L.map(([k,v])=>`${k} ${v<0?'-'+rp(-v):rp(v)}`).join('\n')+`\nGaji diterima ${rp(g.thp)}`}
    const out=a==='copyTab'?'#cpy':'#cps';try{await navigator.clipboard.writeText(t);$(out).textContent='Tersalin.'}catch(e){$(out).textContent='Tidak bisa menyalin di browser ini.'}}
});
document.addEventListener('input',ev=>{if(ev.target.id==='q'){ui.q=ev.target.value;filterQ()}});
document.addEventListener('change',ev=>{
  const t=ev.target;if(!me)return;
  if(t.id==='ym'&&t.value){ui.ym=t.value;ui.slip=null;t.blur();render(true)}
  else if(t.id==='date'&&t.value){ui.date=t.value;t.blur();render(true)}
  else if(t.dataset.f&&t.dataset.id){absenSet(t.dataset.id,t.dataset.f==='m'?{m:t.value,s:'H'}:{j:num(t.value)??'',s:'H'})}
  else if(t.dataset.k!=null&&t.dataset.id){const ym=ui.ym,id=t.dataset.id,k=+t.dataset.k,val=num(t.value);const cur=S.kpi[ym]||{bulan:ym,v:{}};
    S.kpi[ym]={bulan:ym,v:{...cur.v,[id]:{...(cur.v?.[id]||{}),[k]:val}}};run(sb.from('kpi').upsert({bulan:ym,emp_id:id,idx:k,aktual:val},{onConflict:'bulan,emp_id,idx'}))}
  else if(t.id==='hk'){const ym=ui.ym,v=num(t.value);S.bulan[ym]={...(S.bulan[ym]||{}),bulan:ym,hk:v};run(sb.from('bulan').upsert({bulan:ym,hk:v},{onConflict:'bulan'}))}
  else if(t.dataset.kf&&t.dataset.id){const ym=ui.ym,id=t.dataset.id,v=num(t.value);const cur={...kom(id,ym)};if(v==null)delete cur[t.dataset.kf];else cur[t.dataset.kf]=v;S.kom[ym]={...(S.kom[ym]||{}),[id]:cur};run(sb.from('komponen').upsert({bulan:ym,emp_id:id,data:cur},{onConflict:'bulan,emp_id'}));render()}
});
document.addEventListener('submit',async ev=>{
  ev.preventDefault();const f=ev.target;const fd=Object.fromEntries(new FormData(f));
  if(f.id==='loginF'){const m=f.querySelector('.fmsg');m.textContent='Memeriksa...';const{data,error}=await sb.auth.signInWithPassword({email:fd.email.trim(),password:fd.pw});
    if(error){m.textContent='Email atau password salah.';return}session=data.session;await afterAuth();return}
  if(f.id==='pwF'){const m=f.querySelector('.fmsg');const{error}=await sb.auth.updateUser({password:fd.pw});if(error){m.textContent='Gagal: '+error.message;return}recovery=false;const r=await sb.auth.getSession();session=r.data.session;toast('Password diganti');await afterAuth();return}
  if(!me)return;
  if(f.id==='empF'){let id=ui.edit;
    if(id==='new'){let n=1;while(S.emp['HP-'+String(n).padStart(3,'0')])n++;id='HP-'+String(n).padStart(3,'0')}
    const e={id,nama:fd.nama.trim(),div:fd.div||null,jab:fd.jab.trim(),status:fd.status||'Aktif',kontrak:fd.kontrak,masuk:fd.masuk||null};const n0=k=>num(fd[k])||0;const g={emp_id:id,ptkp:fd.ptkp,skema:fd.skema||'jam',bpjs:fd.bpjs==='1',pokok:n0('pokok'),tetap:n0('tetap'),fs:n0('fs'),fm:n0('fm'),fk:n0('fk'),bulanan:n0('bulanan'),rata:n0('rata'),ins:n0('ins')};
    const ok=await run(sb.from('karyawan').upsert(e))&&await run(sb.from('gaji_karyawan').upsert(g));
    if(ok){const{emp_id,...gg}=g;S.emp[id]={...e,masuk:e.masuk||'',...gg};ui.edit=null}render()}
  if(f.classList.contains('divF')){const cnt=+fd.cnt;const kpis=[];
    for(let i=0;i<cnt;i++){if(!(fd['n'+i]||'').trim())continue;kpis.push({n:fd['n'+i].trim(),u:(fd['u'+i]||'').trim(),a:fd['a'+i],t:num(fd['t'+i]),b:(num(fd['b'+i])||0)/100})}
    let key=f.dataset.key;if(!key){key=fd.nama.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'divisi';while(S.div[key])key+='-2'}
    const doc={key,nama:fd.nama.trim(),urut:S.div[key]?.urut??divs().length+1,kpis};
    if(await run(sb.from('divisi').upsert(doc))){S.div[key]=doc;ui.newDiv=false}render()}
  if(f.id==='setF'){const s={...S.set};
    for(const[k,,t]of SETF){if(t==='b')s[k]=fd[k]==='1';else if(t==='p')s[k]=(num(fd[k])??s[k]*100)/100;else if(t==='n')s[k]=num(fd[k])??s[k];else s[k]=fd[k]||s[k]}
    if(await run(sb.from('pengaturan').upsert({id:1,data:s}))){const per=s.mulai!==S.set.mulai;S.set=s;if(per){loaded.clear();ui.ym=ymOf(ui.date)}render()}}
  if(f.id==='lemF'){const r={tgl:fd.tgl,emp_id:fd.emp,jam:num(fd.jam),alasan:(fd.alasan||'').trim()};if(!(r.jam>0)){say('Isi jam lembur.');return}
    const{data,error}=await sb.from('lembur').insert(r).select();if(error){say('Gagal menyimpan: '+error.message);return}(data||[]).forEach(x=>S.lem[x.id]=x);ui.lemOpen=true;toast('Lembur diajukan');render()}
  if(f.id==='userF'){const u={email:fd.email.trim().toLowerCase(),nama:fd.nama.trim(),peran:fd.peran,divisi_key:fd.peran==='kepala'?fd.div:null};
    if(await run(sb.from('pengguna').upsert(u)))S.user[u.email]=u;render()}
});
boot();
}
