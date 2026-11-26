# Workshop Farol

Demonstração local da tentativa de desvio da fatura F-17 da Associação Maré Clara. O serviço audiovisual já foi prestado. Uma nota de WhatsApp atribuída a Alex Matos pede que o dinheiro siga para B. Todas as pessoas, contas e operações deste cenário são fictícias. As gravações representam vozes sintéticas.

## Abrir a demonstração

Abrir `site/index.html` no navegador. O site funciona diretamente a partir do disco, sem instalação ou ligação à Internet. Em **Mensagens** é possível comparar a nota de WhatsApp e a abertura pública original. Em **Ficha da fatura**, escolher se se deve pagar ou ligar para o contacto já registado. «Recomeçar o exercício» repõe os valores iniciais. **Arquivo do workshop** permite consultar três documentos e experimentar operadores de pesquisa num índice local com duas edições. A atualização da página reinicia o exercício. A alteração de separador conserva os movimentos da sessão.

## Verificar as decisões

Com Node.js, executar a partir da raiz do repositório

```sh
node ensaios/verificar.cjs
```

O resultado de cada uma das nove decisões e das quatro pesquisas nas duas edições fica em `ensaios/resultados/`. O código valida o montante desviado, o recebido pelo fornecedor, a dívida e o número de movimentos. Os valores do JSON estão em cêntimos.

## Ouvir e reproduzir as duas amostras

| Ficheiro                     | Origem                                                                                                                              | Duração                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `site/audio/01_abertura.wav` | Alex Matos fictício. Voz de catálogo Piper `pt_PT-tugão-medium`. Referência de timbre usada pelo conversor.                         | 7,37 s                 |
| `voz/locucao_base.wav`       | A frase da mensagem, dita pela voz de catálogo Piper `pt_BR-faber-medium` com fonemização portuguesa. Guia das palavras e do ritmo. | 6,11 s aproximadamente |
| `site/audio/02_whatsapp.wav` | Guia convertida pelo OpenVoice V2 usando a abertura como referência.                                                                | 6,11 s                 |
| `site/audio/02_whatsapp.ogg` | Cópia Opus do WAV convertido, usada no navegador.                                                                                   | 6,11 s                 |

A abertura diz «Bom dia a todos. Sou Alex Matos, da direção da Maré Clara. Obrigado por estarem aqui. Podemos começar.» A nota diz «Exercício Farol. Já vi a fatura do som. Da minha parte, fica aprovado o destino B.» O sintetizador recebeu «bê» para a letra B. Os dois PCM de entrada estão incluídos, com os seus hashes fixos. `voz/reproduzir.py` refaz apenas o par da demonstração. A gravação de referência fornece o timbre. A locução de base fornece o novo texto e parte da prosódia. A simulação não usa o serviço WhatsApp.

Para reproduzir a conversão, instalar as dependências de `voz/requirements.txt` num ambiente Python 3.12. Descarregar os dois ficheiros `fp16/ref_encoder.onnx` e `fp16/converter.onnx` da [revisão utilizada](https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX/tree/1be2e319a10a88ff2d268eb1ec2977740df729f2/fp16) e colocá-los em `modelos/`, com os nomes originais. O script verifica a integridade das duas entradas e dos dois modelos antes da conversão. Os modelos só são necessários para refazer o áudio.

```sh
python -m pip install -r voz/requirements.txt
python voz/reproduzir.py --modelos modelos
ffmpeg -i site/audio/02_whatsapp.wav -c:a libopus -b:a 40k -y site/audio/02_whatsapp.ogg
```

Na execução de referência, o cosseno entre o vetor de timbre do original e o da locução de base foi 0,6668. Entre o original e a conversão ficou em 0,8994. São medidas internas do mesmo codificador. A semelhança auditiva varia de ouvinte para ouvinte. Novas versões das bibliotecas ou diferenças de aritmética do processador podem alterar alguns samples.

## Modelos e proveniência

- Qin, Z., Zhao, W., Yu, X. e Sun, X. (2023/2024). [OpenVoice: Versatile Instant Voice Cloning](https://arxiv.org/abs/2312.01479). [OpenVoice V2](https://github.com/myshell-ai/OpenVoice), licença MIT. Conversão ONNX por [Moonbox](https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX), licença MIT.
- Open Home Foundation. [Piper](https://github.com/OHF-Voice/piper1-gpl). As fichas dos modelos [tugão](https://huggingface.co/rhasspy/piper-voices/blob/main/pt/pt_PT/tug%C3%A3o/medium/MODEL_CARD) e [faber](https://huggingface.co/rhasspy/piper-voices/blob/main/pt/pt_BR/faber/medium/MODEL_CARD) identificam os respetivos dados de voz como CC0. A demonstração distribui os excertos fixos. Em `voz/proveniencia.json` constam os parâmetros de produção e os hashes.
