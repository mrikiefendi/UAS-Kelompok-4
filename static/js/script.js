const VAL=["Dompet","HP/Laptop","Jam Tangan","Kunci Motor/Mobil","Kartu Identitas"],GEN=["Tumbler","Jaket","Buku","Payung","Helm"],CATS=[...GEN,...VAL];
const LOCS=["Kantin","Masjid","Gedung Utama Lt.1","Gedung Utama Lt.2","Gedung Utama Lt.3","Gedung Utama Lt.4","Perpustakaan","Parkiran","KM/Toilet"];
const today=new Date().toISOString().slice(0,10);
const ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
const COL={"Tumbler":"#9CC66B","Jaket":"#28594B","Buku":"#B5D982","Payung":"#144B39","Helm":"#9CC66B","Dompet":"#0F3D2E","HP/Laptop":"#28594B","Jam Tangan":"#0F3D2E","Kunci Motor/Mobil":"#144B39","Kartu Identitas":"#28594B"};
const tile=c=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 150'><rect width='300' height='150' fill='${COL[c]}'/><circle cx='150' cy='75' r='42' fill='#F6F4EB' opacity='.9'/><text x='150' y='86' font-size='34' text-anchor='middle' font-family='Georgia' fill='#0F3D2E'>${c[0]}</text></svg>`);
let S={user:null,items:[
{id:1,title:"Tumbler hijau lumut",type:"temu",cat:"Tumbler",loc:"Kantin",date:ago(1),desc:"Tumbler stainless dengan stiker kucing.",status:"Ditemukan",owner:"budi@unu-jogja.ac.id",ok:1},
{id:2,title:"Jaket almamater UNU",type:"hilang",cat:"Jaket",loc:"Masjid",date:ago(2),desc:"Ukuran L, nama di label dalam.",status:"Dicari",owner:"sari@unu-jogja.ac.id",ok:1},
{id:3,title:"Dompet kulit cokelat",type:"temu",cat:"Dompet",loc:"Perpustakaan",date:ago(1),desc:"Berisi kartu dan uang tunai.",status:"Ditemukan",owner:"admin@unu-jogja.ac.id",ok:1,q:"Apa warna kartu paling depan?",a:"biru"},
{id:4,title:"Kunci motor Beat",type:"temu",cat:"Kunci Motor/Mobil",loc:"Parkiran",date:ago(3),desc:"Gantungan karakter kecil.",status:"Ditemukan",owner:"admin@unu-jogja.ac.id",ok:1,q:"Apa warna tali gantungan kunci?",a:"merah"},
{id:5,title:"Payung lipat hitam",type:"hilang",cat:"Payung",loc:"Gedung Utama Lt.1",date:ago(4),desc:"Gagang ada pita kuning.",status:"Dikembalikan",owner:"budi@unu-jogja.ac.id",ok:1},
{id:6,title:"HP Samsung layar retak",type:"temu",cat:"HP/Laptop",loc:"KM/Toilet",date:ago(0),desc:"Ditemukan di wastafel.",status:"Ditemukan",owner:"admin@unu-jogja.ac.id",ok:1,q:"Apa wallpaper layar kunci?",a:"pantai"},
{id:7,title:"Buku Algoritma Cormen",type:"hilang",cat:"Buku",loc:"Gedung Utama Lt.3",date:ago(2),desc:"Ada coretan nama di sampul.",status:"Dicari",owner:"sari@unu-jogja.ac.id",ok:1},
{id:8,title:"Helm half-face putih",type:"temu",cat:"Helm",loc:"Parkiran",date:ago(1),desc:"Visor sedikit baret.",status:"Ditemukan",owner:"x@unu-jogja.ac.id",ok:0},
{id:9,title:"KTM mahasiswa Teknik Informatika",type:"temu",cat:"Kartu Identitas",loc:"Gedung Utama Lt.2",date:ago(1),desc:"Ditemukan di depan ruang kelas.",status:"Ditemukan",owner:"rina@unu-jogja.ac.id",ok:1,q:"Apa semester yang tertera di KTM?",a:"5"}],
claims:[],nid:10,cid:1,zone:"",cur:null,chat:null,route:[],alarms:[],karma:{"budi@unu-jogja.ac.id":20}};
const $=id=>document.getElementById(id);
const isVal=c=>VAL.includes(c),isAdmin=()=>S.user&&S.user.admin;
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)}
function openM(i){$(i).classList.add('on')}function closeM(i){$(i).classList.remove('on')}
function go(v){if((v==='profil'||v==='lapor')&&!S.user){toast('Masuk dulu untuk melanjutkan');openM('m-login');return}
 if(v==='admin'&&!isAdmin()){toast('Khusus petugas posko');return}
 document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
 document.querySelectorAll('#pill [data-v],#tabbar [data-v]').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
 scrollTo(0,0);({home:renderCards,profil:renderMine,admin:renderAdmin})[v]?.()}
/* AUTH */
function devName(){const u=navigator.userAgent;const b=/Edg/.test(u)?'Edge':/Chrome/.test(u)?'Chrome':/Firefox/.test(u)?'Firefox':/Safari/.test(u)?'Safari':'Browser';const o=/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':/Mac/.test(u)?'macOS':/Win/.test(u)?'Windows':/Linux/.test(u)?'Linux':'OS';return b+' / '+o+' / '+screen.width+'x'+screen.height}
function hash(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
let pend=null;
function authClick(){S.user?logout():openM('m-login')}
function loginStep1(){const v=$('l-id').value.trim();const ok=/^[\w.+-]+@unu-jogja\.ac\.id$/i.test(v)||/^(\+62|08)\d{8,12}$/.test(v);
 $('e-l').textContent=ok?'':'Gunakan email @unu-jogja.ac.id atau nomor HP (08... / +62...).';if(!ok)return;
 const d=devName(),code=String(hash(v+d)%900000+100000);pend={v:v.toLowerCase(),d,code};
 $('dev').textContent=d;$('dcode').textContent=code;$('l1').style.display='none';$('l2').style.display='block'}
function loginStep2(){if($('l-code').value!==pend.code){$('e-c').textContent='Kode tidak cocok dengan kode perangkat ini.';return}
 S.user={id:pend.v,admin:pend.v==='admin@unu-jogja.ac.id',dev:pend.d};closeM('m-login');$('l1').style.display='block';$('l2').style.display='none';$('l-code').value='';
 syncAuth();toast('Berhasil masuk'+(S.user.admin?' sebagai admin':''));if(S.user.admin)go('admin')}
function logout(){S.user=null;syncAuth();go('home');toast('Kamu sudah keluar')}
function syncAuth(){$('authBtn').textContent=S.user?'Keluar':'Masuk';$('who').textContent=S.user?S.user.id:'';$('navAdmin').style.display=isAdmin()?'':'none';$('tbAdmin').style.display=isAdmin()?'flex':'none';renderAlarms();renderCards()}
/* KATALOG */
function renderZones(){const live=S.items.filter(i=>i.ok);$('zones').innerHTML=`<button class="z ${S.zone?'':'on'}" onclick="S.zone='';renderCards()"><b>${live.length}</b>Semua zona</button>`+LOCS.map(l=>{const n=live.filter(i=>i.loc===l).length;return `<button class="z ${S.zone===l?'on':''}" onclick="S.zone='${l}';renderCards()"><b>${n}</b>${l}<span style="width:${Math.min(100,n*35)}%"></span></button>`}).join('')}
const stBadge=i=>!i.ok?'<span class="badge wait">Menunggu verifikasi</span>':i.status==='Dikembalikan'?'<span class="badge ret">Dikembalikan</span>':`<span class="badge">${i.status}</span>`;
function cardHTML(i,mine){const v=isVal(i.cat);return `<article class="card"><div class="im ${v&&i.status!=='Dikembalikan'?'blur':''}"><img src="${i.img||tile(i.cat)}" alt="${i.title}">${i.cat==='Kartu Identitas'?'<div class="ov">Data disensor otomatis</div>':''}</div><div class="bd">
 <div>${stBadge(i)} ${v?'<span class="badge dk">Diamankan di Posko Admin</span>':''}</div><h3>${i.title}</h3>
 <div class="meta">${i.cat} · ${i.loc} · ${i.date}</div><div class="row" style="margin-top:auto">${mine?mineBtns(i):`<button class="btn sm" onclick="showDetail(${i.id})">Lihat detail</button>`}</div></div></article>`}
function renderStats(){const l=S.items.filter(i=>i.ok),r=l.filter(i=>i.status==='Dikembalikan').length,z={};l.forEach(i=>z[i.loc]=(z[i.loc]||0)+1);const top=Object.entries(z).sort((a,b)=>b[1]-a[1])[0];
 $('hstats').innerHTML=[[l.length,'Laporan tercatat'],[r,'Barang kembali'],[l.length?Math.round(r/l.length*100)+'%':'0%','Tingkat kembali'],[top?top[0]:'-','Zona paling rawan']].map(s=>`<div class="st"><b style="${String(s[0]).length>6?'font-size:30px':''}">${s[0]}</b>${s[1]}</div>`).join('')}
function renderRoute(go){$('chips').innerHTML=LOCS.map(l=>{const k=S.route.indexOf(l);return `<button class="chip ${k>-1?'on':''}" onclick="toggleRoute('${l}')">${k>-1?(k+1)+'. ':''}${l}</button>`}).join('');
 if(!go){$('routeout').innerHTML='';return}
 if(!S.route.length){$('routeout').innerHTML='<p>Pilih minimal satu zona dulu.</p>';return}
 const r=S.items.filter(i=>i.ok&&i.type==='temu'&&S.route.includes(i.loc)&&i.status!=='Dikembalikan').sort((a,b)=>S.route.indexOf(a.loc)-S.route.indexOf(b.loc));
 $('routeout').innerHTML=`<p><b>Rute:</b> ${S.route.join(' → ')}</p>`+(r.length?`<div class="grid">${r.map(i=>cardHTML(i)).join('')}</div>`:'<p>Belum ada barang temuan di sepanjang rute ini. Buat laporan agar kamu dikabari saat ada yang cocok.</p>')}
function toggleRoute(l){const k=S.route.indexOf(l);k>-1?S.route.splice(k,1):S.route.push(l);renderRoute()}
function fillAlarmCats(){$('al-c').innerHTML='<option value="">Semua kategori</option>'+CATS.map(c=>`<option>${c}</option>`).join('')}
function addAlarm(){if(!S.user){toast('Masuk dulu untuk memasang alarm');openM('m-login');return}const k=$('al-k').value.trim().toLowerCase(),c=$('al-c').value;if(!k&&!c){toast('Isi kata kunci atau pilih kategori');return}
 S.alarms.push({u:S.user.id,k,c,m:[]});$('al-k').value='';renderAlarms();toast('Alarm dipasang')}
function renderAlarms(){const l=S.user?S.alarms.filter(a=>a.u===S.user.id):[];$('al-list').innerHTML=l.length?l.map(a=>`<div class="chip" style="display:block;margin-bottom:8px;color:var(--forest)"><b>${a.k||'(semua kata)'}</b> · ${a.c||'semua kategori'} · ${a.m.length} cocok${a.m.length?': '+a.m.join(', '):''} <button class="btn sm" style="margin-left:8px" onclick="delAlarm(${S.alarms.indexOf(a)})">Hapus</button></div>`).join(''):'<p>Belum ada alarm. Masuk lalu pasang alarm pertamamu.</p>'}
function delAlarm(n){S.alarms.splice(n,1);renderAlarms()}
function fireAlarms(i){S.alarms.forEach(a=>{if(i.type==='temu'&&(!a.c||a.c===i.cat)&&(!a.k||(i.title+' '+i.desc).toLowerCase().includes(a.k))){a.m.push(i.title);if(S.user&&S.user.id===a.u)toast('Alarm: ada temuan baru yang cocok, '+i.title)}});renderAlarms()}
function testAlarm(){if(!S.user){toast('Masuk dulu, lalu pasang alarm untuk diuji');return}fireAlarms({type:'temu',cat:'Tumbler',title:'Tumbler hijau (uji)',desc:'tumbler'})}
function renderCards(){renderZones();renderStats();const q=$('q').value.toLowerCase(),t=$('ft').value,s=$('fs').value;
 const l=S.items.filter(i=>i.ok&&(!S.zone||i.loc===S.zone)&&(!t||i.type===t)&&(!s||i.status===s)&&(i.title+i.cat+i.desc).toLowerCase().includes(q));
 $('cards').innerHTML=l.map(i=>cardHTML(i)).join('')||'<p>Tidak ada barang yang cocok. Coba ubah filter atau buat laporan baru.</p>'}
/* DETAIL, KLAIM, CHAT */
function showDetail(id){const i=S.items.find(x=>x.id===id);S.cur=i;const v=isVal(i.cat),own=S.user&&S.user.id===i.owner;
 const cl=S.claims.find(c=>c.itemId===id&&S.user&&c.by===S.user.id);
 $('detail').innerHTML=`<h2>${i.title}</h2><div class="im ${v?'blur':''}" style="border-radius:24px;overflow:hidden;height:220px;margin:10px 0"><img class="thumb" src="${i.img||tile(i.cat)}" alt=""></div>
 <p>${stBadge(i)} ${v?'<span class="badge dk">Diamankan di Posko Admin</span>':''}</p><p>${i.desc||'Tanpa deskripsi.'}</p><p class="meta">${i.type==='hilang'?'Hilang':'Ditemukan'} di ${i.loc} pada ${i.date}. ${v?'Bagian ciri spesifik pada foto sengaja diburamkan.':''}</p>${extra(i)}
 <div class="row">${i.status==='Dikembalikan'?'':(own&&!v?`<button class="btn lime" onclick="markRet(${i.id});closeM('m-detail')">Tandai sudah dikembalikan</button>`:
 cl?`<button class="btn" onclick="openChat(${cl.id})">Buka chat verifikasi</button>`:`<button class="btn" onclick="startClaim()">${v?'Ajukan klaim':'Klaim barang ini'}</button>`)}</div>`;openM('m-detail')}
function startClaim(){if(!S.user){closeM('m-detail');toast('Masuk dulu untuk mengajukan klaim');openM('m-login');return}
 const i=S.cur;$('qq').textContent=i.q||'Sebutkan ciri khusus barang yang tidak terlihat di foto.';$('qa').value='';$('e-qa').textContent='';closeM('m-detail');openM('m-quiz')}
function submitClaim(){const a=$('qa').value.trim();if(!a){$('e-qa').textContent='Jawaban wajib diisi.';return}
 const i=S.cur,c={id:S.cid++,itemId:i.id,by:S.user.id,answer:a,status:'Menunggu',match:i.a?a.toLowerCase()===i.a:null,
 chat:[{me:0,t:'Halo, jawaban verifikasimu sudah kami terima. Mohon tunggu, kami cek buktinya.'}]};S.claims.push(c);closeM('m-quiz');openChat(c.id)}
function openChat(id){S.chat=S.claims.find(c=>c.id===id);const i=S.items.find(x=>x.id===S.chat.itemId);$('chead').textContent=`Barang: ${i.title} · Status klaim: ${S.chat.status}`;drawChat();openM('m-chat')}
function drawChat(){const adm=isAdmin();$('chatbox').innerHTML=S.chat.chat.map(m=>`<div class="m ${(adm?m.me===0:m.me===1)?'me':''}">${m.t}</div>`).join('');$('chatbox').scrollTop=9e9}
function sendChat(){const t=$('chatin').value.trim();if(!t)return;const adm=isAdmin();S.chat.chat.push({me:adm?0:1,t});$('chatin').value='';drawChat();
 if(!adm)setTimeout(()=>{S.chat.chat.push({me:0,t:'Terima kasih. Silakan bawa KTM atau kartu identitas saat mengambil di Posko Admin.'});if($('m-chat').classList.contains('on'))drawChat()},900)}
function markRet(id){const i=S.items.find(x=>x.id===id);addLog(i,'Dikembalikan ke pemilik');i.status='Dikembalikan';giveKarma(i);toast('Ditandai sudah dikembalikan');renderCards();renderMine()}
const days=d=>Math.max(0,Math.round((new Date(today)-new Date(d))/864e5));
function logOf(i){if(i.log)return i.log;const l=[{t:i.date,e:i.type==='temu'?'Ditemukan dan dilaporkan':'Dilaporkan hilang'}];if(i.ok){if(isVal(i.cat)&&i.type==='temu')l.push({t:i.date,e:'Diserahkan ke Posko Admin'});l.push({t:i.date,e:'Diverifikasi admin dan tampil di katalog'})}else l.push({t:today,e:'Menunggu verifikasi admin'});if(i.status==='Siap diambil')l.push({t:today,e:'Klaim disetujui, tiket ambil terbit'});if(i.status==='Dikembalikan')l.push({t:today,e:'Dikembalikan ke pemilik'});return l}
function addLog(i,e){i.log=i.log||logOf(i);i.log.push({t:today,e})}
function giveKarma(i){if(i.type==='temu'&&i.owner!=='admin@unu-jogja.ac.id')S.karma[i.owner]=(S.karma[i.owner]||0)+10}
function chance(i){return Math.max(5,Math.min(95,70-days(i.date)*5+S.items.filter(x=>x.ok&&x.type==='temu'&&x.cat===i.cat&&x.status!=='Dikembalikan').length*15))}
function extra(i){let h='';if(i.type==='hilang'&&i.status==='Dicari'&&i.ok){const p=chance(i);h+=`<p><b>Peluang kembali: ${p}%</b></p><div class="meter"><i style="width:${p}%"></i></div><p class="meta">${p<50?'Lapor ke Posko Admin dan lengkapi deskripsi agar auto-match bisa menemukannya.':'Ada barang serupa di katalog. Cek tiap hari.'}</p>`}
 if(i.type==='temu'&&i.status!=='Dikembalikan')h+=`<p class="meta">Masa simpan di posko: tersisa ${Math.max(0,90-days(i.date))} dari 90 hari.</p>`;
 return h+'<b>Jejak serah-terima</b><div class="tl">'+logOf(i).map(l=>`<div>${l.e}<br><small>${l.t}</small></div>`).join('')+'</div>'}
/* LAPOR */
$('r-cat').innerHTML='<option value="">(Pilih kategori)</option>'+CATS.map(c=>`<option>${c}</option>`).join('');
$('r-loc').innerHTML='<option value="">(Pilih lokasi)</option>'+LOCS.map(c=>`<option>${c}</option>`).join('');
$('r-date').max=today;$('r-date').value=today;
function valNote(){const v=isVal($('r-cat').value);$('valnote').style.display=v?'block':'none';$('quizset').style.display=v&&$('r-type').value==='temu'?'block':'none'}
$('r-type').onchange=valNote;
function matchCheck(){const t=$('r-title').value.toLowerCase().trim(),c=$('r-cat').value;if(t.length<3&&!c){$('match').style.display='none';return}
 const m=S.items.filter(i=>i.ok&&i.status!=='Dikembalikan'&&((t.length>2&&(i.title.toLowerCase().includes(t)||t.includes(i.cat.toLowerCase())))||(c&&i.cat===c)));
 $('match').style.display=m.length?'block':'none';$('match').innerHTML=m.length?`<b>Smart auto-match:</b> ada ${m.length} laporan yang mirip.<br>`+m.slice(0,3).map(i=>`• ${i.title} (${i.loc}, ${i.status})`).join('<br>'):''}
let imgData=null;
function prevImg(){const f=$('r-img').files[0];imgData=null;$('prev').style.display='none';if(!f){return}
 if(!/\.(jpe?g|png|webp)$/i.test(f.name)||!/^image\/(jpeg|png|webp)$/.test(f.type)){$('e-img').textContent='Format tidak didukung. Pakai .jpg, .jpeg, .png, atau .webp.';$('r-img').value='';return}
 $('e-img').textContent='';const r=new FileReader();r.onload=()=>{imgData=r.result;$('prev').src=r.result;$('prev').style.display='block'};r.readAsDataURL(f)}
function submitReport(){let ok=true;const t=$('r-title').value.trim(),d=$('r-date').value;
 $('e-title').textContent=t?'':'Judul barang wajib diisi.';$('r-title').classList.toggle('bad',!t);
 const dv=d&&d<=today;$('e-date').textContent=dv?'':'Tanggal wajib diisi dan tidak boleh melewati hari ini.';
 $('e-img').textContent=imgData?'':'Foto barang wajib diunggah.';if(!t||!dv||!imgData)return;
 if(!$('r-loc').value){toast('Pilih lokasi kampus dulu');return}
 const c=$('r-cat').value||'Buku',ty=$('r-type').value;
 S.items.push({id:S.nid++,title:t,type:ty,cat:c,loc:$('r-loc').value,date:d,desc:$('r-desc').value,status:ty==='hilang'?'Dicari':'Ditemukan',owner:S.user.id,ok:0,img:imgData,q:$('r-q').value||undefined,a:($('r-a').value||'').toLowerCase()||undefined});
 ['r-title','r-desc','r-q','r-a'].forEach(x=>$(x).value='');$('r-img').value='';$('prev').style.display='none';imgData=null;
 toast('Laporan terkirim, menunggu verifikasi admin');go('profil')}
/* PROFIL */
function mineBtns(i){const v=isVal(i.cat);if(v)return `<span class="meta">Dikelola admin posko</span>`;
 return `<button class="btn sm" onclick="editItem(${i.id})">Edit</button><button class="btn sm red" onclick="delItem(${i.id})">Hapus</button>${i.status!=='Dikembalikan'&&i.ok?`<button class="btn sm lime" onclick="markRet(${i.id})">Tandai dikembalikan</button>`:''}`}
function renderMine(){if(!S.user)return;const k=S.karma[S.user.id]||0;$('pinfo').innerHTML=`${S.user.id} · Perangkat: ${S.user.dev}<br><span class="kp">Karma penemu: ${k} poin · ${k>=30?'Pahlawan Kampus':k>=10?'Detektif':'Pemula'}</span>`;
 const tk=S.claims.filter(c=>c.by===S.user.id&&c.ticket);$('tix').innerHTML=tk.map(c=>{const i=S.items.find(x=>x.id===c.itemId);return `<div class="tk">${qrSVG('tiket:'+c.ticket,110)}<div><b>${i.title}</b><br>Kode: <span class="sf" style="font-size:36px">${c.ticket}</span><br>${c.used?'Sudah dipakai':'Berlaku 24 jam, sekali pakai'}</div></div>`}).join('')||'<p>Belum ada tiket. Tiket terbit setelah admin menyetujui klaimmu.</p>';
 $('mine').innerHTML=S.items.filter(i=>i.owner===S.user.id).map(i=>cardHTML(i,1)).join('')||'<p>Belum ada laporan. Buat laporan pertamamu dari menu Lapor.</p>'}
function editItem(id){const i=S.items.find(x=>x.id===id),t=prompt('Ubah judul barang:',i.title);if(t&&t.trim()){i.title=t.trim();renderMine();renderCards();toast('Laporan diperbarui')}}
function delItem(id){if(confirm('Hapus laporan ini?')){S.items=S.items.filter(x=>x.id!==id);renderMine();renderCards();toast('Laporan dihapus')}}
function qrSVG(txt,sz=200){const n=21,h=hash(txt);let r=h,cells='';const f=(x,y)=>(x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let on;if(f(x,y)){const a=x>12?x-13:x,b=y>12?y-13:y;on=a===0||a===6||b===0||b===6||(a>1&&a<5&&b>1&&b<5)&&a<7&&b<7;if(a===7||b===7)on=false}else{r=(r*1103515245+12345)>>>0;on=(r>>16)&1}
  if(on)cells+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}
 return `<svg viewBox="-1 -1 23 23" width="${sz}" height="${sz}" fill="#0F3D2E" style="background:#fff">${cells}</svg>`}
function makeQR(){const t=$('qr-item').value.trim()||'Barang pribadi';const h=`<div style="border:3px dashed #0F3D2E;border-radius:24px;padding:18px;width:280px;text-align:center;background:#fff;color:#0F3D2E"><div style="font:400 28px Georgia">LacakU</div>${qrSVG('lacaku:'+S.user.id+':'+t)}<b style="display:block">${t}</b><small>Menemukan barang ini? Pindai untuk melapor ke pemilik.</small></div>`;
 $('qrout').innerHTML=h+`<div class="row"><button class="btn" onclick="printHTML(document.getElementById('qrout').firstChild.outerHTML)">Cetak stiker</button></div>`}
function printHTML(h){$('printarea').innerHTML=h;print()}
/* ADMIN */
function renderAdmin(){const it=S.items,pend=it.filter(i=>!i.ok),cl=S.claims;
 $('stats').innerHTML=[[it.filter(i=>i.ok&&i.status==='Dicari').length,'Barang dicari'],[it.filter(i=>i.ok&&i.status==='Ditemukan').length,'Barang ditemukan'],[cl.filter(c=>c.status==='Menunggu').length,'Klaim menunggu'],[it.filter(i=>i.status==='Dikembalikan').length,'Sudah dikembalikan']].map(s=>`<div class="st"><b>${s[0]}</b>${s[1]}</div>`).join('');
 $('queue').innerHTML=pend.length?`<table><tr><th>Barang</th><th>Tipe</th><th>Lokasi</th><th>Aksi</th></tr>${pend.map(i=>`<tr><td>${i.title}</td><td>${i.type}</td><td>${i.loc}</td><td><div class="row"><button class="btn sm" onclick="showDetail(${i.id})">Periksa</button><button class="btn sm lime" onclick="appr(${i.id},1)">Setujui</button><button class="btn sm red" onclick="appr(${i.id},0)">Tolak</button></div></td></tr>`).join('')}</table>`:'<p style="padding:14px">Tidak ada laporan yang menunggu.</p>';
 $('claims').innerHTML=cl.length?`<table><tr><th>Barang</th><th>Pengklaim</th><th>Jawaban</th><th>Status</th><th>Aksi</th></tr>${cl.map(c=>{const i=S.items.find(x=>x.id===c.itemId);return `<tr><td>${i.title}</td><td>${c.by}</td><td>${c.answer} ${c.match===true?'<span class="badge">cocok</span>':c.match===false?'<span class="badge wait">tidak cocok</span>':''}</td><td>${c.status}</td><td><div class="row">${c.status==='Menunggu'?`<button class="btn sm lime" onclick="claimAct(${c.id},1)">Setujui</button><button class="btn sm red" onclick="claimAct(${c.id},0)">Tolak</button>`:''}${c.status==='Disetujui'?`<button class="btn sm" onclick="handover(${c.id})">Cetak bukti serah terima</button>`:''}</div></td></tr>`}).join('')}</table>`:'<p style="padding:14px">Belum ada klaim. Ajukan klaim dari akun mahasiswa untuk mencobanya.</p>';
 const vl=it.filter(i=>isVal(i.cat));
 $('valtbl').innerHTML=`<table><tr><th>Barang</th><th>Kategori</th><th>Lokasi</th><th>Status</th><th>Aksi</th></tr>${vl.map(i=>`<tr><td>${i.title}</td><td>${i.cat}</td><td>${i.loc}</td><td>${i.status}</td><td><div class="row"><button class="btn sm" onclick="admEdit(${i.id})">Edit</button><button class="btn sm lime" onclick="markRet(${i.id});renderAdmin()">Kembalikan</button><button class="btn sm red" onclick="admDel(${i.id})">Hapus</button></div></td></tr>`).join('')}</table>`;
 $('inbox').innerHTML=cl.length?cl.map(c=>`<button class="btn ghost sm" style="margin:0 8px 8px 0" onclick="openChat(${c.id})">Chat: ${c.by} (${c.chat.length} pesan)</button>`).join(''):'<p>Belum ada chat.</p>'}
function appr(id,ok){const i=S.items.find(x=>x.id===id);if(ok){addLog(i,'Laporan disetujui admin');i.ok=1;toast('Laporan disetujui dan tampil di katalog');fireAlarms(i)}else{S.items=S.items.filter(x=>x.id!==id);toast('Laporan ditolak, notifikasi terkirim ke pelapor')}renderAdmin();renderCards()}
function claimAct(id,ok){const c=S.claims.find(x=>x.id===id),i=S.items.find(x=>x.id===c.itemId);c.status=ok?'Disetujui':'Ditolak';if(ok){c.ticket=String(hash('tk'+id+c.by)%900000+100000);addLog(i,'Klaim disetujui, tiket ambil terbit');i.status='Siap diambil'}c.chat.push({me:0,t:ok?'Klaim disetujui. Tiket ambil sekali pakai: '+c.ticket+' (berlaku 24 jam). Tunjukkan di Posko Admin.':'Klaim ditolak karena bukti belum sesuai.'});
 toast(ok?'Klaim disetujui, tiket ambil terbit':'Klaim ditolak, notifikasi terkirim');renderAdmin();renderCards()}
function verTicket(){const v=$('tkin').value.trim(),c=S.claims.find(x=>x.ticket===v&&!x.used);if(!c){$('tkres').textContent='Tiket tidak valid atau sudah dipakai.';return}
 c.used=1;const i=S.items.find(x=>x.id===c.itemId);addLog(i,'Tiket diverifikasi, barang diserahkan');i.status='Dikembalikan';giveKarma(i);$('tkres').textContent='';$('tkin').value='';toast('Tiket valid. Barang diserahkan.');renderAdmin();renderCards()}
function handover(id){const c=S.claims.find(x=>x.id===id),i=S.items.find(x=>x.id===c.itemId);
 printHTML(`<h1 style="font:400 36px Georgia">Bukti Serah Terima Barang</h1><p>LacakU · Posko Admin UNU Yogyakarta</p><hr><p>Barang: <b>${i.title}</b> (${i.cat})<br>Diserahkan kepada: <b>${c.by}</b><br>Tanggal: ${today}</p><br><br><p>Petugas: ____________ &nbsp;&nbsp;&nbsp; Penerima: ____________</p>`)}
function admEdit(id){const i=S.items.find(x=>x.id===id),t=prompt('Ubah judul:',i.title);if(t&&t.trim()){i.title=t.trim();renderAdmin();renderCards()}}
function admDel(id){if(confirm('Hapus data barang berharga ini?')){S.items=S.items.filter(x=>x.id!==id);renderAdmin();renderCards()}}
function adminAdd(){const t=prompt('Nama barang berharga:');if(!t)return;S.items.push({id:S.nid++,title:t,type:'temu',cat:'Dompet',loc:'Posko',date:today,desc:'Diinput petugas posko.',status:'Ditemukan',owner:'admin@unu-jogja.ac.id',ok:1,q:'Sebutkan ciri khusus barang.',a:'x'});renderAdmin();renderCards()}
/* MASKOT CALLOUT */
const DEMO=[
 ()=>`<b>Lapor real-time.</b> Pilih foto, lokasi, dan tanggal. Tanggal besok tidak bisa dipilih. <br><button class="btn lime sm" style="margin-top:8px" onclick="go('lapor')">Coba buat laporan</button>`,
 ()=>`<b>Smart auto-match.</b> Ketik "Tumbler" di form lapor, dan laporan temuan yang mirip langsung muncul.<br>Cocok sekarang: ${S.items.filter(i=>i.cat==='Tumbler').map(i=>i.title).join(', ')}.`,
 ()=>`<b>Blind-verification.</b> Foto barang berharga diburamkan. Untuk klaim, kamu menjawab pertanyaan rahasia, misalnya "Apa warna tali gantungan kunci?", lalu chat dengan admin terbuka.`,
 ()=>`<b>Posko aman admin.</b> ${S.items.filter(i=>isVal(i.cat)&&i.ok).length} barang berharga sedang diamankan. Pengguna biasa hanya bisa mengajukan klaim, hanya petugas yang bisa mengubah datanya.`];
document.querySelectorAll('.co').forEach(b=>{const f=()=>{document.querySelectorAll('.co').forEach(x=>x.classList.remove('on'));b.classList.add('on');$('demo').innerHTML=DEMO[b.dataset.k]();const o=$('owl');o.classList.remove('happy','alert');o.classList.add(b.dataset.k%2?'alert':'happy')};b.onclick=f;b.onmouseenter=f});
/* TUR */
const TOUR=[['#q','Ketik nama barang di sini. Hasilnya langsung tersaring.'],['#zones','Pilih zona kampus untuk melihat jumlah barang di tiap titik.'],['.nav-lapor','Tekan Lapor untuk membuat laporan kehilangan atau penemuan.'],['#cards','Buka kartu barang, lalu tekan Klaim dan jawab kuis rahasia untuk mengambilnya.']];
let ti=-1;
function startTour(){go('home');ti=-1;$('gb').classList.add('on');tourNext()}
function tourNext(){document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));ti++;if(ti>=TOUR.length){endTour();toast('Tur selesai');return}
 const s=TOUR[ti];const el=s[0]==='.nav-lapor'?[...document.querySelectorAll('[data-v=lapor]')].find(e=>e.offsetParent):document.querySelector(s[0]);el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.add('hl');
 $('gt').innerHTML=`<b>Langkah ${ti+1} dari ${TOUR.length}.</b><br>${s[1]}`;$('gn').textContent=ti===TOUR.length-1?'Selesai':'Lanjut'}
function endTour(){document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));$('gb').classList.remove('on')}
$('gt').textContent='';renderCards();renderRoute();fillAlarmCats();renderAlarms();addEventListener('scroll',()=>$('pill').classList.toggle('sm',scrollY>40),{passive:true});
