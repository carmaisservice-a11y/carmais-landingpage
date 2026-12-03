{
const brl=v=>(isFinite(v)?v:0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
const brl2=v=>(isFinite(v)?v:0).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:2,maximumFractionDigits:2});
const n=(f,id)=>{const el=f.querySelector('[name='+id+']');const v=parseFloat(String(el.value).replace(',','.'));return isFinite(v)?v:0};
const set=(f,k,v,cls)=>{f.querySelectorAll('[data-o='+k+']').forEach(e=>{e.textContent=v;if(cls!==undefined)e.classList.toggle('neg',cls)})};
const bar=(f,k,p)=>{const e=f.querySelector('[data-b='+k+']');if(e)e.style.width=Math.max(0,Math.min(100,p))+'%'};
const S={
lucro(f){
const dias=n(f,'dias'),bruto=n(f,'bruto')*dias,km=n(f,'km')*dias,comb=n(f,'cons')>0?km/n(f,'cons')*n(f,'preco'):0,alu=n(f,'aluguel'),out=n(f,'outros'),liq=bruto-comb-alu-out,horas=n(f,'horas')*dias;
set(f,'liq',brl(liq),liq<0);set(f,'mes',brl(liq*4.33));set(f,'bruto',brl(bruto));set(f,'comb','- '+brl(comb));set(f,'alu','- '+brl(alu));set(f,'out','- '+brl(out));
set(f,'hora',horas>0?brl2(liq/horas):'—');set(f,'km',km>0?brl2((comb+alu+out)/km):'—');
const m=Math.max(bruto,1);bar(f,'comb',comb/m*100);bar(f,'alu',alu/m*100);bar(f,'out',out/m*100);bar(f,'liq',liq/m*100);
set(f,'tip',liq<0?'Nesse cenário os custos passam do faturamento. Reveja quilometragem vazia, horários e preço do combustível.':'Para aumentar o líquido, reduza km rodado sem passageiro e compare etanol e gasolina toda semana.')},
financiar(f){
const preco=n(f,'preco'),ent=n(f,'entrada'),i=n(f,'juros')/100,p=Math.max(1,n(f,'prazo')),pv=Math.max(0,preco-ent);
const parc=i>0?pv*i/(1-Math.pow(1+i,-p)):pv/p;
const seg=n(f,'seguro')/12,ipva=preco*n(f,'ipva')/100/12,man=n(f,'manut'),dep=preco*n(f,'dep')/100/12;
const fin=parc+seg+ipva+man+dep,alu=n(f,'aluguel')*4.33,dif=fin-alu;
set(f,'parc',brl(parc));set(f,'seg',brl(seg));set(f,'ipva',brl(ipva));set(f,'man',brl(man));set(f,'dep',brl(dep));set(f,'fin',brl(fin));set(f,'alu',brl(alu));
set(f,'dif',brl(Math.abs(dif)));set(f,'quem',dif>0?'a mais por mês para ter carro próprio':'a menos por mês com carro próprio');
const m=Math.max(fin,alu,1);bar(f,'fin',fin/m*100);bar(f,'alu',alu/m*100);
set(f,'juros',brl(parc*p-pv)+' só de juros no financiamento')},
combustivel(f){
const e=n(f,'etanol'),g=n(f,'gasolina'),ce=n(f,'ce'),cg=n(f,'cg'),km=n(f,'kmmes');
const r=g>0?e/g:0,lim=cg>0&&ce>0?ce/cg:.7,kmE=ce>0?e/ce:0,kmG=cg>0?g/cg:0,best=kmE<kmG?'Etanol':'Gasolina';
set(f,'best',best);set(f,'ratio','Etanol custa '+Math.round(r*100)+'% da gasolina (seu limite: '+Math.round(lim*100)+'%)');
set(f,'kme',brl2(kmE)+' por km');set(f,'kmg',brl2(kmG)+' por km');set(f,'eco',brl(Math.abs(kmE-kmG)*km)+' por mês escolhendo '+best.toLowerCase());
const m=Math.max(kmE,kmG,.01);bar(f,'e',kmE/m*100);bar(f,'g',kmG/m*100)},
oleo(f){
const at=n(f,'atual'),ul=n(f,'ultima'),iv=n(f,'intervalo'),d=n(f,'kmdia'),falta=ul+iv-at,dias=d>0?Math.floor(falta/d):0;
set(f,'falta',falta>0?falta.toLocaleString('pt-BR')+' km':'Troca vencida',falta<=0);
set(f,'dias',falta<=0?'Agende a troca o quanto antes':d>0?'cerca de '+dias+' dias rodando '+d+' km por dia':'informe o km por dia');
const dt=new Date();dt.setDate(dt.getDate()+Math.max(0,dias));set(f,'data',falta>0&&d>0?'Previsão: '+dt.toLocaleDateString('pt-BR'):'');
const pct=iv>0?(at-ul)/iv*100:0;bar(f,'uso',pct);set(f,'pct',Math.round(Math.max(0,pct))+'% do intervalo usado')},
comp(f){
const c=f.querySelectorAll('input[type=checkbox]'),k=[...c].filter(x=>x.checked).length;
set(f,'cnt',k+' de '+c.length+' itens');bar(f,'p',k/c.length*100);
set(f,'msg',k===c.length?'Essa locadora cobre tudo que importa.':k>=c.length-2?'Boa opção, mas confira os itens que faltaram.':'Faltam pontos importantes. Pergunte antes de fechar.')},
docs(f){
const c=f.querySelectorAll('input[type=checkbox]'),k=[...c].filter(x=>x.checked).length;
set(f,'cnt',k+' de '+c.length+' itens prontos');bar(f,'p',k/c.length*100);
set(f,'msg',k===c.length?'Tudo pronto. Faça o cadastro e envie os documentos pelo WhatsApp.':'Marque o que você já tem. O que faltar, a equipe orienta no atendimento.')}
};
document.querySelectorAll('[data-sim]').forEach(f=>{const fn=S[f.dataset.sim];if(!fn)return;f.addEventListener('input',()=>fn(f));f.addEventListener('change',()=>fn(f));f.addEventListener('submit',e=>e.preventDefault());fn(f)});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('.posts .post').forEach(p=>{p.hidden=t!=='todos'&&p.dataset.cat!==t})}));
}
