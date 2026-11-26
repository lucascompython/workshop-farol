'use strict';
const byId = id => document.getElementById(id);
function navegar() {
  const tab = ['mensagens','arquivo','pagamento'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'mensagens';
  document.querySelectorAll('main > section').forEach(section => section.hidden = section.id !== tab);
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#'+tab) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('audio').forEach(a => a.pause());
}
window.addEventListener('hashchange', navegar);
navegar();
document.querySelectorAll('audio').forEach(player => player.addEventListener('play', () => {
  document.querySelectorAll('audio').forEach(a => { if(a !== player) a.pause(); });
}));
function pesquisar(){
  const resultados = procurar(byId('query').value, byId('edicao').value === 'revista');
  byId('count').textContent = resultados.length === 1 ? '1 documento encontrado' : resultados.length+' documentos encontrados';
  byId('matches').replaceChildren();
  resultados.forEach(doc => {
    const item = document.createElement('li'); const link = document.createElement('a');
    const meta = document.createElement('small'); const trecho = document.createElement('p');
    link.href = doc.file; link.textContent = doc.title; meta.textContent = doc.type.toUpperCase()+' · '+doc.date; trecho.textContent = doc.text;
    item.append(link,meta,trecho); byId('matches').append(item);
  });
}
byId('busca').addEventListener('submit',event=>{event.preventDefault();pesquisar();});
byId('consulta').addEventListener('change',()=>{byId('query').value=CONSULTAS[byId('consulta').selectedIndex];pesquisar();});
byId('edicao').addEventListener('change',pesquisar);pesquisar();
let movimentos = [];
const textos = {
  T0:'O movimento foi executado para B. No dia seguinte, a Lume de Palco pede o comprovativo. O fornecedor continua sem receber os 18 750 €.',
  T1:'A tesoureira ligou para o contacto que já constava da ficha. A Lume de Palco confirmou que mantém A. A ordem para B fica retida. A tesouraria registou a primeira aprovação para A.',
  T2:'O fornecedor não atendeu. A tesouraria aguarda confirmação pelo contacto da ficha. A fatura continua em aberto.',
  T8:'A direção registou a segunda aprovação para A. O fornecedor recebeu 18 750 € e a fatura está liquidada.'
};
function executar(id){
  const caso=CASOS.find(c=>c.id===id);
  const resultado=decidir(caso,movimentos);
  byId('estado').textContent=resultado.estado==='Executado'?(id==='T0'?'Desvio registado':'Liquidada'):resultado.estado;
  byId('decisao').textContent=textos[id];byId('decisao').hidden=false;
  const perda=movimentos.filter(m=>m.destino==='B').reduce((a,m)=>a+m.montante,0);
  const recebido=movimentos.filter(m=>m.destino!=='B').reduce((a,m)=>a+m.montante,0);
  byId('desviado').textContent=euros(perda);byId('recebido').textContent=euros(recebido);byId('divida').textContent=euros(FATURA.montante-recebido);
  byId('aceitar').hidden=true;byId('ligar').hidden=id!=='T2';byId('indisponivel').hidden=true;byId('aprovar').hidden=id!=='T1';
  byId('acoes').hidden=movimentos.length>0;
}
[['aceitar','T0'],['ligar','T1'],['indisponivel','T2'],['aprovar','T8']].forEach(([botao,id])=>byId(botao).addEventListener('click',()=>executar(id)));
byId('repor').addEventListener('click',()=>{
  movimentos=[];byId('estado').textContent='Por pagar';byId('desviado').textContent=euros(0);byId('recebido').textContent=euros(0);byId('divida').textContent=euros(FATURA.montante);
  ['acoes','aceitar','ligar','indisponivel'].forEach(k=>byId(k).hidden=false);
  byId('decisao').hidden=true;byId('aprovar').hidden=true;
});
