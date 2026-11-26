"""Sintetiza as duas falas fixas de catálogo numa pasta de trabalho separada."""
import argparse
import hashlib
import io
import wave
from dataclasses import replace
from pathlib import Path

import numpy as np
import onnxruntime as ort
from piper import PiperVoice, SynthesisConfig
from scipy.io import wavfile

SAMPLES = [
    ('tugao.onnx', 'f90d87efaa88ba0d24018f7e74a0ea3feeddeb407bf46332322a3824e9451219',
     'Bom dia a todos. Sou Alex Matos, da direção da Maré Clara. Obrigado por estarem aqui. Podemos começar.', 'abertura.wav'),
    ('faber.onnx', '75e913eb463db0b6ac7ddf68d3e4c9ac19ace36dc3b710a81039b448352b8ffc',
     'Exercício Farol. Já vi a fatura do som. Da minha parte, fica aprovado o destino bê.', 'guia.wav'),
]

def generate(folder, output):
    output.mkdir(parents=True, exist_ok=True)
    ort.set_seed(26)
    for name, digest, phrase, filename in SAMPLES:
        model = folder / name
        if hashlib.sha256(model.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Modelo inesperado: {name}')
        voice = PiperVoice.load(model)
        if name == 'faber.onnx':
            voice.config = replace(voice.config, espeak_voice='pt')
        buffer = io.BytesIO()
        with wave.open(buffer, 'wb') as stream:
            voice.synthesize_wav(phrase, stream, syn_config=SynthesisConfig(length_scale=1.10, noise_scale=.5, noise_w_scale=.333))
        buffer.seek(0)
        rate, pcm = wavfile.read(buffer)
        samples = pcm.astype(np.float64)
        wavfile.write(output / filename, rate, np.rint(26000 * samples / np.max(np.abs(samples))).astype(np.int16))

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--modelos', type=Path, default=Path('modelos'))
    parser.add_argument('--saida', type=Path, default=Path('locucoes_geradas'))
    options = parser.parse_args()
    generate(options.modelos, options.saida)
