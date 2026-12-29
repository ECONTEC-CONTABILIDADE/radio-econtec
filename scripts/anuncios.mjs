// Copia para o site (clientes.json) a última lista de anúncios publicada e assinada pelo administrador.
import fs from 'node:fs';
// Correio da rádio (29/12): o ntfy.sh bloqueou envios feitos por sites; o site usa estes dois servidores (os mesmos do index.html). Junta os dois em ordem de hora.
const NT=['https://ntfy.envs.net/','https://ntfy.adminforge.de/'];
const ntLe=async(top,desde='12h')=>{const T=await Promise.all(NT.map(h=>fetch(h+top+'/json?poll=1&since='+desde,{signal:AbortSignal.timeout(15000)}).then(r=>r.ok?r.text():'').catch(()=>'')));const L=[];for(const ln of T.join('\n').split('\n')){if(!ln.trim())continue;try{L.push([JSON.parse(ln).time||0,ln])}catch{}}return L.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('\n')};
// Fala natural: palavras TODAS EM MAIÚSCULAS viram Primeira Maiúscula (senão a voz soletra)
const falaNatural=s=>String(s).replace(/[\p{L}]{2,}/gu,w=>w===w.toUpperCase()?w[0]+w.slice(1).toLowerCase():w);
// Nome do escritório escrito como se fala (a voz soletrava ECONTEC)
const pronuncia=s=>String(s).replace(/\becontec\b/gi,'Econtéc');
// telefones falados em grupos (regra 24/11): (64) 9 8419-2320 → sessenta e quatro, novecentos e oitenta e quatro, dezenove, vinte e três, vinte
const U=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','catorze','quinze','dezesseis','dezessete','dezoito','dezenove'],D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'],C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
const ext=n=>{if(n<20)return U[n];if(n<100)return D[Math.floor(n/10)]+(n%10?' e '+U[n%10]:'');if(n===100)return 'cem';return C[Math.floor(n/100)]+(n%100?' e '+ext(n%100):'')};
const grupo=g=>g[0]==='0'?g.split('').map(x=>U[+x]).join(' '):ext(+g);
const dig=g=>g.split('').map(x=>U[+x]).join(' '),par=g=>g[0]==='0'?dig(g):ext(+g);
// regra 25/11 (3ª, do usuário): (64) 9 8419-2320 → "sessenta e quatro, nove, oito quatro dezenove, vinte e três vinte"; fixo 3651-1234 → "três seis cinquenta e um, doze trinta e quatro"
const falaFone=s=>String(s).replace(/(?:\+?55\s*)?(?:\(\s*(\d{2})\s*\)\s*|\b(\d{2})[\s.-]*)?(9[\s.]?\d{4}|\d{4})[\s.-]?(\d{4})\b/g,(m,a,b,p1,p2)=>{const ddd=a||b,n=(p1+p2).replace(/\D/g,'');if(n.length<8||(!ddd&&!/[-\s.]/.test(m)))return m;const cel=n.length===9,b1=n.slice(cel?1:0,-4),b2=n.slice(-4);return (ddd?grupo(ddd)+', ':'')+(cel?'nove, ':'')+dig(b1.slice(0,2))+' '+par(b1.slice(2))+', '+par(b2.slice(0,2))+' '+par(b2.slice(2))});
const tituloNome=s=>String(s).toLowerCase().replace(/[\p{L}]+/gu,(w,i)=>/^(de|da|do|das|dos|e)$/.test(w)&&i>0?w:w[0].toUpperCase()+w.slice(1));
// Datas especiais (21/12): mensagem do dia na voz da Francisca. hoje = 'AAAA-MM-DD' (horário de Brasília)
const pascoa=a=>{const b=a%19,c=Math.floor(a/100),d=a%100,e=Math.floor(c/4),f=c%4,g=Math.floor((c+8)/25),h=Math.floor((c-g+1)/3),i=(19*b+c-e-h+15)%30,k=Math.floor(d/4),l=d%4,m=(32+2*f+2*k-i-l)%7,n=Math.floor((b+11*i+22*m)/451),mes=Math.floor((i+m-7*n+114)/31),dia=((i+m-7*n+114)%31)+1;return Date.UTC(a,mes-1,dia)};
const domingo=(a,mes,n)=>{const p=new Date(Date.UTC(a,mes-1,1)).getUTCDay();return Date.UTC(a,mes-1,1+((7-p)%7)+7*(n-1))};
function dataEspecial(hoje){const a=+hoje.slice(0,4),md=hoje.slice(5),t=Date.parse(hoje+'T00:00:00Z'),P=pascoa(a),dd=x=>Math.round((t-x)/864e5);
 const fim=' Um abraço da ECONTEC Contabilidade e de toda a Rádio ECONTEC!';
 if(dd(P)===0)return 'Hoje é domingo de Páscoa! Que a alegria da ressurreição encha a sua casa de paz, esperança e união. Feliz Páscoa para você e para toda a sua família!'+fim;
 if(dd(P)===-2)return 'Hoje é Sexta-feira Santa, dia de silêncio, oração e reflexão. Que este dia renove a fé e a esperança no coração de cada família.'+fim;
 if(dd(P)===-47)return 'Hoje é terça-feira de Carnaval! Se for curtir, aproveite com alegria e responsabilidade: beba água, não dirija depois de beber e cuide de quem você ama.'+fim;
 if(dd(P)===60)return 'Hoje é dia de Corpus Christi, dia de fé e devoção. Que Deus abençoe cada lar que escuta a nossa rádio.'+fim;
 if(t===domingo(a,5,2))return 'Hoje é Dia das Mães! A ECONTEC Contabilidade deseja um feliz dia para todas as mães, que cuidam, ensinam e amam sem medir esforço. Mãe, obrigado por tudo! Dê um abraço bem apertado na sua mãe hoje e, se ela já partiu, guarde no coração o amor que ela deixou.'+fim;
 if(t===domingo(a,8,2))return 'Hoje é Dia dos Pais! A ECONTEC Contabilidade deseja um feliz dia para todos os pais, que trabalham, protegem e ensinam com o exemplo. Pai, obrigado por tudo! Aproveite o dia com quem você ama.'+fim;
 const F={'01-01':'Feliz Ano Novo, Itarumã! Que este ano novo chegue com saúde, paz, trabalho e muitas conquistas para você, para a sua família e para a sua empresa.',
  '03-08':'Hoje é o Dia Internacional da Mulher! A ECONTEC Contabilidade homenageia todas as mulheres: mães, trabalhadoras, empreendedoras e guerreiras do dia a dia. Feliz dia, mulheres!',
  '04-21':'Hoje é feriado de Tiradentes, herói da nossa independência. Bom descanso para você e para a sua família!',
  '05-01':'Hoje é o Dia do Trabalhador! A ECONTEC Contabilidade agradece a cada pessoa que, com o seu trabalho, faz Itarumã crescer. Feliz dia do trabalhador!',
  '06-12':'Hoje é Dia dos Namorados! Um dia para celebrar o amor e o carinho. Aproveite para dizer a quem você ama o quanto essa pessoa é especial.',
  '06-24':'Hoje é dia de São João! Arraiá bom é com fogueira, quentão, pamonha e muita alegria. Viva São João!',
  '07-21':'Hoje é aniversário de Itarumã! Parabéns à nossa cidade, à nossa gente trabalhadora e a todos que fazem de Itarumã um lugar tão especial para viver. A ECONTEC Contabilidade tem orgulho de crescer junto com você!',
  '09-07':'Hoje é Sete de Setembro, Dia da Independência do Brasil! Viva o Brasil e viva o povo brasileiro!',
  '09-15':'Hoje é o Dia do Cliente! A ECONTEC Contabilidade agradece a cada cliente pela confiança. Sem vocês, nada disso seria possível. Muito obrigado!',
  '09-22':'Hoje é o Dia do Contador! Parabéns a todos os profissionais da contabilidade, que cuidam das contas, dos impostos e do futuro das empresas e das famílias. A ECONTEC Contabilidade tem orgulho dessa profissão!',
  '10-01':'Hoje é o Dia Nacional da Pessoa Idosa! Uma homenagem a quem tem tanta história e sabedoria para ensinar. Dê um abraço, faça uma visita, ligue para quem você ama.',
  '10-12':'Hoje é dia de Nossa Senhora Aparecida, padroeira do Brasil, e Dia das Crianças! Que a nossa padroeira abençoe todas as famílias, e que toda criança tenha muito carinho, saúde e alegria. Feliz dia das crianças!',
  '10-15':'Hoje é o Dia do Professor! Obrigado a todos os professores, que ensinam com paciência e dedicação. Feliz dia, professores!',
  '11-02':'Hoje é dia de Finados, dia de lembrar com carinho e saudade de quem já partiu. Um abraço a todas as famílias de Itarumã.',
  '11-15':'Hoje é feriado da Proclamação da República. Bom descanso para você e para a sua família!',
  '11-20':'Hoje é o Dia da Consciência Negra, feriado nacional. Um dia para valorizar a história, a cultura e a luta do povo negro, que ajudou a construir o nosso Brasil.',
  '12-24':'Hoje é véspera de Natal! Que a ceia desta noite seja cheia de amor, união e gratidão.',
  '12-25':'Feliz Natal, Itarumã! Que o nascimento de Jesus traga paz, amor e esperança para todos os lares.',
  '12-31':'Hoje é o último dia do ano! Obrigado por estar com a Rádio ECONTEC. Que o ano que vem seja cheio de saúde, paz e conquistas. Boas festas!'};
 if(a<2027&&['12-24','12-25','12-31'].includes(md))return null; /* 2026: já tem a Mensagem de Natal */
 return F[md]?F[md]+fim:null}
const TOP='radio-econtec-anuncios-q7k2m9x4';
// resposta do contador que vira Momento Informativo: o MESMO texto do index.html (respTxt)
const respTxt=r=>'Pergunta do ouvinte '+String(r.nome||'Ouvinte').trim()+': '+String(r.perg).trim().replace(/[?.!\s]*$/,'')+'? Resposta da ECONTEC: '+String(r.resp).trim();
const norm=c=>{const o={nome:String(c.nome||''),txt:String(c.txt||''),logo:String(c.logo||''),zap:String(c.zap||'').replace(/\D/g,''),audio:String(c.audio||'')};for(const k of ['ig','tt','mail','fb','site'])if(c[k])o[k]=String(c[k]).slice(0,80);if(/^[\w-]{11}$/.test(c.vid||'')){o.vid=c.vid;o.vdur=Math.max(10,Math.min(420,Math.round(+c.vdur||30)))}if(/^\d{2}\/\d{2}$/.test(c.aniv||'')){o.aniv=c.aniv;if(c.anivNome)o.anivNome=String(c.anivNome).slice(0,60)}if(c.cancelado)o.cancelado=true;return o};
let meta={ts:0};try{meta=JSON.parse(fs.readFileSync('clientes-meta.json','utf8'))}catch{}
const chaves=JSON.parse(fs.readFileSync('chaves-admin.json','utf8'));
const keys=await Promise.all(chaves.map(k=>crypto.subtle.importKey('jwk',{kty:'EC',crv:'P-256',x:k.x,y:k.y},{name:'ECDSA',namedCurve:'P-256'},false,['verify'])));
const txt=await ntLe(TOP);
let melhor=null;const erros=[];
for(const ln of txt.split('\n').reverse()){if(melhor)break; /* do mais novo para o mais antigo: basta o último válido */
 if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message')continue;
 let env=null;for(let tent=0;tent<4&&!env;tent++){try{if(m.attachment){const r=await fetch(m.attachment.url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw new Error('HTTP '+r.status);env=await r.json()}else env=JSON.parse(m.message)}catch(e){erros.push(m.id+': '+e.message);if(!m.attachment||/HTTP 40[34]|HTTP 410/.test(e.message))break;await new Promise(r=>setTimeout(r,3000*(tent+1)))}}if(!env)continue;
 try{let ok=false;for(const key of keys)if(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Buffer.from(env.s,'base64'),new TextEncoder().encode(env.p))){ok=true;break}if(!ok)continue;
  const o=JSON.parse(env.p);if(Array.isArray(o.lista)&&o.ts&&(!melhor||o.ts>melhor.ts))melhor=o}catch{}}
const agora=new Date().toISOString();
if(erros.length){console.log('anúncios: falhas ao baixar',erros.join(' | '));fs.writeFileSync('plantao-erros.json',JSON.stringify({quando:agora,erros:erros.slice(-10)})+'\n')}
if(melhor&&melhor.ts>(meta.ts||0)){
 fs.writeFileSync('clientes.json','[\n'+melhor.lista.map(c=>' '+JSON.stringify(norm(c))).join(',\n')+'\n]\n');
 if(melhor.cfg&&typeof melhor.cfg==='object'){const p=melhor.cfg.precos||{},t=(v,n)=>String(v||'').slice(0,n);
  fs.writeFileSync('config.json',JSON.stringify({ts:melhor.ts,precos:{Essencial:t(p.Essencial,40),Destaque:t(p.Destaque,40),Patrocinador:t(p.Patrocinador,40)},promo:t(melhor.cfg.promo,120),planosOn:!!melhor.cfg.planosOn,livre:melhor.cfg.livre==null||isNaN(+melhor.cfg.livre)?10:Math.max(0,Math.min(60,Math.round(+melhor.cfg.livre))),redes:Object.fromEntries(['instagram','facebook','youtube','tiktok','linkedin','site'].map(k=>[k,t((melhor.cfg.redes||{})[k],120)])),infoOn:melhor.cfg.infoOn!==false,autoOn:melhor.cfg.autoOn!==false,...(melhor.cfg.enq&&typeof melhor.cfg.enq==='object'&&melhor.cfg.enq.perg?{enq:{dia:t(melhor.cfg.enq.dia,10),perg:t(melhor.cfg.enq.perg,160),ops:(melhor.cfg.enq.ops||[]).map(x=>t(x,50).trim()).filter(Boolean).slice(0,3)}}:{}),resp:Array.isArray(melhor.cfg.resp)?melhor.cfg.resp.filter(r=>r&&r.resp).map(r=>({id:t(r.id,40),ts:+r.ts||0,nome:t(r.nome,40),perg:t(r.perg,300),resp:t(r.resp,500)})).slice(-40):[],recOff:Array.isArray(melhor.cfg.recOff)?melhor.cfg.recOff.map(x=>t(x,40)).filter(Boolean).slice(-200):[],...(Array.isArray(melhor.cfg.info)?{info:melhor.cfg.info.map(x=>t(x,600).trim()).filter(Boolean).slice(0,60)}:{})})+'\n')}
 meta={ts:melhor.ts,verificado:agora};fs.writeFileSync('clientes-meta.json',JSON.stringify(meta)+'\n');console.log('Anúncios atualizados',melhor.ts);
}else if(!meta.verificado||Date.now()-Date.parse(meta.verificado)>6*864e5){meta.verificado=agora;fs.writeFileSync('clientes-meta.json',JSON.stringify(meta)+'\n');console.log('Sem mudanças (registro semanal)')}
else console.log('Sem mudanças');

// Pedidos de música: guarda no site os pedidos do dia (o ntfy só guarda 12 horas)
{
 const FUSO=3*36e5,DIA=864e5;const t2=await ntLe('radio-econtec-pedidos-q7k2m9x4');
 const porDia={};
 for(const ln of t2.split('\n')){if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message')continue;let p;try{p=JSON.parse(m.message)}catch{continue}
  if(!p||!p.tr||!/^[\w-]{11}$/.test(p.tr.id)||typeof p.nome!=='string')continue;
  const ts=m.time*1000,dia=new Date(Math.floor((ts-FUSO)/DIA)*DIA).toISOString().slice(0,10);
  const para=typeof p.para==='string'?p.para.trim().replace(/\s+/g,' ').slice(0,40):'';
  (porDia[dia]=porDia[dia]||[]).push({id:m.id,ts,nome:p.nome.slice(0,40),...(para?{para}:{}),dur:+p.dur,tr:{id:p.tr.id,tipo:'yt',titulo:String(p.tr.titulo||'').slice(0,90),artista:String(p.tr.artista||'').slice(0,60),estilo:String(p.tr.estilo||'Pedido').slice(0,30),parecida:!!p.tr.parecida}})}
 fs.mkdirSync('pedidos',{recursive:true});
 for(const [dia,l] of Object.entries(porDia)){const f='pedidos/'+dia+'.json';let atual=[];try{atual=JSON.parse(fs.readFileSync(f,'utf8'))}catch{}
  const ids=new Set(atual.map(x=>x.id));const novos=l.filter(x=>!ids.has(x.id));if(novos.length){fs.writeFileSync(f,JSON.stringify(atual.concat(novos).sort((a,b)=>a.ts-b.ts))+'\n');console.log('pedidos',dia,novos.length)}}
 // apaga dias antigos (mais de 3 dias)
 for(const f of fs.readdirSync('pedidos'))if(Date.now()-Date.parse(f.slice(0,10))>3*DIA)fs.unlinkSync('pedidos/'+f);
}

// Homenagem do dia: às 22h toca 5 músicas do artista da música mais pedida do dia (pedidos até 21h; arquivo criado entre 21h e 21h57)
{
 const FUSO=3*36e5,DIA=864e5,agora=Date.now(),d=Math.floor((agora-FUSO)/DIA),dia=new Date(d*DIA).toISOString().slice(0,10);
 const corte=d*DIA+FUSO+21*36e5,limite=d*DIA+FUSO+21.95*36e5,arq='homenagem/'+dia+'.json';
 fs.mkdirSync('homenagem',{recursive:true});
 if(agora>=corte&&!fs.existsSync(arq)&&agora>=limite){fs.writeFileSync(arq,JSON.stringify({dia,artista:null,motivo:'fora do horário'})+'\n')}
 else if(agora>=corte&&!fs.existsSync(arq)){
  let peds=[];try{peds=JSON.parse(fs.readFileSync('pedidos/'+dia+'.json','utf8'))}catch{}
  peds=peds.filter(p=>p.ts<corte&&p.tr&&/^[\w-]{11}$/.test(p.tr.id));
  const cont={};for(const p of peds){const c=cont[p.tr.id]=cont[p.tr.id]||{n:0,ts:p.ts,tr:p.tr,dur:p.dur};c.n++}
  const top=Object.values(cont).sort((a,b)=>b.n-a.n||a.ts-b.ts)[0];
  if(top&&top.tr.artista){
   const KEY='AIzaSyDWt1w5AGxofkcmeDSNR05YOmXIPq0kUT4',H={headers:{Referer:'https://econtec-contabilidade.github.io/radio-econtec/'}};
   const art=top.tr.artista.replace(/\s*(oficial|official|vevo|- topic)\s*$/i,'').trim();
   const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
   const faixas=[{id:top.tr.id,titulo:top.tr.titulo,artista:art,dur:top.dur,maisPedida:true,vezes:top.n}];
   try{
    const j=await (await fetch('https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=strict&videoCategoryId=10&regionCode=BR&maxResults=15&q='+encodeURIComponent(art)+'&key='+KEY,H)).json();
    const cand=(j.items||[]).filter(it=>it.id.videoId!==top.tr.id&&norm(it.snippet.title).includes(norm(art).split(' ')[0])&&!/sucessos|completo|album|álbum|playlist|cd |dvd|ao vivo em|live session|mix|medley|as melhores|top \d/i.test(it.snippet.title));
    const ids=cand.map(i=>i.id.videoId).slice(0,10);
    if(ids.length){const v=await (await fetch('https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id='+ids.join(',')+'&key='+KEY,H)).json();
     const durs={};for(const it of v.items||[]){const m=it.contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);durs[it.id]=(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)}
     for(const it of cand){if(faixas.length>=5)break;const dd=durs[it.id.videoId];if(!dd||dd<90||dd>420)continue;
      const t=it.snippet.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s*[\(\[][^\)\]]*(clipe|video|vídeo|official|oficial|lyric|letra|audio|áudio|visualizer)[^\)\]]*[\)\]]/gi,'').trim();const pp=t.split(/\s+[-–|]\s+/);
      faixas.push({id:it.id.videoId,titulo:(pp.length>1?pp.slice(1).join(' - '):t).slice(0,90),artista:art,dur:dd})}}
   }catch(e){console.log('youtube falhou',e.message)}
   // a mais pedida fecha a homenagem
   const ord=faixas.slice(1).concat(faixas[0]);
   fs.writeFileSync(arq,JSON.stringify({dia,artista:art,maisPedida:top.tr.titulo,vezes:top.n,faixas:ord})+'\n');console.log('homenagem',art,ord.length);
  }else{fs.writeFileSync(arq,JSON.stringify({dia,artista:null})+'\n');console.log('sem pedidos para homenagem')}
 }
 for(const f of fs.readdirSync('homenagem'))if(Date.now()-Date.parse(f.slice(0,10))>3*DIA)fs.unlinkSync('homenagem/'+f);
}

// Voz dos anúncios novos (sem gravação da Betina): voz neural feminina Francisca (Microsoft), MP3 fixo em v/a/
{
 const {execFileSync}=await import('node:child_process');
 const fnv=t=>{let h=0x811c9dc5;for(const ch of new TextEncoder().encode(t)){h^=ch;h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
 const AUDIO_CLI=['Padaria Pão Dourado','Auto Peças Avenida'];
 let mapa={};try{mapa=JSON.parse(fs.readFileSync('audios.json','utf8'))}catch{}
 let lista=[];try{lista=JSON.parse(fs.readFileSync('clientes.json','utf8'))}catch{}
 fs.mkdirSync('v/a',{recursive:true});let mudou=false;
 for(const c of lista){
  if(c.cancelado||c.audio||AUDIO_CLI.includes(c.nome)||(c.nome==='ECONTEC Contabilidade'&&c.logo==='img/logo-econtec.png')||!c.txt)continue;
  const k=fnv(c.nome+'|'+c.txt),f='v/a/'+k+'.mp3';
  const vq=falaFone(c.txt)!==c.txt?6:4; /* só regrava o que tem telefone */
  if(mapa[k]&&mapa[k].v>=vq&&fs.existsSync(f))continue;
  const txt=falaFone(pronuncia(falaNatural(c.txt))).replace(/([!?.])\1+/g,'$1').replace(/\s+/g,' ').trim();
  try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',txt,'--write-media',f],{stdio:'pipe',timeout:60000});
   const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
   mapa[k]={url:f+'?'+vq,dur:Math.round(bytes*8/48000*10)/10,voz:'francisca',v:vq};mudou=true;console.log('voz gerada',c.nome,mapa[k].dur+'s')}
  catch(e){console.log('voz falhou',c.nome,e.message)}
 }
 // oferecimento da hora certa por cliente (regra 25/11): "Hora certa, com oferecimento de JF Soluções Financeiras!" (Francisca)
 fs.mkdirSync('v/ho',{recursive:true});
 for(const c of lista){
  if(c.cancelado||!c.nome||/econtec/i.test(c.nome))continue;
  const k=fnv(c.nome.trim().toLowerCase()),f='v/ho/'+k+'.mp3';
  if(mapa['ho:'+k]&&fs.existsSync(f))continue;
  const txt=pronuncia(falaNatural(`Hora certa, com oferecimento de ${c.nome.trim()}!`));
  try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',txt,'--write-media',f],{stdio:'pipe',timeout:60000});
   const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
   mapa['ho:'+k]={url:f+'?1',dur:Math.round(bytes*8/48000*10)/10,voz:'francisca'};mudou=true;console.log('oferecimento gerado',c.nome,mapa['ho:'+k].dur+'s')}
  catch(e){console.log('oferecimento falhou',c.nome,e.message)}
 }
 // testes de voz (Claude): tts-teste.json = ["texto", ...] → v/teste/N.mp3, depois apaga o pedido
 if(fs.existsSync('tts-teste.json')){let L=[];try{L=JSON.parse(fs.readFileSync('tts-teste.json','utf8'))}catch{}fs.mkdirSync('v/teste',{recursive:true});
  L.slice(0,10).forEach((t,n)=>{try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',String(t),'--write-media','v/teste/'+n+'.mp3'],{stdio:'pipe',timeout:60000})}catch(e){console.log('teste falhou',n)}});fs.unlinkSync('tts-teste.json');console.log('testes de voz',L.length)}
 // anúncio fixo do escritório na voz Francisca, telefone falado em grupos (Betina sem créditos até ~13/12)
 if(!fs.existsSync('v/anuncio-econtec-f3.mp3')){
  const tb=falaFone(pronuncia('ECONTEC Contabilidade! Imposto, folha de pagamento, abertura de empresa: a gente resolve pra você! Chama a ECONTEC no WhatsApp: (64) 9 8419-2320. ECONTEC Contabilidade: sua empresa em dia, você tranquilo!'));
  try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',tb,'--write-media','v/anuncio-econtec-f3.mp3'],{stdio:'pipe',timeout:60000});
   const bytes=fs.statSync('v/anuncio-econtec-f3.mp3').size;if(bytes<2000)throw new Error('áudio vazio');console.log('anúncio base gerado',Math.round(bytes*8/48000*10)/10+'s')}
  catch(e){console.log('anúncio base falhou',e.message);try{fs.unlinkSync('v/anuncio-econtec-f3.mp3')}catch{}}
 }
 // Momento Informativo ECONTEC (pedido 26/11): abertura fixa + informativo + convite; voz Francisca; lista do admin (config.json) ou a padrão (informativos.json)
 // Alimentação automática (pedido 26/11): prazos do mês (calendário), 2 informativos novos por semana (banco com data de liberação) e notícias oficiais da Receita Federal sobre assuntos do contribuinte (até 7 dias)
 {let A={ts:0,noticias:[]};try{A=JSON.parse(fs.readFileSync('informativos-auto.json','utf8'))}catch{}let FO={calendario:[],banco:[]};try{FO=JSON.parse(fs.readFileSync('informativos-auto-fontes.json','utf8'))}catch{}
  const hoje=new Date(Date.now()-3*36e5).toISOString().slice(0,10),md=hoje.slice(5);
  const cal=FO.calendario.filter(c=>c.de<=c.ate?(md>=c.de&&md<=c.ate):(md>=c.de||md<=c.ate)).map(c=>c.t),ban=FO.banco.filter(b=>b.desde<=hoje).map(b=>b.t);
  let not=A.noticias||[];
  if(Date.now()-(A.ts||0)>60*6e4){try{const ent=t=>t.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#\d+;|&\w+;/g,' ');let itens=[];
   try{const x=await (await fetch('https://www.gov.br/receitafederal/pt-br/assuntos/noticias/ultimas-noticias/RSS',{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Mozilla/5.0 RadioECONTEC'}})).text();
    for(const it of x.match(/<item [\s\S]*?<\/item>/g)||[])itens.push({ti:ent((it.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||''),dt:((it.match(/<dc:date>([^<]+)/)||[])[1]||'').slice(0,10)})}catch(e){console.log('RSS da Receita falhou',e.message)}
   /* reserva: as mesmas notícias do site da Receita (gov.br), pelo Google Notícias */
   if(!itens.length){const x=await (await fetch('https://news.google.com/rss/search?q=site:gov.br/receitafederal&hl=pt-BR&gl=BR&ceid=BR:pt-419',{signal:AbortSignal.timeout(20000)})).text();
    for(const it of x.match(/<item>[\s\S]*?<\/item>/g)||[]){const pd=Date.parse((it.match(/<pubDate>([^<]+)/)||[])[1]||'');if(!pd)continue;itens.push({ti:ent((it.match(/<title>([\s\S]*?)<\/title>/)||[])[1]||'').replace(/(\s+[—-]\s+(Receita Federal|Governo Federal|www\.gov\.br))+\s*$/,''),dt:new Date(pd-3*36e5).toISOString().slice(0,10)})}}
   const SIM=/simples nacional|\bmei\b|microempreendedor|restitui|imposto de renda|\birpf\b|declara[çc][ãa]o|prazo|reforma tribut|\bcbs\b|\bibs\b|parcelamento|regulariza|esocial|nota fiscal|contribuinte|dctf|carn[êe]-le[ãa]o|malha|pix|cpf|cnpj|tributa/i,NAO=/apreen|opera[çc][ãa]o|maconha|droga|pol[íi]cia|ouro|aduana|alf[âa]ndega|concurso|coletiva|perdimento|contrabando|pris[ãa]o|crime|fraude|arrecada|^programa\b|maiores contribuintes|lideran[çc]a|visita|\blive\b|webin[áa]rio|evento|semin[áa]rio|carrossel/i;
   const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];const nov=[];
   itens.sort((a,b)=>a.dt<b.dt?1:-1);for(const o of itens){const ti=o.ti.replace(/\s+/g,' ').trim(),dt=o.dt;if(nov.some(n=>n.ti===ti))continue;
    if(!ti||!dt||ti.length<35||ti.length>170||!SIM.test(ti)||NAO.test(ti)||/^comunicado/i.test(ti))continue;if((Date.parse(hoje)-Date.parse(dt))/864e5>7)continue;
    const t2=ti.replace(/\s*\([^)]*\)/g,'').replace(/\s+nest[ae]\s+(segunda|terça|quarta|quinta|sexta)(-feira)?|\s+neste\s+(sábado|domingo)|\s+(hoje|amanhã)\b/gi,'').replace(/[.!]+$/,'');
    nov.push({dt,ti,t:`Notícia publicada pela Receita Federal no dia ${+dt.slice(8)} de ${MES[+dt.slice(5,7)-1]}: ${t2}. Quer saber como isso afeta você? Procure a ECONTEC Contabilidade!`})}
   not=nov.slice(0,6);A.ts=Date.now()}catch(e){console.log('notícias da Receita falharam',e.message)}}
  not=not.filter(n=>(Date.parse(hoje)-Date.parse(n.dt))/864e5<=7);
  const lista=[...new Set([...cal,...ban,...not.map(n=>n.t)])];const novo={dia:hoje,lista,noticias:not};
  let antigo={};try{antigo=JSON.parse(fs.readFileSync('informativos-auto.json','utf8'))}catch{}
  if(JSON.stringify({dia:antigo.dia,lista:antigo.lista,noticias:antigo.noticias})!==JSON.stringify(novo)){fs.writeFileSync('informativos-auto.json',JSON.stringify(Object.assign(novo,{ts:A.ts||0}))+'\n');console.log('informativos automáticos',lista.length)}
  else if(A.ts!==antigo.ts){/* só o horário da consulta mudou: não grava (evita commit à toa) */}}
 {let cf={};try{cf=JSON.parse(fs.readFileSync('config.json','utf8'))}catch{}let L=Array.isArray(cf.info)?cf.info:[];if(!Array.isArray(cf.info))try{L=JSON.parse(fs.readFileSync('informativos.json','utf8'))}catch{}
  L=L.concat((cf.resp||[]).filter(r=>r&&r.resp&&Date.now()-r.ts<8*864e5).map(respTxt));
  if(cf.autoOn!==false)try{L=L.concat(JSON.parse(fs.readFileSync('informativos-auto.json','utf8')).lista||[])}catch{}
  fs.mkdirSync('v/inf',{recursive:true});let feitos=0;const usados=new Set();
  for(const x of L){const k=fnv(String(x).trim()),f='v/inf/'+k+'.mp3';usados.add(f);if(mapa['inf:'+k]&&fs.existsSync(f))continue;if(feitos>=8||process.uptime()>150)continue;
   const corpo=String(x).trim(),fim=/econtec/i.test(corpo)?'':' Procure a ECONTEC Contabilidade!';
   const txt=falaFone(pronuncia(falaNatural('Momento Informativo ECONTEC Contabilidade. Você está atento às mudanças? A ECONTEC te informa: '+corpo+fim))).replace(/\s+/g,' ');
   try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',txt,'--write-media',f],{stdio:'pipe',timeout:25000});const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
    mapa['inf:'+k]={url:f+'?1',dur:Math.round(bytes*8/48000*10)/10,voz:'francisca'};mudou=true;feitos++;console.log('informativo gerado',mapa['inf:'+k].dur+'s')}catch(e){console.log('informativo falhou',e.message);try{fs.unlinkSync(f)}catch{}feitos=99}}
  for(const k of Object.keys(mapa))if(k.startsWith('inf:')&&!usados.has(mapa[k].url.split('?')[0])){delete mapa[k];mudou=true}
  for(const f of fs.readdirSync('v/inf'))if(!usados.has('v/inf/'+f))fs.unlinkSync('v/inf/'+f)}
 if(mudou||!fs.existsSync('audios.json'))fs.writeFileSync('audios.json',JSON.stringify(mapa)+'\n');
}

// Cadastros enviados pelos clientes na página cadastro.html (o ntfy só guarda 12 horas): guarda em cadastros.json para o administrador
{
 const t3=await ntLe('radio-econtec-anuncios-q7k2m9x4-cadastro');
 let cad=[];try{cad=JSON.parse(fs.readFileSync('cadastros.json','utf8'))}catch{}
 const ids=new Set(cad.map(c=>c.id));const s=(v,n)=>String(v||'').slice(0,n);let novos=0;
 for(const ln of t3.split('\n')){if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message'||ids.has(m.id))continue;
  let p;try{p=m.attachment?await (await fetch(m.attachment.url)).json():JSON.parse(m.message)}catch{continue}
  if(!p||typeof p.nome!=='string'||!p.nome.trim())continue;
  const logo=typeof p.logo==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.logo)&&p.logo.length<120000?p.logo:'';
  cad.push({id:m.id,ts:m.time*1000,nome:s(p.nome,60),zap:s(String(p.zap||'').replace(/\D/g,''),15),mail:s(p.mail,80),ig:s(p.ig,60),tt:s(p.tt,60),desc:s(p.desc,220),video:s(p.video,200),quem:s(p.quem,50),txt:s(p.txt,400),logo});ids.add(m.id);novos++}
 cad=cad.filter(c=>Date.now()-c.ts<120*864e5).sort((a,b)=>a.ts-b.ts).slice(-300);
 if(novos){fs.writeFileSync('cadastros.json','[\n'+cad.map(c=>' '+JSON.stringify(c)).join(',\n')+'\n]\n');console.log('cadastros novos',novos)}
}

// nome limpo (sem emoji) e "Para Fulano" escrito no nome vira oferecimento — igual ao index.html
const limpaN=s=>String(s||'').replace(/[^\p{L}\p{N} ,'.!?-]/gu,' ').trim().replace(/\s+/g,' ');
const quemPara=p=>{let nome=limpaN(p.nome),para=limpaN(p.para);const m=!para&&nome.match(/^(?:para|pra)\s+(.+)$/i);if(m){para=m[1];nome='Ouvinte'}if(!nome)nome='Ouvinte';return {nome,para}};
// Nome do ouvinte na voz da locutora (Francisca): "Esse pedido é do ouvinte especial Maria!" gerado sozinho quando chega o pedido
{
 const {execFileSync}=await import('node:child_process');
 const fnv=t=>{let h=0x811c9dc5;for(const ch of new TextEncoder().encode(t)){h^=ch;h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
 let mapa={};try{mapa=JSON.parse(fs.readFileSync('nomes-voz.json','utf8'))}catch{}
 fs.mkdirSync('v/pn',{recursive:true});let mudou=false;const agora=Date.now();
 let peds=[];for(const f of fs.existsSync('pedidos')?fs.readdirSync('pedidos'):[]){try{peds=peds.concat(JSON.parse(fs.readFileSync('pedidos/'+f,'utf8')))}catch{}}
 for(const p of peds){
  if(!p||agora-p.ts>6*36e5)continue;const {nome,para}=quemPara(p);
  const OK=/^[\p{L}][\p{L}\p{N} ,'.!?-]{0,59}$/u;
  if(para&&!OK.test(para))continue;
  if(!nome||(!para&&/^ouvinte$/i.test(nome))||!OK.test(nome))continue;const dito=pronuncia(tituloNome(nome.replace(/[!?.,\s]+$/,''))),ditoP=para?pronuncia(tituloNome(para.replace(/[!?.,\s]+$/,''))):'';
  const par=p.tr&&p.tr.parecida?1:0,k=fnv(nome.toLowerCase()+'|'+par+(para?'|'+para.toLowerCase():'')),f='v/pn/'+k+'.mp3';
  if(mapa[k]&&mapa[k].v===3&&fs.existsSync(f))continue;
  const semNome=/^ouvinte$/i.test(nome),resto=par?'Não encontramos exatamente a música pedida, então separamos uma bem parecida, aqui na Rádio Econtéc.':'Fique agora com essa música, aqui na Rádio Econtéc.';
  const txt=para?(semNome?`Essa música vai oferecida com muito carinho para ${ditoP}! ${resto}`:`Esse pedido é do ouvinte especial ${dito}, que oferece essa música com muito carinho para ${ditoP}! ${resto}`):par?`Esse pedido é do ouvinte especial ${dito}! Não encontramos exatamente a música que você pediu, então separamos uma bem parecida pra você, aqui na Rádio Econtéc.`:`Esse pedido é do ouvinte especial ${dito}! Muito obrigada pelo carinho. Fique agora com a sua música, aqui na Rádio Econtéc.`;
  try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',txt,'--write-media',f],{stdio:'pipe',timeout:60000});
   const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
   mapa[k]={url:f+'?3',dur:Math.round(bytes*8/48000*10)/10,v:3};mudou=true;console.log('nome gerado',nome,mapa[k].dur+'s')}
  catch(e){console.log('nome falhou',nome,e.message)}
 }
 if(mudou||!fs.existsSync('nomes-voz.json'))fs.writeFileSync('nomes-voz.json',JSON.stringify(mapa)+'\n');
}

// Horários especiais (pedido 25/11): 6h oração da manhã + Pai Nosso, 18h agradecimento + Pai Nosso. (Hora da Piada tirada em 21/12, pedido do usuário.)
// Voz MASCULINA grave (Antonio, Microsoft neural). Textos em especiais.json.
{
 const {execFileSync}=await import('node:child_process');
 const fnv=t=>{let h=0x811c9dc5;for(const ch of new TextEncoder().encode(t)){h^=ch;h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
 const VOZ='pt-BR-AntonioNeural',REZA=['--rate=-12%','--pitch=-10Hz'];
 let E={};try{E=JSON.parse(fs.readFileSync('especiais.json','utf8'))}catch{}
 let M={};try{M=JSON.parse(fs.readFileSync('especiais-voz.json','utf8'))._m||{}}catch{}
 fs.mkdirSync('v/es',{recursive:true});const t0=Date.now();let mudou=false,feitos=0,falhas=0,ultErro='';
 console.log('especiais: início aos',Math.round(process.uptime()),'s');const usados=new Set();
 const salvaM=()=>{let j={};try{j=JSON.parse(fs.readFileSync('especiais-voz.json','utf8'))}catch{}j._m=M;fs.writeFileSync('especiais-voz.json',JSON.stringify(j)+'\n')};
 const gera=(txt,op)=>{const k=fnv(VOZ+op.join('')+'|'+txt),f='v/es/'+k+'.mp3';usados.add(f);if(M[k]&&fs.existsSync(f))return;
  if(fs.existsSync(f)&&fs.statSync(f).size>2000){M[k]={url:f+'?1',dur:Math.round(fs.statSync(f).size*8/48000*10)/10};mudou=true;salvaM();return}
  if(Date.now()-t0>100000||process.uptime()>200||feitos>=25||falhas>=2)return;
  try{execFileSync('edge-tts',['--voice',VOZ,...op,'--text',pronuncia(falaNatural(txt)),'--write-media',f],{stdio:'pipe',timeout:25000});const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
   M[k]={url:f+'?1',dur:Math.round(bytes*8/48000*10)/10};mudou=true;feitos++;salvaM()}catch(e){falhas++;ultErro=String(e.message).slice(0,200);console.log('especial falhou',e.message);try{fs.unlinkSync(f)}catch{}}};
 const lista=(L,op)=>(Array.isArray(L)?L:[L]).forEach(x=>gera(x,op));
 for(const c of ['manhaAbre','manha','paiNosso','manhaFecha','tardeAbre','tarde','tardeFecha'])lista(E[c]||[],REZA);
 // o site lê só especiais-voz.json: cada lista na mesma ordem de especiais.json, null = ainda gerando
 const ach=(txt,op)=>M[fnv(VOZ+op.join('')+'|'+txt)]||null;
 const S={v:1,...(ultErro?{erro:ultErro}:{})};for(const c of ['manhaAbre','manha','manhaFecha','tardeAbre','tarde','tardeFecha'])S[c]=(E[c]||[]).map(x=>ach(x,REZA));S.paiNosso=E.paiNosso?ach(E.paiNosso,REZA):null;
 const keep={};for(const [k,x] of Object.entries(M))if(usados.has(x.url.split('?')[0]))keep[k]=x;
 for(const f of fs.readdirSync('v/es'))if(!usados.has('v/es/'+f)){fs.unlinkSync('v/es/'+f);mudou=true}
 let antigo='';try{antigo=fs.readFileSync('especiais-voz.json','utf8')}catch{}
 const novo=JSON.stringify(Object.assign({},S,{_m:keep}))+'\n';if(novo!==antigo){fs.writeFileSync('especiais-voz.json',novo);console.log('especiais: gerados',feitos)}
}

// Recados dos ouvintes (28/11): chegam pelo ntfy, passam pelo mesmo filtro do site e viram áudio na voz da Francisca (recados.json).
// O site coloca cada recado logo depois de uma música, 4 minutos depois de ficar pronto (tempo de o site publicar).
{
 const {execFileSync}=await import('node:child_process');
 const html=fs.readFileSync('index.html','utf8'),arr=n=>{const m=html.match(new RegExp('const '+n+'=(\\[[^\\]]*\\])'));try{return JSON.parse(m[1].replace(/'/g,'"'))}catch{return[]}};
 const BLOQ=arr('BLOQ'),EXATAS=arr('EXATAS'),nrm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const ofensivo=t=>{const w=nrm(t).split(/[^a-z0-9]+/).filter(Boolean),full=' '+w.join(' ')+' ';return BLOQ.some(b=>b.includes(' ')?full.includes(' '+b):w.some(x=>x.startsWith(b)))||w.some(x=>EXATAS.includes(x))};
 let R={v:1,lista:[]};try{R=JSON.parse(fs.readFileSync('recados.json','utf8'))}catch{}
 let off=[];try{off=JSON.parse(fs.readFileSync('config.json','utf8')).recOff||[]}catch{}
 const ids=new Set(R.lista.map(r=>r.id));let mudou=false,feitos=0;const agoraR=Date.now(),FUSO=3*36e5,DIA=864e5,diaDe=ts=>Math.floor((ts-FUSO)/DIA);
 try{const t=await ntLe('radio-econtec-recados-q7k2m9x4');
  for(const ln of t.split('\n')){if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message'||ids.has(m.id))continue;ids.add(m.id);
   let p;try{p=JSON.parse(m.message)}catch{continue}
   const nome=limpaN(p.nome).slice(0,40),para=limpaN(p.para).slice(0,40),txt=String(p.txt||'').replace(/\s+/g,' ').trim().slice(0,200);
   if(!nome||txt.length<5||ofensivo(nome+' '+para+' '+txt)||/https?:|www\.|\.com\b/i.test(txt))continue;
   const hoje=R.lista.filter(r=>diaDe(r.ts)===diaDe(m.time*1000));
   if(hoje.length>=60||hoje.filter(r=>r.nome.toLowerCase()===nome.toLowerCase()).length>=3)continue; /* limite: 3 por pessoa e 60 por dia */
   R.lista.push({id:m.id,ts:m.time*1000,nome,...(para?{para}:{}),txt});mudou=true}}catch(e){console.log('recados ntfy falhou',e.message)}
 fs.mkdirSync('v/rec',{recursive:true});
 for(const r of R.lista){if(r.url||off.includes(r.id)||agoraR-r.ts>6*36e5)continue;if(feitos>=6||process.uptime()>200)break;
  const dito=pronuncia(tituloNome(r.nome)),ditoP=r.para?pronuncia(tituloNome(r.para)):'',corpo=pronuncia(falaNatural(r.txt)).replace(/[.!\s]*$/,'');
  const fala=falaFone((r.para?`Recado do ouvinte especial ${dito} para ${ditoP}: `:`Recado do ouvinte especial ${dito}: `)+corpo+'. Recado lido aqui na Rádio Econtéc!');
  const f='v/rec/'+r.id.replace(/[^\w-]/g,'')+'.mp3';
  try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',fala,'--write-media',f],{stdio:'pipe',timeout:25000});const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
   r.url=f+'?1';r.dur=Math.round(bytes*8/48000*10)/10;r.pronto=Date.now();mudou=true;feitos++;console.log('recado gravado',r.nome,r.dur+'s')}catch(e){console.log('recado falhou',e.message);try{fs.unlinkSync(f)}catch{}}}
 const antes=R.lista.length;R.lista=R.lista.filter(r=>agoraR-r.ts<2*DIA);if(R.lista.length!==antes)mudou=true;
 const usados=new Set(R.lista.filter(r=>r.url).map(r=>r.url.split('?')[0]));for(const f of fs.readdirSync('v/rec'))if(!usados.has('v/rec/'+f))fs.unlinkSync('v/rec/'+f);
 if(mudou||!fs.existsSync('recados.json')){fs.writeFileSync('recados.json',JSON.stringify(R)+'\n');console.log('recados',R.lista.length)}
}

// Interatividade (28/11): enquete do dia, música do dia votada (toca às 17h30), aniversariantes dos clientes e perguntas ao contador.
// interativo.json guarda os 2 últimos dias; votos/AAAA-MM-DD.json guarda os votos (o ntfy só guarda 12 horas).
{
 const {execFileSync}=await import('node:child_process');
 const FUSO=3*36e5,DIA=864e5,agoraI=Date.now(),d=Math.floor((agoraI-FUSO)/DIA),dia=x=>new Date(x*DIA).toISOString().slice(0,10),hoje=dia(d),ini=d*DIA+FUSO,hora=(agoraI-ini)/36e5;
 const FECHA=16.5; /* votação até 16h30 */
 let I={dias:{}};try{I=JSON.parse(fs.readFileSync('interativo.json','utf8'))}catch{}I.dias=I.dias||{};const antes=JSON.stringify(I);
 let cf={};try{cf=JSON.parse(fs.readFileSync('config.json','utf8'))}catch{}
 let banco=[];try{banco=JSON.parse(fs.readFileSync('enquetes.json','utf8'))}catch{}
 const rngI=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const fnv=t=>{let h=0x811c9dc5;for(const ch of new TextEncoder().encode(t)){h^=ch;h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')};
 // o dia de hoje: enquete (a do administrador, se marcou para hoje; senão do banco) + 3 músicas para votar
 let D=I.dias[hoje];
 const enqAdm=cf.enq&&cf.enq.dia===hoje&&cf.enq.perg&&(cf.enq.ops||[]).length>=2?{perg:cf.enq.perg,ops:cf.enq.ops,adm:1}:null;
 if(!D){const r=rngI(d*977+5);let enq=enqAdm;if(!enq&&banco.length){const e=banco[d%banco.length];enq={perg:e.perg,ops:e.ops}}
  let mus=[];try{const L=JSON.parse(fs.readFileSync('musicas.json','utf8')).lista.filter(x=>(!x[5]||x[5]<=d)&&x[4]>=120&&x[4]<=330);
   for(const est of ['Sertanejo','Pagode','Forró','MPB','Pop nacional','Samba'].sort(()=>r()-.5)){if(mus.length>=3)break;const ops=L.filter(x=>x[3]===est&&!mus.some(m=>m.artista===x[1]));if(ops.length){const x=ops[Math.floor(r()*ops.length)];mus.push({id:x[0],artista:x[1],titulo:x[2],dur:x[4]})}}}catch(e){console.log('música do dia falhou',e.message)}
  D=I.dias[hoje]={enq,mus,votos:{enq:[0,0,0],mus:[0,0,0]},aud:{}}}
 else if(enqAdm&&hora<9.8&&JSON.stringify(D.enq)!==JSON.stringify(enqAdm)){D.enq=enqAdm;D.votos.enq=[0,0,0];delete D.aud.chama;delete D.aud.resEnq}
 // votos
 fs.mkdirSync('votos',{recursive:true});const fv='votos/'+hoje+'.json';let V={enq:{},mus:{}};try{V=JSON.parse(fs.readFileSync(fv,'utf8'))}catch{}const vAntes=JSON.stringify(V);
 try{const t=await ntLe('radio-econtec-votos-q7k2m9x4');
  for(const ln of t.split('\n')){if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message')continue;const ts=m.time*1000;if(ts<ini||ts>ini+FECHA*36e5+60000)continue;
   let v;try{v=JSON.parse(m.message)}catch{continue}const ap=String(v.ap||'').replace(/[^\w]/g,'').slice(0,24),op=+v.op;if(v.dia!==hoje||!ap||!['enq','mus'].includes(v.q)||!(op>=0&&op<3))continue;
   const lim=v.q==='enq'?(D.enq?D.enq.ops.length:0):D.mus.length;if(op>=lim||V[v.q][ap]!=null)continue;V[v.q][ap]=op}}catch(e){console.log('votos ntfy falhou',e.message)}
 if(JSON.stringify(V)!==vAntes)fs.writeFileSync(fv,JSON.stringify(V)+'\n');
 for(const q of ['enq','mus']){const c=[0,0,0];for(const op of Object.values(V[q]))c[op]++;D.votos[q]=c}
 // aniversariantes do dia (cadastro do anúncio: aniversário DD/MM)
 let cli=[];try{cli=JSON.parse(fs.readFileSync('clientes.json','utf8'))}catch{}const ddmm=hoje.slice(8,10)+'/'+hoje.slice(5,7);
 D.aniv=cli.filter(c=>!c.cancelado&&c.aniv===ddmm).map(c=>({nome:c.anivNome||'',emp:c.nome}));
 // vozes (Francisca)
 const fala=t=>falaFone(pronuncia(falaNatural(t))).replace(/\s+/g,' ').trim();
 const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' ou '+a[a.length-1];
 const textos={};
 if(D.enq||D.mus.length)textos.chama=(D.enq?`Enquete do dia da Rádio ECONTEC! ${D.enq.perg.replace(/[?\s]*$/,'')}? Responda: ${lista(D.enq.ops)}. `:'')+(D.mus.length?`E escolha também a música do dia. ${D.mus.map((m,i)=>['Primeira','Segunda','Terceira'][i]+' opção: '+m.titulo+', de '+m.artista).join('. ')}. A mais votada toca às cinco e meia da tarde. `:'')+'É só votar no aplicativo da rádio, na tela Ouvir, até as quatro e meia da tarde!';
 const pct=(c,i)=>{const t=c.reduce((a,b)=>a+b,0);return t?Math.round(c[i]*100/t):0},venc=c=>c.indexOf(Math.max(...c));
 if(hora>=FECHA){const ce=D.votos.enq,cm=D.votos.mus,te=ce.reduce((a,b)=>a+b,0),tm=cm.reduce((a,b)=>a+b,0);
  if(D.enq&&te){const i=venc(ce);textos.resEnq=`Resultado da enquete de hoje da Rádio ECONTEC! A pergunta foi: ${D.enq.perg.replace(/[?\s]*$/,'')}? `+(ce.filter(x=>x===ce[i]).length>1?'Deu empate! ':`Ganhou: ${D.enq.ops[i]}, com ${pct(ce,i)} por cento dos votos. `)+'Obrigada a todos que votaram! Amanhã tem enquete nova.'}
  if(D.mus.length){const i=tm?venc(cm):0;D.musVenc=i;textos.musDia=tm?`Chegou a hora da música do dia, escolhida pelos ouvintes da Rádio ECONTEC! A mais votada foi: ${D.mus[i].titulo}, de ${D.mus[i].artista}. Aumenta o som!`:`Chegou a hora da música do dia da Rádio ECONTEC: ${D.mus[i].titulo}, de ${D.mus[i].artista}. Aumenta o som!`}}
 // Programação automática (21/12): dica do contador do dia (8h e 19h), datas especiais (7h, 11h, 14h e 20h) e previsão do tempo de Itarumã (7h e 12h).
 // O texto de cada um é guardado em D.fixo e gravado UMA vez por dia (não muda depois de tocar).
 D.fixo=D.fixo||{};
 {let dicas=[];try{dicas=JSON.parse(fs.readFileSync('dicas.json','utf8'))}catch{}
  if(dicas.length&&!D.fixo.dica)D.fixo.dica='Está começando a Dica do Contador do dia, aqui na Rádio ECONTEC! '+dicas[((d%dicas.length)+dicas.length)%dicas.length]+' Gostou da dica? Ficou com dúvida? Fale com a ECONTEC Contabilidade, aqui em Itarumã. Amanhã tem mais!';
  const dt=dataEspecial(hoje);if(dt&&!D.fixo.data)D.fixo.data=dt;
  const clima=async(k,de)=>{if(D.fixo[k]||hora<de||hora>de+3)return;try{
    const j=await (await fetch('https://api.open-meteo.com/v1/forecast?latitude=-18.769&longitude=-51.348&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode&hourly=precipitation_probability&timezone=America%2FSao_Paulo&forecast_days=1',{signal:AbortSignal.timeout(15000)})).json();
    const mx=Math.round(j.daily.temperature_2m_max[0]),mn=Math.round(j.daily.temperature_2m_min[0]),ch=+j.daily.precipitation_probability_max[0]||0,wc=+j.daily.weathercode[0];
    if(!(mx>-10&&mx<50))throw new Error('previsão estranha');
    const ceu=wc>=95?'com risco de trovoadas':wc>=61?'com chuva':wc>=51?'com garoa':wc>=45?'com neblina':wc>=3?'com céu nublado':wc>=1?'com sol entre nuvens':'com sol e céu limpo';
    const chuva=ch>=70?'A chance de chuva é alta, de '+ch+' por cento: leve o guarda-chuva!':ch>=40?'Pode chover: a chance é de '+ch+' por cento.':ch>=15?'A chance de chuva é pequena, de '+ch+' por cento.':'Não tem previsão de chuva.';
    const calor=mx>=34?' Vai fazer muito calor: beba bastante água!':mn<=14?' A noite vai ser fria: agasalhe-se!':'';
    D.fixo[k]=(k==='clima'?'Bom dia, Itarumã! ':'Boa tarde, Itarumã! ')+'Previsão do tempo para hoje, '+ceu+'. A temperatura máxima é de '+mx+' graus e a mínima de '+mn+' graus. '+chuva+calor+' Previsão do tempo com oferecimento da ECONTEC Contabilidade.'}catch(e){console.log('previsão do tempo falhou',e.message)}};
  await clima('clima',5);await clima('clima2',10);
  for(const [k,t] of Object.entries(D.fixo))textos[k]=t}
 if(D.aniv.length)textos.aniv='Hoje é dia de festa aqui na Rádio ECONTEC! A ECONTEC Contabilidade e todos os ouvintes desejam um feliz aniversário '+lista(D.aniv.map(a=>a.nome?'para '+a.nome+', de '+a.emp:'para a empresa '+a.emp)).replace(/ ou /,' e ')+'! Muita saúde, paz e sucesso. Parabéns!';
 fs.mkdirSync('v/int',{recursive:true});
 for(const [k,t] of Object.entries(textos)){const tx=fala(t),h=fnv(tx),f='v/int/'+h+'.mp3';if(D.aud[k]&&(D.aud[k].h===h||D.fixo[k])&&fs.existsSync(f))continue;if(process.uptime()>215)break;
  try{execFileSync('edge-tts',['--voice','pt-BR-FranciscaNeural','--rate=+4%','--text',tx,'--write-media',f],{stdio:'pipe',timeout:25000});const bytes=fs.statSync(f).size;if(bytes<2000)throw new Error('áudio vazio');
   /* o resultado só muda o que toca se ficar pronto antes da hora: depois disso fica como está */
   D.aud[k]={url:f+'?1',dur:Math.round(bytes*8/48000*10)/10,h,pr:Date.now()};console.log('interativo: voz',k,D.aud[k].dur+'s')}catch(e){console.log('interativo falhou',k,e.message);try{fs.unlinkSync(f)}catch{}}}
 for(const k of Object.keys(D.aud))if(!textos[k])delete D.aud[k];
 for(const k of Object.keys(I.dias))if(k<dia(d-1))delete I.dias[k];
 const usados=new Set();for(const x of Object.values(I.dias))for(const a of Object.values(x.aud||{}))usados.add(a.url.split('?')[0]);
 for(const f of fs.readdirSync('v/int'))if(!usados.has('v/int/'+f))fs.unlinkSync('v/int/'+f);
 for(const f of fs.readdirSync('votos'))if(f.slice(0,10)<dia(d-3))fs.unlinkSync('votos/'+f);
 if(JSON.stringify(I)!==antes){fs.writeFileSync('interativo.json',JSON.stringify(I)+'\n');console.log('interativo atualizado')}
 // Perguntas ao contador: guarda no site (o administrador responde na aba Anúncios)
 let P=[];try{P=JSON.parse(fs.readFileSync('perguntas.json','utf8'))}catch{}const pAntes=P.length,pids=new Set(P.map(x=>x.id));
 const html=fs.readFileSync('index.html','utf8'),arr=n=>{const m=html.match(new RegExp('const '+n+'=(\\[[^\\]]*\\])'));try{return JSON.parse(m[1].replace(/'/g,'"'))}catch{return[]}};
 const BLOQ=arr('BLOQ'),EXATAS=arr('EXATAS'),nrm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const ofensivo=t=>{const w=nrm(t).split(/[^a-z0-9]+/).filter(Boolean),full=' '+w.join(' ')+' ';return BLOQ.some(b=>b.includes(' ')?full.includes(' '+b):w.some(x=>x.startsWith(b)))||w.some(x=>EXATAS.includes(x))};
 try{const t=await ntLe('radio-econtec-perguntas-q7k2m9x4');
  for(const ln of t.split('\n')){if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message'||pids.has(m.id))continue;pids.add(m.id);let q;try{q=JSON.parse(m.message)}catch{continue}
   const nome=limpaN(q.nome).slice(0,40)||'Ouvinte',perg=String(q.perg||'').replace(/\s+/g,' ').trim().slice(0,300);if(perg.length<8||ofensivo(nome+' '+perg))continue;P.push({id:m.id,ts:m.time*1000,nome,perg})}}catch(e){console.log('perguntas ntfy falhou',e.message)}
 P=P.filter(x=>agoraI-x.ts<60*DIA).slice(-200);if(P.length!==pAntes||!fs.existsSync('perguntas.json')){fs.writeFileSync('perguntas.json',JSON.stringify(P)+'\n');console.log('perguntas',P.length)}
}

// Ao vivo compartilhado: guarda no site os "Pular" do administrador (assinados), para quem entrar depois ouvir o mesmo ao vivo
{
 const t=await ntLe(TOP+'-aovivo');
 let av={pulos:{}};try{av=JSON.parse(fs.readFileSync('aovivo.json','utf8'))}catch{}
 let mudou=false;
 for(const ln of t.split('\n')){if(!ln.trim())continue;let m;try{m=JSON.parse(ln)}catch{continue}if(m.event!=='message')continue;
  try{const env=JSON.parse(m.message);let ok=false;for(const key of keys)if(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Buffer.from(env.s,'base64'),new TextEncoder().encode(env.p))){ok=true;break}if(!ok)continue;
   const o=JSON.parse(env.p),x=o&&o.pulo;
   if(o&&o.post&&typeof o.post.id==='string'&&!(av.posts||{})[o.post.id]){const q=o.post;av.posts=av.posts||{};
    if(['yt','live','mp3','mp4'].includes(q.tipo)&&+q.ini>0&&+q.dur>=0&&+q.dur<=6*3600){const pp={tipo:q.tipo,titulo:String(q.titulo||'').slice(0,80),ini:+q.ini,dur:+q.dur};
     if(q.vid&&/^[\w-]{11}$/.test(q.vid))pp.vid=q.vid;else if(typeof q.url==='string'&&/^https:\/\//.test(q.url)){pp.url=q.url;
      if(/^https:\/\/ntfy\.(envs\.net|adminforge\.de)\/file\//.test(q.url)){try{const b=Buffer.from(await (await fetch(q.url)).arrayBuffer());if(b.length>1000&&b.length<16e6){fs.mkdirSync('midia',{recursive:true});const f='midia/'+q.id.replace(/[^\w-]/g,'')+'.'+(q.tipo==='mp4'?'mp4':'mp3');fs.writeFileSync(f,b);pp.url=f}}catch{}}}
     if(pp.vid||pp.url){av.posts[q.id]=pp;mudou=true}}}
   if(o&&o.fim&&typeof o.fim.id==='string'&&+o.fim.ts>0){av.fins=av.fins||{};if(!av.fins[o.fim.id]){av.fins[o.fim.id]=+o.fim.ts;mudou=true}}
   if(!x||!x.id||av.pulos[x.id]||!(+x.ms>0&&+x.ms<20*6e4)||!(+x.ts>0))continue;av.pulos[String(x.id).slice(0,40)]={ts:+x.ts,ms:Math.round(+x.ms)};mudou=true}catch{}}
 for(const [k,x] of Object.entries(av.posts||{}))if(Date.now()-x.ini>2*864e5){delete av.posts[k];if(av.fins)delete av.fins[k];mudou=true}
 if(fs.existsSync('midia'))for(const f of fs.readdirSync('midia'))if(Date.now()-fs.statSync('midia/'+f).mtimeMs>7*864e5)fs.unlinkSync('midia/'+f);
 for(const [k,x] of Object.entries(av.pulos))if(Date.now()-x.ts>2*864e5){delete av.pulos[k];mudou=true}
 if(mudou||!fs.existsSync('aovivo.json')){fs.writeFileSync('aovivo.json',JSON.stringify(av)+'\n');console.log('ao vivo: pulos',Object.keys(av.pulos).length)}
}
