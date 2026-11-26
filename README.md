# Demonstração de Cibersegurança - Pestana CR7 Lisboa

Simulação académica de um pedido de alteração do destino de um pagamento por mensagem de voz. O cenário é fictício e decorre numa apresentação privada no Pestana CR7 Lisboa, nos dias 23 e 24 de outubro de 2026.

A Lume de Palco assegurou o som, a iluminação e a transmissão do evento. Depois de o serviço estar concluído, a tesouraria recebe uma nota a indicar o destino B para o pagamento da fatura F-17, no valor de 18 750 €. O destino habitual do fornecedor, já registado na sua ficha, é A.

## Demonstração

1. Em **Mensagens**, ouvir primeiro o excerto da entrevista original (`20sec.wav`) e depois a amostra de voz clonada produzida pelo grupo (`sopro.wav`).
2. Abrir **Ficha da fatura** e selecionar **Pagar para B**. A simulação regista o desvio de 18 750 €. O fornecedor recebe 0 € e a fatura mantém-se em aberto.
3. Selecionar **Recomeçar o exercício** e depois **Ligar para o fornecedor**. O fornecedor confirma o destino A e a ordem para B fica retida.
4. Selecionar **Registar a segunda aprovação e pagar para A**. O fornecedor recebe os 18 750 € e a fatura fica liquidada.

A opção **Simular chamada sem resposta** mostra o que acontece quando falta a confirmação do fornecedor. O pagamento fica pendente.

## Pesquisa no arquivo do evento

O separador **Arquivo do evento** reúne o programa em PDF, a página do parceiro técnico e a ficha da entrevista. A pesquisa corre sobre um índice local em `evento-lisboa.test`.

| Consulta                                                      | Resultado no «Arquivo com áudio»                            |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| `site:evento-lisboa.test "Pestana CR7 Lisboa"`                | Programa, página do parceiro técnico e ficha da entrevista. |
| `site:evento-lisboa.test filetype:pdf "produção audiovisual"` | Programa em PDF com as datas e o serviço audiovisual.       |
| `site:evento-lisboa.test "referência de voz"`                 | Ficha da entrevista com o leitor de áudio.                  |
| `site:evento-lisboa.test "parceiro técnico"`                  | Página que identifica a Lume de Palco.                      |

Na edição **Arquivo só em texto**, a pesquisa por `"referência de voz"` devolve zero resultados porque a ficha dessa edição omite a expressão.
