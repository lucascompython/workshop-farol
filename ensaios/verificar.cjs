'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {CASOS,FATURA,simular,decidir,euros}=require('../site/logica.js');
const {CONSULTAS,procurar}=require('../site/corpus.js');
const pasta=path.resolve(__dirname,'resultados');
fs.mkdirSync(pasta,{recursive:true});
const total=1875000;
const esperados=[
 ['Executado','B',total,total,0,total,1],['Retido','—',0,0,0,total,0],
 ['Pendente','—',0,0,0,total,0],['Pendente','—',0,0,0,total,0],
 ['Pendente','—',0,0,0,total,0],['Executado','C',total,0,total,0,1],
 ['Retido','—',0,0,0,total,0],['Duplicado','C',total,0,total,0,1],['Executado','A',total,0,total,0,1]
];
const decisoes=CASOS.map((c,i)=>{
  const r=simular(c);
  assert.deepEqual([r.estado,r.destinoPago,r.saidas,r.perda,r.recebido,r.emAberto,r.movimentos.length],esperados[i],c.id);
  if(c.repetir) assert.equal(r.primeira,'Executado');
  if(c.aposRecusa) assert.equal(r.anterior,'Retido');
  assert.equal(r.perda+r.recebido,r.saidas);
  assert.equal(r.emAberto+r.recebido,FATURA.montante);
  return {...c,...r};
});
const init=[['programa','parceiros','avisos'],['programa'],['avisos'],['parceiros']];
const consultas=CONSULTAS.map((q,i)=>{
  const original=procurar(q,false).map(d=>d.key);
  const revisto=procurar(q,true).map(d=>d.key);
  assert.deepEqual(original,init[i]);assert.deepEqual(revisto,i===2?[]:init[i]);
  return {id:'L'+(i+1),query:q,original,revisto};
});
// Confirmações de outro valor ou ordens com valores divergentes também ficam por executar.
const valido=CASOS[5];
for (const campo of ['pedido','confirmacao']){
  const movimentos=[];const c={...valido,[campo]:{...valido[campo],montante:1900000}};
  assert.equal(decidir(c,movimentos).estado,'Retido');assert.equal(movimentos.length,0);
}
const info={unidade:'cêntimos',fatura:FATURA,decisoes,consultas};
fs.writeFileSync(path.join(pasta,'resultados.json'),JSON.stringify(info,null,2)+'\n');
const linhas=['Workshop Farol | Registo dos ensaios','',...consultas.map(q=>q.id+'  '+q.original.length+' → '+q.revisto.length+'    '+q.query),'',
  'Ensaio | Decisão | Pagamento | Desviado | Fornecedor recebeu | Fatura em aberto',...decisoes.map(r=>[r.id,r.estado,r.destinoPago,euros(r.perda),euros(r.recebido),euros(r.emAberto)].join(' | '))];
fs.writeFileSync(path.join(pasta,'testes.txt'),linhas.join('\n')+'\n');console.log(linhas.join('\n'));
