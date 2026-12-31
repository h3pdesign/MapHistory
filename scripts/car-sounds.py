"""Cuts the free recordings of car engines into the small files of public/carsounds. Needs ffmpeg and numpy.

  python3 -I scripts/car-sounds.py FOLDER

FOLDER holds the originals under the names below; where each comes from stands in src/cars/recordings.js.
Prints the length and the place where a file repeats, for the same list."""
import subprocess, sys
from pathlib import Path
import numpy as np

RATE = 44100
# Name: original, from, to and, where the engine keeps running, the part that repeats, all in seconds of the original.
CUTS = {
    'modelt': ('t_crank.flac', 14.3, 34.6, 17.6, 34.4),
    'beetle': ('b1300.opus', 8.05, 25.4, 9.6, 25.2),
    'samba': ('beetle.ogg', .22, 22.6, 3, 22.4),
    'bugatti35': ('bug51.ogg', 40.5, 54.5),
    'etype': ('dtype.ogg', 4, 14),
    'gto250': ('gto.ogg', 17, 27.8),
    'mustang': ('cobra.ogg', 5.3, 16),
    'p911': ('p911r.ogg', 2.3, 12.3),
    'cv2': ('2cv.ogg', 48.5, 66.5),
    'mini': ('mini.opus', 3.2, 21, 4, 20.6),
    'miura': ('espada.opus', 46, 58.6),
    'fairlady240zg': ('z240.opus', 18.3, 29.4),
    'skyline32': ('gtr34.opus', .3, 15.2),
}
SEAM = .3


def cut(source, start, end, again=None, last=None):
    # Highpass: the wind and hum below the engine
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', source, '-af', 'highpass=f=38', '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    all_ = np.frombuffer(raw, np.float32).astype(float)
    at = lambda s: int(s * RATE)
    d = all_[at(start):at(end)].copy()
    # The way from idling to full power is wider than a phone can play, so what is soft comes a little closer to what is loud.
    window = at(.25)
    power = np.sqrt(np.convolve(d**2, np.hanning(window) / np.hanning(window).sum(), 'same')) + 1e-5
    top = np.percentile(power, 95)
    d *= np.clip(power / top, .02, None)**-.4 * .2 / top
    d = np.tanh(d * 1.05) * .95
    if again is not None:
        # The end runs over into what lies before the repeated part, so that no seam is heard.
        a, b, n = at(again - start), at(last - start), at(SEAM)
        k = np.linspace(0, 1, n)
        d[b - n:b] = d[b - n:b] * np.sqrt(1 - k) + d[a - n:a] * np.sqrt(k)
        # A little more follows, for a decoder may shift the times by a few hundredths of a second.
        d = np.concatenate([d[:b], d[a:a + at(.15)]])
        loop = [round(again - start, 2), round(last - start, 2)]
    else:
        loop = None
        n = at(1.6)
        d[-n:] *= np.linspace(1, 0, n)**2
    n = at(.03)
    d[:n] *= np.linspace(0, 1, n)
    return d, loop


folder, out = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'public/carsounds'
out.mkdir(exist_ok=True)
for name, (source, *times) in CUTS.items():
    d, loop = cut(str(folder / source), *times)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', str(out / f'{name}.mp3')], input=d.astype(np.float32).tobytes(), check=True)
    print(name, f'{len(d) / RATE:.1f} s', loop, (out / f'{name}.mp3').stat().st_size // 1024, 'KB')
