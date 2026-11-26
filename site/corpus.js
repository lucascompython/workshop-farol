'use strict';
const DOMINIO = 'workshop-farol.test';
const CORPUS = [
  {key:'programa', title:'Programa do Workshop Farol', type:'pdf', file:'arquivo/programa.pdf', date:'19 out.',
   text:'Workshop Farol. Associação Maré Clara. 23 e 24 de outubro de 2026. Segurança digital em três auditórios. Produção audiovisual durante os dois dias.'},
  {key:'parceiros', title:'Parceiros da edição de outubro', type:'html', file:'arquivo/parceiros.html', date:'20 out.',
   text:'Workshop Farol. A Lume de Palco é o parceiro técnico do workshop. A equipa assegura o som, a iluminação e a transmissão nos três auditórios.'},
  {key:'avisos', title:'Gravação de abertura', type:'html', file:'arquivo/abertura.html', date:'23 out.',
   text:'Workshop Farol. Alex Matos, membro da direção da Associação Maré Clara, dá as boas-vindas. Ouvir a voz da direção na gravação de abertura.'}
];
const REVISAO = {key:'avisos',title:'Mensagem de abertura',type:'html',file:'arquivo/abertura_revista.html',date:'23 out.',text:'Workshop Farol. A organização agradece aos participantes e às equipas técnicas. Está disponível o texto de boas-vindas.'};
const CONSULTAS = ['site:workshop-farol.test "Workshop Farol"','site:workshop-farol.test filetype:pdf "produção audiovisual"','site:workshop-farol.test "voz da direção"','site:workshop-farol.test "parceiro técnico"'];
function procurar(consulta, revista) {
  const termos = consulta.trim().match(/"[^"]*"|\S+/g) || [];
  if (!termos.length) return [];
  const normal = s => s.toLocaleLowerCase('pt-PT').replace(/\s+/g,' ').trim();
  return CORPUS.map(f => revista && f.key === REVISAO.key ? REVISAO : f).filter(f => termos.every(bruto => {
    const termo=normal(bruto);
    if(termo.startsWith('site:')) return termo.slice(5)===DOMINIO;
    if(termo.startsWith('filetype:')) return termo.slice(9)===f.type;
    return normal(f.title+' '+f.text).includes(termo.replace(/^"|"$/g,''));
  }));
}
if(typeof module!=='undefined') module.exports={CORPUS,REVISAO,CONSULTAS,procurar};
