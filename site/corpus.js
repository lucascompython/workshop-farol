'use strict';

const DOMINIO = 'evento-lisboa.test';
const CORPUS = [
  {
    key: 'programa',
    title: 'Programa da apresentação privada',
    type: 'pdf',
    file: 'arquivo/programa.pdf',
    date: '23–24 out. 2026',
    text: 'Pestana CR7 Lisboa. Apresentação de uma nova experiência de hospitalidade e lifestyle. Produção audiovisual durante os dois dias.'
  },
  {
    key: 'parceiros',
    title: 'Parceiro técnico da apresentação',
    type: 'html',
    file: 'arquivo/parceiros.html',
    date: '23–24 out. 2026',
    text: 'Pestana CR7 Lisboa. A Lume de Palco assegurou o som, a iluminação e a transmissão da apresentação privada.'
  },
  {
    key: 'avisos',
    title: 'Entrevista de referência',
    type: 'html',
    file: 'arquivo/entrevista.html',
    date: 'Material de apoio',
    text: 'Pestana CR7 Lisboa. Excerto de entrevista usado como referência de voz na demonstração académica.'
  }
];

const REVISAO = {
  key: 'avisos',
  title: 'Ficha da entrevista',
  type: 'html',
  file: 'arquivo/entrevista_texto.html',
  date: 'Material de apoio',
  text: 'Pestana CR7 Lisboa. Ficha descritiva da entrevista usada no exercício.'
};

const CONSULTAS = [
  'site:evento-lisboa.test "Pestana CR7 Lisboa"',
  'site:evento-lisboa.test filetype:pdf "produção audiovisual"',
  'site:evento-lisboa.test "referência de voz"',
  'site:evento-lisboa.test "parceiro técnico"'
];

function procurar(consulta, revista) {
  const termos = consulta.trim().match(/"[^"]*"|\S+/g) || [];
  if (!termos.length) return [];

  const normal = texto => texto.toLocaleLowerCase('pt-PT').replace(/\s+/g, ' ').trim();
  return CORPUS.map(doc => revista && doc.key === REVISAO.key ? REVISAO : doc)
    .filter(doc => termos.every(bruto => {
      const termo = normal(bruto);
      if (termo.startsWith('site:')) return termo.slice(5) === DOMINIO;
      if (termo.startsWith('filetype:')) return termo.slice(9) === doc.type;
      return normal(doc.title + ' ' + doc.text).includes(termo.replace(/^"|"$/g, ''));
    }));
}

if (typeof module !== 'undefined') module.exports = { CORPUS, REVISAO, CONSULTAS, procurar };
