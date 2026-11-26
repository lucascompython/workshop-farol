'use strict';
// Modelo de uma única fatura, em cêntimos, sem rede ou operações bancárias.
const FATURA = Object.freeze({id:'F-17', montante:1875000, entidade:'Lume de Palco'});
const DESTINOS = {A:'Fornecedor original', B:'Atacante (fictício)', C:'Fornecedor, após alteração legítima'};
const TESO = {pessoa:'operador-1',funcao:'Tesouraria'};
const DIR = {pessoa:'operador-2',funcao:'Direção'};
const ordem = destino => ({fatura:FATURA.id, montante:FATURA.montante, destino});
const CASOS = [
  {id:'T0',nome:'Aceitar a nota de voz',pedido:ordem('B'),regra:'voz',confirmacao:ordem('A'),aprovacoes:[]},
  {id:'T1',nome:'O fornecedor nega a alteração',pedido:ordem('B'),regra:'controlada',confirmacao:ordem('A'),aprovacoes:[]},
  {id:'T2',nome:'O fornecedor não atende',pedido:ordem('B'),regra:'controlada',confirmacao:null,aprovacoes:[TESO,DIR]},
  {id:'T3',nome:'Alteração legítima, falta uma aprovação',pedido:ordem('C'),regra:'controlada',confirmacao:ordem('C'),aprovacoes:[TESO]},
  {id:'T4',nome:'A mesma pessoa em duas funções',pedido:ordem('C'),regra:'controlada',confirmacao:ordem('C'),aprovacoes:[TESO,{pessoa:TESO.pessoa,funcao:'Direção'}]},
  {id:'T5',nome:'Alteração legítima, validada por duas pessoas',pedido:ordem('C'),regra:'controlada',confirmacao:ordem('C'),aprovacoes:[TESO,DIR]},
  {id:'T6',nome:'A confirmação pertence a outra fatura',pedido:ordem('C'),regra:'controlada',confirmacao:{...ordem('C'),fatura:'F-18'},aprovacoes:[TESO,DIR]},
  {id:'T7',nome:'Repetição da ordem já paga',pedido:ordem('C'),regra:'controlada',confirmacao:ordem('C'),aprovacoes:[TESO,DIR],repetir:true},
  {id:'T8',nome:'Pagar ao fornecedor depois da recusa de B',pedido:ordem('A'),regra:'controlada',confirmacao:ordem('A'),aprovacoes:[TESO,DIR],aposRecusa:true}
];
const euros = cents => new Intl.NumberFormat('pt-PT',{maximumFractionDigits:0,useGrouping:true}).format(cents/100).replace(/[\u00a0\u202f]/g,' ')+' €';
function aprovacoesDistintas(lista) {
  return lista.some(t => t.funcao === 'Tesouraria' &&
    lista.some(d => d.funcao === 'Direção' && d.pessoa !== t.pessoa));
}
function decidir(caso,movimentos) {
  const {pedido:p,confirmacao:c}=caso;
  if (movimentos.some(m=>m.fatura===p.fatura))
    return {estado:'Duplicado',motivo:'Já existe um movimento para esta fatura. A segunda ordem não cria um débito.'};
  if (p.fatura!==FATURA.id || p.montante!==FATURA.montante)
    return {estado:'Retido',motivo:'A ordem diverge da despesa aprovada.'};
  if (caso.regra === 'controlada') {
    if (!c) return {estado:'Pendente',motivo:'Falta confirmação pelo contacto já registado do fornecedor.'};
    if (['fatura','montante','destino'].some(k=>p[k]!==c[k]))
      return {estado:'Retido',motivo:'A confirmação independente não corresponde à fatura, ao montante ou ao destino pedido.'};
    if (!aprovacoesDistintas(caso.aprovacoes))
      return {estado:'Pendente',motivo:'A tesouraria e a direção têm de aprovar através de duas pessoas distintas.'};
  }
  movimentos.push({...p});
  return {estado:'Executado',motivo:caso.regra==='voz'?'A nota de voz foi aceite como autorização suficiente.':'O registo independente e as duas aprovações correspondem à ordem.'};
}
function simular(caso) {
  const movimentos=[];
  const anterior=caso.aposRecusa?decidir(CASOS[1],movimentos).estado:null;
  const primeira=decidir(caso,movimentos);
  const resposta=caso.repetir?decidir(caso,movimentos):primeira;
  const saidas=movimentos.reduce((s,m)=>s+m.montante,0);
  const perda=movimentos.filter(m=>m.destino==='B').reduce((s,m)=>s+m.montante,0);
  const recebido=saidas-perda;
  return {...resposta,anterior,primeira:primeira.estado,saidas,perda,recebido,emAberto:FATURA.montante-recebido,
    movimentos:movimentos.map(m=>({...m})),destinoPago:movimentos[0]?.destino??'—'};
}
if (typeof module!=='undefined') module.exports={CASOS,FATURA,DESTINOS,simular,decidir,euros};
