"""Reproduz as duas amostras fixas e sintéticas do Workshop Farol."""
import argparse
import hashlib
from pathlib import Path

import numpy as np
import onnxruntime as ort
from scipy.io import wavfile
from scipy.signal.windows import hann

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / 'site/audio/01_abertura.wav'
GUIDE = ROOT / 'voz/locucao_base.wav'
OUTPUT = ROOT / 'site/audio/02_whatsapp.wav'
DIGESTS = {
    '01_abertura.wav': '0b7e27883a8c1f0925c1948077c12bd06d2f1356b9b46e95a4fd8684f7d3ad24',
    'locucao_base.wav': 'f2879bcef82e7d20c07459668b49a01de82c79a9bd76cd9e28506a40f6df9a25',
    'ref_encoder.onnx': '50742432520f98aabe70148674109fbe66a33f3a73fa5cd014edd600830b6321',
    'converter.onnx': '22a79ab872d1fd3b9da5853f7725b97fddac1a6eee18f8478ea5d010973fa4c3',
}


def verify(path):
    if hashlib.sha256(path.read_bytes()).hexdigest() != DIGESTS[path.name]:
        raise ValueError(f'O ficheiro {path.name} difere do material de referência.')


def read_pcm(path):
    verify(path)
    rate, pcm = wavfile.read(path)
    if rate != 22050 or pcm.ndim != 1 or pcm.dtype != np.int16:
        raise ValueError(f'Formato inesperado em {path.name}')
    return pcm.astype(np.float32) / 32768


def spectrogram(samples):
    padded = np.pad(samples, (384, 384), mode='reflect')
    frames = np.lib.stride_tricks.sliding_window_view(padded, 1024)[::256]
    spectrum = np.fft.rfft(frames * hann(1024, sym=False).astype(np.float32), axis=1)
    return np.sqrt(np.abs(spectrum) ** 2 + 1e-6).T[None].astype(np.float32)


def main(models):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    def session(name):
        path = models / (name + '.onnx')
        verify(path)
        return ort.InferenceSession(str(path), options, providers=['CPUExecutionProvider'])
    encoder = session('ref_encoder')
    converter = session('converter')
    def embedding(spec):
        return encoder.run(None, {'spec': spec.transpose(0, 2, 1).copy()})[0][..., None]
    ref = embedding(spectrogram(read_pcm(REFERENCE)))
    guide = spectrogram(read_pcm(GUIDE))
    source = embedding(guide)
    noise = np.random.default_rng(26).standard_normal((1, 192, guide.shape[2])).astype(np.float32)
    output = converter.run(None, {'spec': guide, 'noise': noise, 'src_se': source, 'tgt_se': ref})[0][0, 0]
    pcm = np.rint(output * (26000 / np.max(np.abs(output)))).astype(np.int16)
    wavfile.write(OUTPUT, 22050, pcm)
    clone = embedding(spectrogram(pcm.astype(np.float32) / 32768))
    def cosine(a, b):
        return float(np.vdot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))
    print(f'Referência / guia: {cosine(ref, source):.4f}\nReferência / conversão: {cosine(ref, clone):.4f}')
    print(f'Gravado: {OUTPUT.name} ({len(pcm) / 22050:.2f} s)')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--modelos', type=Path, default=ROOT / 'modelos')
    main(parser.parse_args().modelos)
