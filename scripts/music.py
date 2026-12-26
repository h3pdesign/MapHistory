"""Make the background music of every period: public/music/ID.mp3.

Usage: python3 scripts/music.py RECORDINGS [ID ...]   (needs mido, music21, fluidsynth, ffmpeg and
the package musescore-general-soundfont)

Three kinds of pieces:
  recording  from the Library of Congress. Missing files are downloaded to RECORDINGS.
  score      old notes, played by software instruments. Scores come from the music21 corpus.
  new        written for this atlas, where no melody of the time survives. Scales and instruments
             follow what is known of the period, the melodies are invented.
Titles, years and credits are in src/music.js.
"""
import os, random, re, subprocess, sys, tempfile, urllib.request
import mido

FONT = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'music')
TILE = 'https://tile.loc.gov/storage-services/'
LONGEST = 135

# General MIDI programs, counted from 0.
PIANO, HARPSICHORD, DULCIMER, ORGAN, REEDS, GUITAR, VIOLIN, VIOLA, CELLO, BASS, STRINGS, HARP = 0, 6, 15, 19, 21, 24, 40, 41, 42, 43, 48, 46
CHOIR, VOICES, TUBA, HORN, BRASS, OBOE, PICCOLO, FLUTE, RECORDER, PAN, BREATHY, WHISTLE, OCARINA = 52, 53, 58, 60, 61, 68, 72, 73, 74, 75, 77, 78, 79
PAD, GLOW, SITAR, KOTO, KALIMBA, FIDDLE, SHAWM, TAIKO, TOM, SURF = 89, 94, 104, 107, 108, 110, 111, 116, 117, 122
DRUMS = -1


class Piece:
    """Notes in beats. A pitch may be a fraction of a semitone, as in Arabic and Turkish scales."""

    def __init__(self, bpm, seed=1):
        self.bpm, self.notes, self.parts, self.rand = bpm, [], [], random.Random(seed)

    def part(self, program, volume=90, pan=64, room=60):
        self.parts.append((program, volume, pan, room))
        return len(self.parts) - 1

    def note(self, part, at, long, pitch, loud=80):
        self.notes.append((max(0, at + self.rand.uniform(-.012, .012)), long, pitch, max(20, min(120, loud + self.rand.randint(-6, 6))), part))

    def line(self, part, at, scale, text, loud=80, up=0, hold=.95):
        """Notes as STEP:BEATS. Steps count from 0 along the scale, r rests, ~ adds a short upper note first."""
        for word in text.split():
            if word == '|': continue
            step, _, long = word.partition(':')
            long = float(long or 1)
            if step != 'r':
                grace, step = step.startswith('~'), int(step.lstrip('~'))
                def pitch(n): return scale[n % len(scale)] + 12 * (n // len(scale)) + up
                if grace:
                    self.note(part, at, .11, pitch(step + 1), loud - 12)
                    self.note(part, at + .12, (long - .12) * hold, pitch(step), loud)
                else:
                    self.note(part, at, long * hold, pitch(step), loud)
            at += long
        return at

    def beat(self, part, start, end, pattern, bar):
        """A bar as (beat, pitch, loudness), repeated from start to end."""
        while start < end - .01:
            for at, pitch, loud in pattern:
                if start + at < end - .01: self.note(part, start + at, .4, pitch, loud)
            start += bar

    def hum(self, part, start, end, pitches, loud=50, each=8):
        while start < end - .01:
            for p in pitches: self.note(part, start, min(each, end - start) * 1.02, p, loud)
            start += each

    def save(self, path):
        midi = mido.MidiFile(ticks_per_beat=480)
        events = [(0, 0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm)))]
        free, channel = [c for c in range(16) if c != 9], {}
        for i, (program, volume, pan, room) in enumerate(self.parts):
            c = channel[i] = 9 if program == DRUMS else free.pop(0)
            if program != DRUMS: events.append((0, 1, mido.Message('program_change', channel=c, program=program)))
            for control, value in ((7, volume), (10, pan), (91, room)):
                events.append((0, 1, mido.Message('control_change', channel=c, control=control, value=value)))
        for at, long, pitch, loud, part in self.notes:
            c, whole, a, b = channel[part], round(pitch), round(at * 480), round((at + long) * 480)
            if any(p != round(p) for _, _, p, _, q in self.notes if q == part):
                events.append((a, 3, mido.Message('pitchwheel', channel=c, pitch=round((pitch - whole) * 4096))))
            events.append((a, 4, mido.Message('note_on', channel=c, note=whole, velocity=int(loud))))
            events.append((max(a + 1, b), 2, mido.Message('note_off', channel=c, note=whole)))
        track, now = mido.MidiTrack(), 0
        for at, _, message in sorted(events, key=lambda e: e[:2]):
            track.append(message.copy(time=at - now))
            now = at
        midi.tracks.append(track)
        midi.save(path)


# ---- New pieces ----

def stone():
    p = Piece(66)
    flute, low, drum, wind = p.part(BREATHY, 92, 58, 110), p.part(BREATHY, 60, 84, 120), p.part(TAIKO, 78, 64, 100), p.part(PAD, 40, 64, 100)
    s = [62, 65, 67, 69, 72]
    p.hum(wind, 0, 128, [38, 45], 45, 16)
    p.beat(drum, 8, 124, [(0, 38, 72), (1.5, 38, 40), (4, 38, 60), (6.5, 43, 38), (7, 43, 46)], 8)
    a = '0:3 1:1 | ~2:4 | 3:1 2:1 1:2 | 0:4 | 0:1 1:1 2:2 | 4:3 3:1 | ~2:4 | r:4'
    b = '4:3 5:1 | ~4:4 | 3:1.5 4:.5 2:2 | 1:4 | 2:2 1:1 0:1 | -1:3 0:1 | 0:4 | r:4'
    p.line(flute, 8, s, a); p.line(flute, 40, s, b); p.line(low, 72, s, a, 70, -12); p.line(flute, 76, s, 'r:28', 70); p.line(flute, 104, s, '4:2 3:2 | ~2:4 | 1:2 0:6', 70)
    return p


def mesopotamia():
    p = Piece(76, 2)
    lyre, bass, reed, drum = p.part(HARP, 96, 50), p.part(HARP, 78, 74), p.part(OBOE, 50, 84, 90), p.part(TOM, 60)
    s = [64, 65, 67, 69, 71, 72, 74]
    ground = '0:1 4:1 7:1 4:1 | 0:1 3:1 7:1 3:1 | 1:1 5:1 8:1 5:1 | 0:1 4:1 7:1 4:1'
    for i in range(9): p.line(bass, i * 16, s, ground, 58, -12, 2)
    p.beat(drum, 32, 144, [(0, 45, 60), (1.5, 50, 34), (2, 50, 44), (3, 45, 40), (3.5, 50, 30)], 4)
    a = '4:1.5 5:.5 4:1 3:1 | 2:1 3:1 4:2 | 5:1.5 4:.5 3:1 2:1 | 1:1 2:1 0:2'
    b = '7:1.5 8:.5 7:1 6:1 | 5:.5 6:.5 5:1 4:2 | 3:1 4:.5 5:.5 4:1 2:1 | 1:1.5 2:.5 0:2'
    for at, t in ((16, a), (32, a), (48, b), (64, a), (96, b), (112, a)): p.line(lyre, at, s, t, 84)
    p.line(reed, 80, s, a, 66); p.line(reed, 96, s, b, 60); p.line(reed, 128, s, '4:4 3:4 2:2 1:2 0:4', 60)
    return p


def egypt():
    p = Piece(72, 3)
    harp, bass, flute, sistrum, drum = p.part(HARP, 92, 46), p.part(HARP, 80, 70), p.part(BREATHY, 80, 74, 100), p.part(DRUMS, 46, 84), p.part(TAIKO, 62)
    s = [62, 63, 66, 67, 69, 70, 72]
    for i in range(8): p.line(bass, i * 16, s, '0:1 4:1 7:2 | 0:1 3:1 7:2 | -1:1 3:1 6:2 | 0:1 4:1 7:2', 62, -12, 2)
    p.beat(sistrum, 16, 124, [(0, 70, 58), (1, 70, 34), (2, 70, 50), (3, 70, 34), (3.5, 70, 28)], 4)
    p.beat(drum, 32, 124, [(0, 43, 58), (1.5, 50, 34), (3, 50, 42)], 4)
    a = '4:2 5:.5 4:.5 3:1 | ~2:3 3:1 | 4:1 3:1 2:.5 1:.5 2:1 | ~0:4'
    b = '7:2 6:.5 5:.5 4:1 | ~5:3 4:1 | 3:1 4:1 2:.5 3:.5 1:1 | ~0:4'
    for at, t in ((16, a), (32, a), (48, b), (64, a), (96, b)): p.line(harp if at in (16, 64) else flute, at, s, t, 82, 0 if at in (16, 64) else 12 if at == 48 else 0)
    p.line(flute, 80, s, a, 74); p.line(harp, 96, s, a, 60, 12); p.line(harp, 112, s, '4:1 3:1 2:1 1:1 | 0:4 | r:1 4:1 7:1 11:1 | 14:4', 70, 0, 2)
    return p


def rome():
    p = Piece(92, 4)
    tuba, horn, high, drum, small = p.part(BRASS, 74, 64, 90), p.part(HORN, 88, 40, 100), p.part(BRASS, 70, 88, 90), p.part(TAIKO, 90), p.part(TOM, 60)
    s = [57, 59, 60, 62, 64, 65, 67]
    p.beat(drum, 0, 160, [(0, 41, 84), (2, 41, 58), (3, 41, 46), (3.5, 41, 50)], 4)
    p.beat(small, 16, 160, [(1, 52, 46), (1.5, 52, 36), (2.5, 52, 40)], 4)
    call = '0:1.5 0:.5 4:2 | 4:1.5 4:.5 7:2 | 4:1 3:.5 2:.5 1:1 2:1 | 0:4'
    reply = '7:1.5 6:.5 4:2 | 5:1.5 4:.5 2:2 | 3:1 2:.5 1:.5 2:1 1:1 | 0:4'
    for at, t, who in ((8, call, horn), (24, call, tuba), (40, reply, horn), (56, call, tuba), (88, reply, tuba), (104, reply, horn), (120, call, tuba), (136, call, tuba)): p.line(who, at, s, t, 84)
    for at, t in ((56, reply), (104, call), (136, call)): p.line(high, at, s, t, 62, 12 if at == 136 else 0)
    p.hum(horn, 72, 88, [45, 52], 66, 8); p.hum(horn, 120, 152, [45, 52], 52, 8); p.hum(tuba, 152, 160, [45, 52, 57, 64], 74, 8)
    return p


def china():
    p = Piece(58, 5)
    zither, deep, flute, bell = p.part(KOTO, 100, 54, 80), p.part(KOTO, 84, 60, 80), p.part(BREATHY, 72, 80, 110), p.part(14, 40, 40, 120)
    s = [62, 64, 66, 69, 71]
    a = '4:1.5 5:.5 ~4:2 | 3:1 2:.5 3:.5 1:2 | 2:1.5 3:.5 4:1 3:1 | ~2:4'
    b = '5:1 6:.5 7:.5 ~6:2 | 5:1 4:.5 5:.5 3:2 | 4:1.5 3:.5 2:1 1:1 | ~0:4'
    for at, t in ((4, a), (20, b), (52, a), (84, b), (100, a)): p.line(zither, at, s, t, 78, 0, 1.8)
    p.line(flute, 36, s, a, 72, 0); p.line(flute, 52, s, b, 62); p.line(flute, 68, s, b, 72); p.line(flute, 84, s, a, 56, 12)
    for i in range(29):
        root = [38, 45, 47, 42][i // 2 % 4]
        p.note(deep, 4 + i * 4, 4, root, 66); p.note(deep, 5.5 + i * 4, 3, root + 12, 48)
        if i % 4 == 0: p.note(bell, 4 + i * 4, 6, 74, 44)
    return p


def india():
    p = Piece(70, 6)
    sitar, drone, pad, low, high = p.part(SITAR, 100, 54, 70), p.part(SITAR, 50, 84, 90), p.part(PAD, 34), p.part(TOM, 74, 70), p.part(DRUMS, 48, 60)
    s = [60, 62, 64, 66, 67, 69, 71]  # the scale of Yaman
    for i in range(34):
        for j, n in enumerate((43, 60, 60, 48)): p.note(drone, i * 4 + j, 3.8, n, 52)
    p.hum(pad, 0, 136, [48, 55], 44, 8)
    p.beat(low, 40, 132, [(0, 45, 74), (1.5, 45, 44), (2, 48, 58), (4, 45, 66), (6, 50, 52), (6.5, 50, 40), (7, 48, 46)], 8)
    p.beat(high, 40, 132, [(1, 61, 54), (3, 61, 58), (3.5, 60, 36), (5, 61, 52), (5.5, 60, 34), (7.5, 60, 44)], 8)
    p.line(sitar, 6, s, '-1:1 1:1 ~2:4 | 1:1 0:3 | -1:1 1:1 2:1 3:1 ~4:4 | 3:1 2:1 ~1:4 0:4', 74, 0, 1.4)
    a = '2:1 3:.5 4:.5 ~3:1 2:1 | 1:1 2:.5 1:.5 0:2 | -1:.5 1:.5 2:1 3:1 4:1 | ~2:2 1:2'
    b = '4:1 5:.5 6:.5 ~7:2 | 6:.5 5:.5 4:1 3:.5 4:.5 2:1 | 4:.5 3:.5 2:1 1:.5 2:.5 1:1 | ~0:4'
    c = '7:1 8:.5 9:.5 ~8:2 | 7:.5 6:.5 5:.5 4:.5 ~6:2 | 5:.5 4:.5 3:.5 2:.5 4:1 3:1 | 2:.5 1:.5 2:1 0:2'
    for i, t in enumerate((a, b, a, c, b, a)): p.line(sitar, 40 + i * 16, s, t, 84, 0, 1.3)
    return p


def caliphates():
    p = Piece(88, 7)
    oud, bass, flute, drum = p.part(GUITAR, 104, 54), p.part(GUITAR, 76, 60), p.part(BREATHY, 80, 80, 100), p.part(DRUMS, 74, 70)
    s = [62, 63.5, 65, 67, 69, 70, 72]  # maqam Bayati with its three-quarter step
    frame = [(0, 64, 78), (1, 62, 46), (1.5, 62, 52), (2, 64, 66), (3, 62, 58), (3.5, 54, 26)]
    p.beat(drum, 16, 176, frame, 4)
    for i in range(44): p.note(bass, i * 4, 2, 38 if i % 4 != 2 else 43, 62); p.note(bass, i * 4 + 2, 2, 50, 46)
    a = '0:.5 1:.5 2:1 1:.5 2:.5 3:1 | ~2:1 1:1 0:2 | 3:.5 4:.5 3:.5 2:.5 1:1 2:1 | ~1:2 0:2'
    b = '4:1 4:.5 5:.5 4:.5 3:.5 4:1 | 6:.5 5:.5 4:1 3:2 | 5:.5 4:.5 3:.5 2:.5 3:1 1:1 | 2:.5 1:.5 ~0:3'
    c = '7:1.5 6:.5 5:1 4:1 | ~6:2 5:.5 4:.5 3:1 | 4:.5 5:.5 4:.5 3:.5 2:1 3:1 | 2:1 1:1 0:2'
    for at, t, who in ((8, a, oud), (24, a, oud), (40, b, oud), (56, a, flute), (72, c, flute), (88, b, oud), (104, c, oud), (120, a, oud), (136, b, flute), (152, a, oud)): p.line(who, at, s, t, 82, 0)
    p.line(oud, 168, s, '3:.5 2:.5 1:.5 2:.5 0:4', 76)
    return p


def ottoman():
    p = Piece(100, 8)
    shawm, second, drum, cymbal, kettle = p.part(SHAWM, 66, 50, 90), p.part(SHAWM, 48, 84, 90), p.part(TAIKO, 100), p.part(DRUMS, 50, 40), p.part(47, 74, 80)
    s = [62, 63, 66, 67, 69, 70, 72]
    p.beat(drum, 0, 192, [(0, 40, 92), (1.5, 45, 54), (2, 40, 76), (3, 45, 60), (3.5, 45, 48)], 4)
    p.beat(cymbal, 16, 192, [(0, 49, 40), (2, 42, 44), (3, 42, 34)], 4)
    p.beat(kettle, 0, 192, [(0, 38, 60), (1, 45, 44), (2, 38, 54), (3, 45, 48)], 4)
    a = '4:1 4:.5 5:.5 4:1 3:1 | 2:.5 3:.5 4:1 2:2 | 3:1 3:.5 4:.5 3:1 2:1 | 1:.5 2:.5 1:1 0:2'
    b = '7:1.5 6:.5 5:1 4:1 | 5:.5 6:.5 5:1 4:2 | 4:.5 5:.5 4:.5 3:.5 2:1 3:1 | 2:.5 1:.5 1:1 0:2'
    for i, t in enumerate((a, a, b, a, b, b, a, b, a, a)):
        at = 16 + i * 16
        p.line(shawm, at, s, t, 80)
        if i % 2: p.line(second, at, s, t, 66, -12)
    p.line(shawm, 176, s, '0:1 0:.5 0:.5 0:6', 80)
    return p


def byzantium():
    p = Piece(54, 9)
    chant, drone, low = p.part(CHOIR, 92, 58, 120), p.part(CHOIR, 62, 74, 120), p.part(VOICES, 50, 50, 120)
    s = [62, 64, 65, 67, 69, 71, 72]
    p.hum(drone, 0, 104, [38, 50], 52, 8); p.hum(low, 48, 104, [45, 57], 40, 8)
    a = '0:2 1:1 2:1 | 3:1.5 2:.5 1:1 2:1 | 1:1 0:1 -1:1 1:1 | 0:4'
    b = '4:2 5:.5 4:.5 3:1 | 4:1 3:.5 2:.5 3:2 | 2:1 3:1 2:.5 1:.5 0:1 | 1:2 0:2'
    for at, t in ((4, a), (20, b), (36, a), (52, b), (68, b), (84, a)): p.line(chant, at, s, t, 76, 0, 1.03)
    for at, t in ((52, b), (84, a)): p.line(chant, at, s, t, 56, -12, 1.03)
    return p


def crusades():
    p = Piece(150, 10)
    hurdy, pipe, drone, drum, bell = p.part(FIDDLE, 78, 48), p.part(RECORDER, 90, 80), p.part(REEDS, 40), p.part(TOM, 80), p.part(DRUMS, 52, 80)
    s = [62, 64, 65, 67, 69, 71, 72]
    p.hum(drone, 0, 288, [38, 45, 50], 44, 12)
    p.beat(drum, 12, 288, [(0, 43, 76), (2, 48, 48), (3, 43, 60), (4, 48, 40), (5, 48, 50)], 6)
    p.beat(bell, 60, 288, [(0, 54, 46), (3, 54, 36), (5, 54, 28)], 6)
    open_, close = '3:1 2:1 1:1 1:3', '2:1 1:1 -1:1 0:3'
    verses = ['0:2 1:1 2:1 1:1 2:1 | 3:2 4:1 3:3 | 4:2 3:1 2:1 3:1 1:1', '4:2 4:1 5:1 4:1 3:1 | 4:2 6:1 4:3 | 5:1 4:1 3:1 2:1 3:1 1:1', '7:2 6:1 5:1 6:1 4:1 | 5:2 4:1 3:3 | 4:1 3:1 2:1 3:1 2:1 1:1']
    at = 12
    for i, v in enumerate(verses + verses[::-1][:2]):
        for end in (open_, close):
            p.line(hurdy, at, s, v + ' | ' + end, 78)
            if i % 2 or i > 2: p.line(pipe, at, s, v + ' | ' + end, 72, 12)
            at += 24
        if i == 2: p.beat(drum, at - 24, at, [(1, 50, 40)], 3)
    p.line(hurdy, at, s, '0:12', 74)
    return p


def vikings():
    p = Piece(74, 11)
    lur, lyre, voice, drum, pad = p.part(HORN, 84, 50, 120), p.part(HARP, 88, 74), p.part(CHOIR, 66, 64, 120), p.part(TAIKO, 92, 64, 90), p.part(STRINGS, 50, 64, 100)
    s = [57, 59, 60, 62, 64, 67, 69]
    p.hum(pad, 0, 136, [33, 45, 52], 42, 8)
    p.beat(drum, 16, 132, [(0, 38, 86), (1.5, 38, 44), (2, 43, 58), (3, 38, 52)], 4)
    p.line(lur, 2, s, '0:3 4:5 | 4:2 0:4', 80); p.line(lur, 66, s, '0:3 4:5 | 6:3 4:5', 76)
    for i in range(28): p.line(lyre, 16 + i * 4, s, ['0:.5 4:.5 6:.5 4:.5 0:.5 4:.5 6:1', '0:.5 3:.5 6:.5 3:.5 0:.5 3:.5 5:1', '-2:.5 2:.5 5:.5 2:.5 -2:.5 2:.5 5:1', '-1:.5 3:.5 5:.5 3:.5 0:.5 4:.5 6:1'][i % 4], 62, 0, 1.6)
    a = '0:1.5 1:.5 2:1 3:1 | 4:2 3:1 2:1 | 1:1.5 2:.5 1:1 -1:1 | 0:4'
    b = '4:1.5 5:.5 6:2 | 5:1 4:1 3:2 | 2:1.5 3:.5 2:1 1:1 | 0:4'
    for at, t in ((32, a), (48, a), (80, b), (96, b), (112, a)): p.line(voice, at, s, t, 78, 0, 1.02); p.line(lur, at, s, t, 46, 0, 1) if at in (48, 96, 112) else None
    return p


def mongols():
    p = Piece(108, 12)
    fiddle, low, drone, hoof, drum = p.part(FIDDLE, 90, 54, 80), p.part(CELLO, 70, 76), p.part(VOICES, 44, 64, 110), p.part(DRUMS, 54, 80), p.part(TAIKO, 72)
    s = [57, 60, 62, 64, 67]
    p.hum(drone, 0, 196, [33, 45], 60, 8)
    p.beat(hoof, 16, 192, [(0, 77, 62), (.5, 76, 34), (.75, 76, 42), (1, 77, 52), (1.5, 76, 34), (1.75, 76, 42)], 2)
    p.beat(drum, 48, 192, [(0, 40, 72), (2.5, 40, 44), (3, 40, 50)], 4)
    p.beat(low, 16, 192, [(0, 45, 62), (.75, 45, 40), (1, 52, 52), (1.75, 52, 38)], 2)
    a = '5:3 4:1 | 3:2 4:1 3:1 | 2:3 1:1 | ~2:4 | 3:3 2:1 | 1:2 2:1 1:1 | 0:8'
    b = '7:3 8:1 | 7:2 6:1 5:1 | 6:3 5:1 | ~5:4 | 4:1 5:1 4:1 3:1 | 2:2 3:1 1:1 | 0:8'
    for at, t, up in ((4, a, 0), (40, a, 0), (72, b, 0), (104, a, 12), (136, b, 0), (164, a, 0)): p.line(fiddle, at, s, t, 78, up, 1.02)
    return p


def africa():
    p = Piece(112, 13)
    thumb, low, voice, drum, shaker = p.part(KALIMBA, 104, 50), p.part(12, 72, 74), p.part(VOICES, 58, 64, 100), p.part(DRUMS, 80, 60), p.part(DRUMS, 80, 60)
    s = [60, 62, 64, 67, 69]
    p.beat(shaker, 8, 208, [(0, 82, 40), (.5, 82, 24), (1, 82, 34), (1.5, 82, 24)], 2)
    p.beat(drum, 24, 208, [(0, 64, 78), (.75, 63, 48), (1.5, 63, 56), (2, 64, 62), (2.5, 62, 44), (3, 63, 60), (3.5, 62, 42)], 4)
    ring = ['5:.5 3:.5 4:.5 2:.5 3:.5 0:.5 2:1', '5:.5 3:.5 6:.5 4:.5 3:.5 1:.5 2:1', '7:.5 5:.5 6:.5 4:.5 5:.5 3:.5 4:1', '5:.5 3:.5 4:.5 2:.5 1:.5 2:.5 0:1']
    for i in range(51): p.line(thumb, i * 4, s, ring[i % 4], 74, 0, 1.6)
    for i in range(46): p.line(low, 16 + i * 4, s, ['0:1.5 3:1 0:1.5', '1:1.5 4:1 1:1.5', '3:1.5 5:1 3:1.5', '0:1.5 2:1 0:1.5'][i % 4], 60, -12)
    a, b = '5:2 4:1 3:1 | 4:3 3:1 | 2:2 3:1 1:1 | 0:4', '7:2 6:1 5:1 | 6:3 5:1 | 4:2 3:1 2:1 | 0:4'
    for at, t in ((48, a), (64, a), (96, b), (112, a), (144, b), (160, b), (176, a)): p.line(voice, at, s, t, 74); p.line(voice, at, s, t, 56, -12)
    return p


def andes():
    p = Piece(84, 14)
    pipes, second, strum, drum, shell = p.part(PAN, 98, 50, 90), p.part(PAN, 70, 84, 90), p.part(OCARINA, 44, 70, 100), p.part(TAIKO, 86), p.part(DRUMS, 44, 80)
    s = [64, 67, 69, 71, 74]
    p.beat(drum, 0, 152, [(0, 40, 84), (1, 40, 48), (1.5, 40, 54), (2, 40, 72), (3, 40, 52)], 4)
    p.beat(shell, 16, 152, [(0, 70, 44), (.5, 70, 26), (1, 70, 38), (1.5, 70, 26)], 2)
    a = '2:.5 3:.5 5:1 ~4:1 3:1 | 2:.5 3:.5 2:1 0:2 | 2:.5 3:.5 5:1 4:.5 3:.5 2:1 | 1:.5 2:.5 1:1 0:2'
    b = '7:1.5 6:.5 5:1 4:1 | 5:.5 6:.5 5:1 3:2 | 4:1 3:.5 4:.5 3:.5 2:.5 1:1 | 2:.5 1:.5 ~0:3'
    for i, t in enumerate((a, a, b, a, b, b, a, a)):
        p.line(pipes, 8 + i * 16, s, t, 82)
        if i > 0: p.line(second, 8 + i * 16, s, t, 62, -12 if i % 2 else -5)
        if i in (3, 5): p.line(strum, 8 + i * 16, s, t, 60, 12)
    p.line(pipes, 136, s, '2:1 1:1 0:6', 78)
    return p


def mesoamerica():
    p = Piece(90, 15)
    flute, shell, slit, drum, rattle = p.part(OCARINA, 88, 54, 110), p.part(76, 60, 84, 120), p.part(12, 84, 74), p.part(TAIKO, 94), p.part(DRUMS, 48, 50)
    s = [62, 65, 67, 70, 72]
    p.beat(drum, 16, 176, [(0, 38, 88), (.75, 43, 46), (1.5, 43, 56), (2, 38, 74), (3, 43, 60), (3.5, 43, 46)], 4)
    p.beat(slit, 0, 176, [(0, 50, 72), (.5, 55, 52), (1.5, 50, 58), (2, 55, 62), (2.5, 50, 48), (3, 55, 56)], 4)
    p.beat(rattle, 8, 176, [(0, 70, 48), (.5, 70, 28), (1, 70, 38), (1.5, 70, 28)], 2)
    for at in (2, 82, 162): p.line(shell, at, [50], '0:6', 80)
    a = '3:1 4:.5 3:.5 2:2 | 1:1 2:.5 1:.5 0:2 | 2:1 3:1 4:1 5:1 | ~3:4'
    b = '5:1 6:.5 5:.5 4:2 | 3:1 4:.5 3:.5 2:2 | 3:.5 2:.5 1:1 2:1 1:1 | ~0:4'
    for at, t in ((16, a), (32, b), (48, a), (64, b), (96, b), (112, a), (128, a), (144, b)): p.line(flute, at, s, t, 78, 0)
    return p


def polar():
    p = Piece(56, 16)
    ice, pad, strings, bell = p.part(GLOW, 60, 64, 120), p.part(PAD, 56, 50, 120), p.part(STRINGS, 62, 76, 110), p.part(PIANO, 70, 64, 120)
    chords = [(45, 52, 60, 64), (41, 48, 57, 64), (48, 55, 60, 67), (43, 50, 59, 62)] * 3 + [(45, 52, 60, 64), (45, 52, 57, 64)]
    for i, c in enumerate(chords):
        for n in c: p.note(pad, i * 8, 8.4, n, 52); p.note(strings, i * 8, 8.4, n, 44) if i > 3 else None
        p.note(ice, i * 8 + 2, 6, c[-1] + 12, 44)
        for j, n in enumerate((c[2], c[3], c[2] + 12, c[3] + 12)): p.note(bell, i * 8 + j * 1.5 + (i % 2) * .5, 4, n + 12, 46)
    return p


def modern():
    p = Piece(80, 17)
    right, left, strings = p.part(PIANO, 92, 60, 90), p.part(PIANO, 74, 60, 90), p.part(STRINGS, 50, 70, 100)
    s = [60, 62, 64, 65, 67, 69, 71]
    chords = [(41, 48, 57), (43, 50, 59), (45, 52, 60), (40, 47, 55)]
    for i in range(36):
        c = chords[i % 4]
        for j, n in enumerate((c[0], c[1], c[2], c[1], c[0] + 12, c[1], c[2], c[1])): p.note(left, i * 4 + j / 2, 1.4, n, 50)
        if i > 7: [p.note(strings, i * 4, 4.2, n + 12, 44) for n in c]
    a = '4:1.5 5:.5 7:2 | 6:1.5 4:.5 1:2 | 2:1.5 4:.5 7:2 | 6:1 4:1 4:2'
    b = '9:1.5 8:.5 7:2 | 8:1.5 7:.5 6:2 | 7:1 8:1 9:1 7:1 | 6:2 4:2'
    for at, t in ((16, a), (32, a), (48, b), (64, a), (80, b), (96, b), (112, a), (128, a)): p.line(right, at, s, t, 72, 0, 1.1)
    return p


def triremes():
    # The piper gives the stroke to the oars, as on Greek and Roman warships.
    p = Piece(84, 31)
    pipe, drone, lyre, oars, wood, surf = p.part(OBOE, 88, 54, 80), p.part(OBOE, 44, 76, 90), p.part(HARP, 84, 40), p.part(TAIKO, 100), p.part(TOM, 58, 90), p.part(SURF, 46, 64, 100)
    s = [64, 65, 67, 69, 71, 72, 74]
    p.hum(surf, 0, 148, [60], 60, 12)
    p.beat(oars, 4, 144, [(0, 36, 92), (2, 41, 54)], 4)
    p.beat(wood, 20, 144, [(1, 52, 40), (3, 52, 44), (3.5, 52, 30)], 4)
    p.hum(drone, 20, 132, [52], 46, 8)
    a = '0:1.5 1:.5 2:1 3:1 | ~4:3 3:1 | 2:1 3:.5 2:.5 1:1 2:1 | ~0:4'
    b = '4:1.5 5:.5 6:1 4:1 | ~7:3 6:1 | 5:.5 6:.5 5:.5 4:.5 3:1 1:1 | ~0:4'
    for at, t in ((20, a), (36, a), (52, b), (84, a), (100, b), (116, a)): p.line(pipe, at, s, t, 82)
    for at, t in ((68, a), (100, a), (116, b)): p.line(lyre, at, s, t, 80, -12, 2)
    p.line(lyre, 132, s, '4:1 3:1 1:1 0:5', 74, -12, 2)
    return p


def galleys():
    # Drum and trumpets of a war galley, between the shores of the Mediterranean.
    p = Piece(92, 32)
    shawm, brass, lute, oars, side, surf = p.part(SHAWM, 58, 50, 100), p.part(BRASS, 72, 80, 100), p.part(GUITAR, 92, 44), p.part(TAIKO, 104), p.part(TOM, 60, 84), p.part(SURF, 42, 64, 100)
    s = [62, 64, 65, 67, 69, 70, 72]
    p.hum(surf, 0, 164, [60], 60, 12)
    p.beat(oars, 0, 160, [(0, 36, 92), (2, 36, 60), (3, 43, 40)], 4)
    p.beat(side, 32, 160, [(1, 50, 42), (1.5, 50, 34), (2.5, 50, 38), (3.5, 50, 40)], 4)
    for i in range(38): p.line(lute, 8 + i * 4, s, ['0:.5 4:.5 7:.5 4:.5 0:.5 4:.5 7:1', '0:.5 3:.5 5:.5 3:.5 0:.5 3:.5 5:1', '-1:.5 3:.5 6:.5 3:.5 -1:.5 3:.5 6:1', '0:.5 4:.5 7:.5 4:.5 0:.5 4:.5 7:1'][i % 4], 60, -12, 1.5)
    a = '0:1.5 1:.5 2:1 4:1 | 5:1 4:.5 3:.5 4:2 | 3:1 2:.5 1:.5 2:1 -1:1 | 0:4'
    b = '4:1.5 5:.5 7:2 | 8:.5 7:.5 6:.5 5:.5 7:2 | 6:1 5:.5 4:.5 3:1 1:1 | 0:4'
    for at, t, who in ((24, a, lute), (40, a, shawm), (56, b, shawm), (72, a, brass), (88, b, brass), (120, a, shawm), (136, b, shawm)): p.line(who, at, s, t, 80)
    p.line(brass, 136, s, a, 66, -12); p.hum(brass, 152, 160, [50, 57, 62], 66, 8)
    return p


def turtleships():
    p = Piece(138, 33)
    pipe, flute, zither, drum, stick, gong, surf = p.part(SHAWM, 60, 56, 90), p.part(BREATHY, 84, 76, 110), p.part(KOTO, 96, 44), p.part(TAIKO, 104), p.part(TOM, 60, 86), p.part(14, 46, 64, 110), p.part(SURF, 40, 64, 100)
    s = [62, 64, 67, 69, 71]
    p.hum(surf, 0, 228, [60], 58, 12)
    # Four groups of three beats, the common measure of Korean drums.
    p.beat(drum, 12, 216, [(0, 38, 92), (3, 38, 48), (6, 38, 72), (8, 45, 42), (9, 38, 54)], 12)
    p.beat(stick, 24, 216, [(2, 55, 40), (4, 55, 48), (5, 55, 34), (7, 55, 46), (10, 55, 50), (11, 55, 34)], 12)
    p.beat(gong, 0, 217, [(0, 43, 58)], 24)
    a = '2:3 ~3:2 4:1 | 3:3 2:3 | 1:2 2:1 ~3:3 | 2:6'
    b = '5:3 ~6:2 5:1 | 4:2 3:1 4:3 | 3:2 2:1 1:2 0:1 | ~2:6'
    for at, t, who in ((24, a, zither), (48, b, zither), (72, a, flute), (96, b, flute), (120, a, pipe), (144, b, pipe), (168, a, pipe), (192, b, pipe)): p.line(who, at, s, t, 82, 0, 1.6 if who == zither else .97)
    for i in range(12): p.line(zither, 72 + i * 12, s, '0:3 2:2 4:1 5:3 4:2 2:1', 58, -12, 2)
    p.line(zither, 216, s, '4:2 2:2 0:6', 74, 0, 2)
    return p


def strait():
    # The quiet before the tide turns.
    p = Piece(63, 34)
    flute, zither, low, drum, surf = p.part(BREATHY, 92, 60, 120), p.part(KOTO, 92, 44, 90), p.part(CELLO, 50, 80, 100), p.part(TAIKO, 70), p.part(SURF, 50, 64, 100)
    s = [57, 60, 62, 64, 67]
    p.hum(surf, 0, 104, [60], 60, 12); p.hum(low, 8, 96, [45], 44, 8)
    p.beat(drum, 12, 96, [(0, 38, 66), (4, 38, 36), (5, 43, 40)], 6)
    a = '3:2 ~4:1 5:3 | 4:1 3:1 2:1 3:3 | ~2:2 1:1 0:3 | 1:1 2:1 1:1 0:3'
    b = '5:2 6:1 ~7:3 | 6:1 5:1 4:1 5:3 | ~3:2 2:1 3:3 | 2:1 1:1 -1:1 0:3'
    for at, t, who in ((0, a, zither), (24, a, flute), (48, b, flute), (72, a, flute)): p.line(who, at, s, t, 78, 12 if who == flute else 0, 1.5 if who == zither else 1)
    for i in range(12): p.line(zither, 24 + i * 6, s, ['0:1 3:1 5:1 7:1 5:1 3:1', '0:1 2:1 4:1 5:3'][i % 2], 56, 0, 2)
    p.line(zither, 96, s, '3:1 2:1 0:6', 70, 0, 2)
    return p


def caravan():
    # Lute and flute over the slow step of the camels.
    p = Piece(84, 41)
    lute, flute, low, drum, bells = p.part(GUITAR, 96, 48), p.part(BREATHY, 76, 78, 110), p.part(CELLO, 46, 64, 100), p.part(TOM, 66), p.part(DRUMS, 34, 86)
    s = [62, 63, 66, 67, 69, 70, 72]
    p.hum(low, 0, 168, [38, 45], 42, 8)
    p.beat(drum, 8, 160, [(0, 40, 66), (1.5, 47, 36), (2, 40, 48), (3, 47, 42), (3.5, 47, 30)], 4)
    p.beat(bells, 0, 164, [(0, 81, 34), (2, 81, 24)], 4)
    a = '0:1 1:.5 2:.5 ~3:2 | 4:1 3:.5 2:.5 ~3:2 | 2:.5 3:.5 2:.5 1:.5 2:1 1:1 | ~0:4'
    b = '4:1.5 5:.5 ~4:2 | 7:1 6:.5 5:.5 ~4:2 | 5:.5 4:.5 3:.5 2:.5 3:1 1:1 | ~0:4'
    for at, t, who in ((8, a, lute), (24, a, lute), (40, b, lute), (56, a, flute), (72, b, flute), (88, a, lute), (104, b, lute), (120, b, flute), (136, a, flute)): p.line(who, at, s, t, 80)
    for i in range(12): p.line(lute, 56 + i * 4 + (32 if i > 7 else 0), s, ['0:1 4:.5 7:.5 4:1 7:1', '0:1 3:.5 7:.5 3:1 7:1'][i % 2], 52, -12, 1.4)
    p.line(lute, 152, s, '4:1 3:1 2:1 1:1 | 0:6', 70, 0, 2)
    return p


def openocean():
    # A squeezebox and a guitar on a calm night watch.
    p = Piece(108, 42)
    box, guitar, bass, whistle, surf = p.part(REEDS, 62, 74, 90), p.part(GUITAR, 88, 46), p.part(BASS, 72), p.part(RECORDER, 70, 60, 110), p.part(SURF, 52, 64, 100)
    s = [62, 64, 65, 67, 69, 71, 72]
    p.hum(surf, 0, 228, [60], 60, 12)
    # Three beats to the bar in the old Dorian scale. Lowest note of the chord by its step.
    ground = [0, 0, -1, -1, 0, 0, 4, 0]
    for i in range(72):
        r, at = ground[i % 8], 3 + i * 3
        p.line(bass, at, s, '%d:3' % r, 62, -24)
        p.line(guitar, at, s, '%d:1 %d:1 %d:1' % (r, r + 2, r + 4), 54, 0, 2)
    a = '0:2 2:1 | 4:2 5:1 | 6:2 5:1 | 3:3 | 4:2 2:1 | 0:1 1:1 2:1 | 1:3 | 0:3'
    b = '7:2 6:1 | 4:2 2:1 | 3:2 5:1 | 6:3 | 7:1 6:1 4:1 | 2:2 4:1 | 1:2 -1:1 | 0:3'
    for at, t, who in ((27, a, box), (51, a, whistle), (75, b, whistle), (99, a, box), (123, b, box), (147, a, whistle), (171, b, whistle), (195, a, box)): p.line(who, at, s, t, 74, 12 if who == whistle else 0)
    return p


def sledges():
    # Runners on the snow, a low sun and the way back.
    p = Piece(96, 43)
    strings, harp, glow, horn, bells, wind = p.part(STRINGS, 66, 64, 120), p.part(HARP, 84, 44, 110), p.part(GLOW, 42, 84, 120), p.part(HORN, 60, 74, 120), p.part(DRUMS, 34, 88), p.part(PAD, 32, 64, 110)
    s = [57, 59, 60, 62, 64, 65, 67]
    p.beat(bells, 8, 196, [(0, 70, 34), (1, 70, 20), (2, 70, 28), (3, 70, 20)], 4)
    # Chords of A minor, F, C and G, the fifth of each doubled in the wind.
    ground = [(45, 60, 64), (41, 57, 60), (48, 55, 64), (43, 59, 62)]
    for i in range(25):
        low, mid, high = ground[i % 4]
        at = i * 8
        for q in (low, mid, high): p.note(strings, at, 8.1, q, 52)
        p.note(wind, at, 8.1, low + 12, 40)
        for j, q in enumerate((low + 12, mid, high, mid + 12, high, mid, high, mid)): p.note(harp, at + j, 2, q, 50 if j else 60)
    a = '7:3 9:1 11:4 | 10:3 9:1 7:4 | 9:3 8:1 9:4 | 8:3 6:1 8:4'
    b = '11:2 12:2 11:4 | 9:2 10:2 7:4 | 11:3 9:1 8:1 9:3 | 8:4 6:4'
    for at, t, who, up in ((32, a, glow, 0), (64, a, horn, -12), (96, b, horn, -12), (128, a, glow, 0), (160, b, horn, -12)): p.line(who, at, s, t, 66, up, 1)
    p.note(strings, 200, 8, 45, 48); p.note(strings, 200, 8, 57, 48); p.note(glow, 200, 8, 69, 50)
    return p


def longship():
    # Lyre and bone flute over the oars, the coast out of sight.
    p = Piece(88, 44)
    lyre, flute, low, oars, surf = p.part(HARP, 94, 46), p.part(RECORDER, 72, 76, 110), p.part(FIDDLE, 34, 64, 100), p.part(TAIKO, 86), p.part(SURF, 54, 64, 100)
    s = [57, 59, 60, 62, 64, 67]
    p.hum(surf, 0, 172, [60], 62, 12); p.hum(low, 16, 164, [45, 52], 40, 8)
    p.beat(oars, 8, 164, [(0, 36, 80), (2, 41, 44)], 4)
    for i in range(38): p.line(lyre, 12 + i * 4, s, ['0:1 4:1 6:1 4:1', '0:1 3:1 6:1 3:1', '-1:1 3:1 5:1 3:1', '0:1 2:1 4:1 6:1'][i % 4], 52, -12, 2)
    a = '4:2 3:1 2:1 | 3:2 2:1 0:1 | 1:2 3:1 1:1 | 0:4'
    b = '6:2 7:1 6:1 | 5:2 4:1 3:1 | 3:1 4:1 5:1 3:1 | 4:4'
    for at, t, who in ((28, a, lyre), (44, a, flute), (60, b, flute), (76, a, lyre), (92, b, lyre), (108, b, flute), (124, a, flute), (140, a, lyre)): p.line(who, at, s, t, 80, 12 if who == flute else 0, 1.5 if who == lyre else .97)
    p.line(lyre, 164, s, '4:1 2:1 0:6', 66, 0, 2)
    return p


def coasting():
    # From cape to cape in sight of land, for the first voyages and caravans.
    p = Piece(80, 45)
    lyre, bass, pipe, drum, surf = p.part(HARP, 94, 48), p.part(HARP, 74, 76), p.part(OBOE, 52, 72, 110), p.part(TOM, 62), p.part(SURF, 44, 64, 100)
    s = [64, 65, 67, 69, 71, 72, 74]
    p.hum(surf, 0, 156, [60], 60, 12)
    p.beat(drum, 24, 150, [(0, 43, 58), (1, 50, 32), (1.5, 50, 38), (2, 43, 44)], 3)
    for i in range(49): p.line(bass, 3 + i * 3, s, ['0:1 4:1 7:1', '0:1 3:1 5:1', '1:1 3:1 5:1', '0:1 4:1 7:1'][i % 4], 56, -12, 2)
    a = '4:2 5:1 | 3:2 2:1 | 3:1 2:1 1:1 | 0:3'
    b = '7:2 6:1 | 5:1 6:1 5:1 | 3:1 2:1 1:1 | 0:3'
    for at, t, who in ((15, a, lyre), (27, b, lyre), (39, a, pipe), (51, b, pipe), (63, a, lyre), (75, b, pipe), (87, a, pipe), (99, a, lyre), (111, b, lyre), (123, b, pipe), (135, a, lyre)): p.line(who, at, s, t, 78, 0, 1.5 if who == lyre else .97)
    p.line(lyre, 150, s, '4:1 2:1 0:4', 66, 0, 2)
    return p


def horizon():
    # Alone at sea, on a summit or on the way round the world in the present day.
    p = Piece(92, 46)
    piano, strings, glow, bass, tick = p.part(PIANO, 88, 54, 100), p.part(STRINGS, 54, 70, 120), p.part(GLOW, 40, 84, 120), p.part(BASS, 70), p.part(DRUMS, 28, 78)
    s = [62, 64, 66, 67, 69, 71, 73]
    # B minor, G, D and A.
    ground = [(47, 62, 66, 71), (43, 62, 67, 71), (50, 62, 66, 69), (45, 61, 64, 69)]
    for i in range(24):
        low, *up = ground[i % 4]
        at = i * 8
        p.note(bass, at, 7.6, low - (12 if low > 47 else 0), 62)
        for q in up: p.note(strings, at, 8.1, q, 46)
        for j in range(16): p.note(piano, at + j / 2, 1.2, up[(0, 1, 2, 1)[j % 4]], 48 if j % 8 else 58)
    p.beat(tick, 32, 176, [(1, 42, 30), (3, 42, 34), (3.5, 42, 22)], 4)
    a = '9:3 8:1 5:4 | 7:3 5:1 3:4 | 4:3 7:1 9:4 | 8:4 4:4'
    b = '12:3 11:1 9:4 | 10:3 9:1 5:4 | 11:3 9:1 7:4 | 8:2 9:2 4:4'
    for at, t, who in ((32, a, piano), (64, b, piano), (96, a, glow), (128, b, piano)): p.line(who, at, s, t, 72, 0, 1.1)
    for q in (35, 47, 62, 66, 71): p.note(strings if q > 50 else bass, 192, 7, q, 46)
    return p


# ---- Old notes ----

def greece():
    # The song on the stele of Seikilos, four lines of twelve short beats, in a modern reading of its signs.
    pitch = dict(e=64, f=66, g=67, a=69, b=71, c=73, d=74, h=76)
    song = 'a1 h2 h3 c1 d1 h1 d3 c2 d1 h1 d1 c1 b1 a2 b1 g2 a2 c1 h1 d1 c1 d1 c1 a1 b1 g2 a1 c1 b1 d1 h1 c2 a1 a1 a1 f1 e1'
    p = Piece(132, 18)
    lyre, voice, bass, pipe = p.part(HARP, 100, 48), p.part(VOICES, 74, 64, 100), p.part(HARP, 74, 74), p.part(OBOE, 46, 84, 100)
    def sing(part, at, up=0, loud=80, hold=1):
        for n in song.split():
            p.note(part, at, int(n[1]) * hold, pitch[n[0]] + up, loud); at += int(n[1])
    for i in range(5):
        at = 6 + i * 54
        if i != 1: sing(lyre, at, 0, 82 if i in (0, 3) else 60, 2)
        if i in (1, 2, 4): sing(voice, at, -12 if i == 4 else 0, 76)
        if i in (3, 4): sing(pipe, at, 0, 60)
        for j in range(9):
            if i: p.note(bass, at + j * 6, 6, 45 if j % 4 != 3 else 40, 60); p.note(bass, at + j * 6 + 3, 3, 52, 46)
    return p


def medieval():
    # Ut queant laxis, the hymn to Saint John from which the names of the notes come. As in Guido of Arezzo, 11th century.
    pitch = dict(C=48, D=50, E=52, F=53, G=55, a=57)
    lines = ['C D F DE D', 'D D C D E E', 'EFG E D EC D', 'F G a G FED D', 'GaG E F G D', 'a G a F Ga a', 'GF D C E D']
    p = Piece(120, 19)
    men, others, organ, bell = p.part(CHOIR, 96, 54, 120), p.part(VOICES, 60, 74, 120), p.part(ORGAN, 34, 64, 120), p.part(14, 34, 64, 120)
    at = 4
    p.note(bell, 0, 8, 62, 50)
    for verse in range(3):
        for line in lines:
            start, words = at, line.split()
            for i, w in enumerate(words):
                for n in w:
                    long = 1.15 if i < len(words) - 1 else 2.4
                    p.note(men, at, long * 1.04, pitch[n] + (12 if verse == 1 else 0), 78)
                    if verse == 2: p.note(others, at, long * 1.04, pitch[n] + 7, 60)
                    at += long
            if verse: [p.note(organ, start, at - start + .5, n, 44) for n in (38, 50)]
            at += 1.2
        p.note(bell, at, 8, 62, 44); at += 3
    return p


def played(source, bpm, programs, seconds=LONGEST, up=0, drum=None, loud=76, volume=84, echo=70, hold=.96, plain=False):
    """A score with one instrument for each part. Plain leaves out the repeats, where the parts would drift apart."""
    import music21
    score = music21.converter.parse(source, format='abc') if source.startswith('X:') else music21.corpus.parse(source)
    if isinstance(score, music21.stream.Opus):
        whole = music21.stream.Score()
        for one in score.scores: whole.insert(0, one.parts[0])
        score = whole
    if plain:
        score = score.toSoundingPitch()
        # A bar with a wrong length in one part must not shift the rest of that part.
        for bar in zip(*(list(part.getElementsByClass('Measure')) for part in score.parts)):
            start = sorted(float(m.offset) for m in bar)[len(bar) // 2]
            for part, m in zip(score.parts, bar): part.setElementOffset(m, start)
    p = Piece(bpm, 20)
    end = 0
    for i, part in enumerate(score.parts):
        try: part = part if plain else part.expandRepeats()
        except Exception: pass
        program = programs[i % len(programs)]
        channel = p.part(program, volume, 44 + 40 * i // max(1, len(score.parts) - 1), echo)
        for n in part.stripTies().flatten().notes:
            at, long = float(n.offset), float(n.quarterLength)
            if not long: continue
            for q in n.pitches: p.note(channel, at, long * hold, q.midi + up, loud + (6 if at % 4 == 0 else 0))
            end = max(end, at + long)
    p.end = min(end, seconds * bpm / 60)
    if drum: drum(p, end)
    p.notes = [n for n in p.notes if n[0] < p.end]
    return p


WHITE_COCKADE = '''X:1
T:The White Cockade
M:C|
L:1/8
K:G
AG|B2B2 B2AG|B2B2 B2g2|B2B2 B2AG|AGAB A2GA|B2B2 cBAG|A2B2 g2fg|a2gf g2fe|d2B2 B2:|
|:Bc|d2B2 g2B2|d2d2 d2e2|d2cB g2fg|a2A2 A2GA|B2B2 cBAG|A2B2 g2fg|a2gf g2fe|d2B2 B2:|
'''
HORNPIPE = '''X:1
T:Staten Island Hornpipe
M:C|
L:1/8
K:D
AG|FDFG A2A2|defd c2Ac|B2GB A2FA|G2E2 E2AG|FDFG A2A2|defd c2A2|d2d2 efge|f2d2 d2fg|
a2fa g2eg|f2df e2A2|=c2c2 efge|=c2c2 efge|a2fa g2eg|f2df e2A2|d2d2 efge|f2d2 d2|
'''
HIGHLAND = '''X:1
T:A Favourite Highland Air
M:C
L:1/8
K:D
D<DD>F A>B d2|B>AB>F A>B d2|D<DD>F A>B d2|B>Ad>B A>FED|D<DD>F A>B d2|B>AB>F A>B d2|
d3/2e/4f/4 g>f e>d c2|B>Ad>B A>FEF|
D<DD>F A>B d2|B>AB>F A>B d2|d3/2e/4f/4 g>f e>d c2|B>Ad>B A>FD<E|
'''
SPANISH = '''X:1
T:Spanish Dance
M:2/4
L:1/16
K:D
ag|f2b2e2a2|d3ef2a2|g2bagfed|cdecA2ag|f2b2e2a2|d2e2f2a2|b2g2e2c2|d2d2d2z2|
f2fff2f2|f2e2e4|g2ggg2g2|g2f2f4|g2bggbgb|f2afafaf|g2e2d2c2|d2d2d4|
d'2d'd'd'2d'2|d'2c'2c'4|b2bbb2b2|b2a2a4|g2bggbgb|f2afafaf|b2g2e2c2|d2d2d2|
'''


KONG_CHRISTIAN = '''X:1
T:Kong Christian stod ved højen mast
M:4/4
L:1/4
K:C
G|cCEG|c>def|e2d2|c2ze|e/d/c/B/ d/c/B/A/|B>cdd|gdBG|d>DDg|g^f/e/de|ed/c/Bc|B2A2|G2zG|cCEG|A>_BAA|f>ed>c|BAGG|c2d2|e>fgf|e2d2|c2z|
'''
NELSON = '''X:1
T:Nelson's Victory
M:C|
L:1/8
K:G
''' + '''D2GFGABc|d2fdgdBG|E2cBAGFA|GFGEDCB,A,|G,2GFGABc|dgfagdBG|EcecBAGF|G2G2G2z2|
''' * 2 + '''BdgdcBcd|ecBcA^GAB|cfafdcBc|dFGEDCB,A,|BdgdcBcd|egfagdBG|EcecBAGF|G2G2G2z2|
''' * 2
HULL = '''X:1
T:Hull's Victory
M:C|
L:1/8
K:D
''' + '''A2|dAdfdAdf|fedcd2FG|A2ABA2G2|FGEFD2A2|dAdfdAdf|e2e2e3d|dcBAGAB^G|A2A2A2|
''' * 2 + '''A2|dcdefedc|B2G2G2cd|e^defgfed|c2A2A2Bc|dAdfdAdf|eAegeAeg|fedfedce|d2d2d2|
''' * 2
SAILOR = '''X:1
T:The Drunken Sailor
M:2/4
L:1/8
K:G
''' + '''D|GG/G/GG/G/|BdBG|AA/A/AA/A/|FAFD|GG/G/GG/G/|BdBG|egf/g/a/f/|g2z|
''' * 2 + '''d|g>aba/g/|fafd|e>fgf/e/|dgdB|c/B/c/d/ed/c/|Bdgd|egf/g/a/f/|g2z|
''' * 2 + '''z|ee/e/ee/e/|eGce|dd/d/dd/d/|dGcd|ee/e/ee/e/|efga|gedB|A2A|
''' * 2


GIRL = '''X:1
T:The Girl I Left Behind Me
M:2/4
L:1/16
K:G
''' + '''e2|d2B2cBAG|A2G2E3D|G2G2GABc|d4B2e2|d2B2cBAG|A2G2E3G|F2A2D2EF|G2z2G2|
''' * 2 + '''G2|B2d2e2f2|gfedcBAG|B2d2e2f2|g4f2g2|e2d2cBAG|A2G2E3G|F2A2D2EF|G2z2G2|
''' * 2
CALIFORNIA = '''X:1
T:Off to California
M:2/4
L:1/16
K:G
''' + '''(3DEF|G>FG>BA>GE>D|G>Bd>ge2(3def|g>fg>de>dB>G|A>BA>GE2(3DEF|G>FG>BA>GE>D|G>Bd>ge2(3def|g>fg>de>dB>G|A>BA>FG2|
''' * 2 + '''(3def|g>fe>gf>ed>f|e>de>fe>dB>d|g>fg>de>dB>G|A>BA>GE2D2|(3GAGB>GA>GE>D|G>Bd>ge2(3def|g>fg>de>dB>G|A>BA>FG2|
''' * 2
RAMBLING = '''X:1
T:The Rambling Sailor
M:C|
L:1/8
K:D
Ac|dB(3BBBcBcA|dcdAFDFA|(3dddBdcBAF|AGFDEFAc|dcBdcBcA|dcdAGFEF|(3DDDFEDFAF|GABcdcBc|
dcdefefg|a2abagfe|dcdefegf|efedcABc|d2defefg|a2abagfe|dB(3BBBcBcA|dAFDGABc|
defedcdA|BdAFGABc|(3dddfedefg|agabagfe|defedcdA|BdAFGFEF|(3DDDFEDFAF|GABcd2|
'''
SHIPS = '''X:1
T:The Ships Are Sailing
M:C|
L:1/8
K:Edor
BA|BeedBcdB|A2FDADFD|E^DEFGFGA|Beefgfed|BeedBcdB|A2FDADFD|E^DEFGFGA|Bee^de2|
ef|gfgabgeg|fefgafdf|gfgabgeg|afdfe2ef|gfgabgeg|fefgafdf|ggbgffaf|egfagfed|
'''


def corpus(file, number):
    """One tune out of a collection in the corpus, as text."""
    import music21
    text = open(os.path.join(os.path.dirname(music21.__file__), 'corpus', file), encoding='utf-8', errors='replace').read()
    return next(t for t in re.split(r'\n(?=X:)', text) if re.match(r'\s*X:\s*%s\s' % number, t))


def chords(text, start, step, bass=BASS, high=STRINGS, every=0, loud=54):
    """Accompanies a tune. One chord for each step, held, or struck again after every so many beats."""
    steps = dict(C=36, D=38, E=40, F=41, G=43, A=45, B=47)
    def add(p, end):
        low, up = p.part(bass, 80, 72), p.part(high, 62, 56, 90)
        for i in range(int((end - start) // step) + 1):
            name = text.split()[i % len(text.split())]
            root, at, third = steps[name[0]], start + i * step, 3 if name.endswith('m') else 4
            p.note(low, at, step * .9, root, loud + 14)
            tones = [48 + (root + n) % 12 + (12 if (root + n) % 12 < 4 else 0) for n in (0, third, 7)]
            for b in ([every / 2 + every * n for n in range(int(step / every))] if every else [0]):
                for q in tones: p.note(up, at + b, every * .4 if every else step * .97, q, loud)
    return add


def drone(*pitches, beat=4, start=1):
    # Pipes that hold one note and a soft drum, for tunes that need no chords.
    def add(p, end):
        pipes, drum = p.part(REEDS, 46, 84, 80), p.part(TOM, 58, 50)
        p.hum(pipes, 0, end, pitches, 46, 8)
        p.beat(drum, start, end, [(0, 43, 60), (beat * .375, 48, 32), (beat / 2, 43, 46), (beat * .75, 48, 36)], beat)
    return add


def anthem(p, end):
    # Horns alone first, then the whole band. The melody is all there is so far.
    half = end / 2
    trumpet, drum = p.part(BRASS, 74, 78, 100), p.part(DRUMS, 60)
    for at, long, pitch, loud, part in list(p.notes):
        if at > half - .5: p.note(trumpet, at, long, pitch, 84)
    p.beat(drum, half + 1, end, [(0, 35, 70), (2, 35, 58), (3, 38, 40), (3.5, 38, 34)], 4)
    chords('C C C C C G C C C D G G G G D D G G C G G D G G C C F F Dm D G G C G C C C G C C', 1, 2, TUBA, HORN)(p, end)


def both(*parts):
    def add(p, end):
        for part in parts: part(p, end)
    return add


def again(text, times):
    """The tune several times in one text."""
    head, tune = text.split('K:', 1)
    key, _, tune = tune.partition('\n')
    return head + 'K:' + key + '\n' + tune * times


def fifes(p, end):
    drum = p.part(DRUMS, 74, 64)
    p.beat(drum, 1, end, [(0, 38, 62), (.5, 38, 34), (.75, 38, 38), (1, 38, 54), (1.5, 38, 36), (2, 38, 60), (2.5, 38, 36), (3, 38, 50), (3.25, 38, 32), (3.5, 38, 38), (3.75, 38, 34)], 4)
    p.beat(drum, 1, end, [(0, 35, 80), (2, 35, 66)], 4)


def deck(p, end):
    bass, squeeze = p.part(BASS, 74), p.part(REEDS, 38, 84)
    roots = [38, 38, 43, 45] * 2 + [38, 45, 48, 48, 38, 45, 45, 38]
    for i in range(int(end // 4)):
        r = roots[i % 16]
        for b in (0, 2): p.note(bass, 1 + i * 4 + b, 1.2, r if b == 0 else r + 7 - 12 * (r > 40), 72)
        for b in (1, 3): [p.note(squeeze, 1 + i * 4 + b, .5, r + n, 50) for n in (12, 19)]


def strum(p, end):
    low, clap = p.part(GUITAR, 80, 80), p.part(DRUMS, 50, 40)
    roots = [38, 38, 43, 45, 38, 38, 45, 38, 38, 45, 45, 38, 43, 38, 45, 38, 38, 45, 43, 38, 43, 38, 45, 38]
    for i in range(int(end // 2)):
        r = roots[i % 24]
        p.note(low, .5 + i * 2, 1.4, r, 74)
        for b in (.5, 1, 1.5): [p.note(low, .5 + i * 2 + b, .45, r + n, 48) for n in (12, 16, 19)]
    p.beat(clap, .5, end, [(0, 39, 26), (1, 75, 40), (1.5, 75, 30)], 2)


def hills(p, end):
    pad = p.part(STRINGS, 54, 64, 110)
    p.hum(pad, 0, end, [38, 45, 50], 46, 8)


SCORES = {
    'renaissance': lambda: played('josquin/milleRegrets', 96, [CHOIR, VIOLA, REEDS, CELLO], echo=110, hold=1.01),
    'thirty': lambda: played('bach/bwv80.8', 72, [BRASS, HORN, HORN, TUBA], echo=110, volume=78),
    'louis': lambda: played('corelli/opus3no1/1grave', 54, [VIOLIN, VIOLIN, HARPSICHORD], echo=90),
    'enlightenment': lambda: played('mozart/k458/movement1', 126 * 1.5, [VIOLIN, VIOLIN, VIOLA, CELLO], echo=80),
    'beethoven': lambda: played('beethoven/opus59no3/movement2', 126, [VIOLIN, VIOLIN, VIOLA, CELLO], echo=90),
    'romantic': lambda: played('chopin/mazurka06-2', 150, [PIANO], echo=80),
    'inventions': lambda: played('joplin/maple_leaf_rag', 92, [PIANO], echo=40),
    'revolution': lambda: played(again(WHITE_COCKADE, 2), 176, [PICCOLO], drum=fifes, echo=60),
    'sea': lambda: played(again(HORNPIPE, 4), 168, [VIOLIN], drum=deck, echo=60),
    'britain': lambda: played(again(HIGHLAND, 3), 76, [RECORDER], drum=hills, echo=110, hold=1),
    'heartofoak': lambda: played(again(corpus('airdsAirs/book4.abc', '0686'), 3), 116, [HORN], drum=both(fifes, chords('D D D A G D D D D D D A D A E A A A D D A G D D G D A D', .5, 2, TUBA, BRASS)), echo=90),
    'nelsonsvictory': lambda: played(again(NELSON, 2), 176, [FIDDLE], drum=chords('G G G G C D G D G G D G C D G G ' * 2 + 'G G C A D G D D G G C G C D G G ' * 2, 0, 2, BASS, REEDS, 2), echo=60),
    'hullsvictory': lambda: played(again(HULL, 2), 176, [PICCOLO], up=-12, drum=both(fifes, chords('D D D D D A D D D D A A G E A A ' * 2 + 'D D G G A A A A D D A A D A D D ' * 2, 1, 2, BASS, GUITAR, 2)), echo=60),
    'drunkensailor': lambda: played(again(SAILOR, 2), 112, [VIOLIN], drum=chords('G G D D G G D G ' * 2 + 'G D C G C G D G ' * 2 + 'C C G G C D G D ' * 2, .5, 2, BASS, REEDS, 1), echo=60),
    'kongchristian': lambda: played(again(KONG_CHRISTIAN, 2), 88, [HORN], drum=anthem, echo=100, hold=.98),
    'sweden': lambda: played(corpus('airdsAirs/book3.abc', '0434'), 152, [FLUTE], drum=chords('D D G G D D A A D D G D A A D D ' * 4 + 'D A D A D A A A D A D A D D A D ' * 2 + 'D D G G D D A A D D G D A A D D ' * 8, 0, 2, CELLO, HARPSICHORD, 2, 50), echo=80),
    'cavalcando': lambda: played('trecento/PMFC_06_Piero_2-Chavalcando', 88, [RECORDER, VIOLA], echo=100),
    'lusitano': lambda: played('lusitano/allor_che_ignuda', 92, [CHOIR, VIOLA, CELLO], echo=110, hold=1, plain=True),
    'monteverdi': lambda: played('monteverdi/madrigal.4.6', 112, [VIOLIN, VIOLIN, VIOLA, VIOLA, CELLO], echo=110, hold=1, plain=True),
    'haydn': lambda: played('haydn/opus74no1/movement3', 150, [VIOLIN, VIOLIN, VIOLA, CELLO], echo=80, plain=True),
    'weber': lambda: played('weber/concertino_clarinet', 76, [71, PIANO, PIANO], echo=80, plain=True),
    'aloha': lambda: played('liliuokalani/aloha_oe', 76, [CHOIR, CHOIR, CHOIR, CHOIR, FLUTE, GUITAR, GUITAR], echo=100, plain=True),
    'behindme': lambda: played(again(GIRL, 2), 104, [PICCOLO], up=-12, drum=both(fifes, chords('G C G G G C D G ' * 2 + 'G G G G C C D G ' * 2, .5, 2, BASS, GUITAR, 1)), echo=60),
    'offtocalifornia': lambda: played(again(CALIFORNIA, 2), 80, [FIDDLE], drum=chords('G G G D G G G D G G G D G G G D Em Em G D G G G D Em Em G D G G G D ', .5, 2, BASS, REEDS, 1), echo=60),
    'ramblingsailor': lambda: played(again(RAMBLING, 2), 176, [WHISTLE], drum=drone(38, 45, 50), echo=70),
    'shipsaresailing': lambda: played(again(SHIPS, 4), 184, [FIDDLE], drum=drone(40, 47, 52), echo=60),
    'spanishmarch': lambda: played(again(corpus('airdsAirs/book1.abc', '0186'), 2), 88, [OBOE], drum=drone(38, 45, 50, beat=2, start=0), echo=80),
    'russianmarch': lambda: played(again(corpus('airdsAirs/book4.abc', '0689'), 2), 126, [HORN], drum=both(fifes, chords('D A D D D G A A G D A A D A D D ' * 2 + 'A A A A G D A A D D A A D A D D ', 1, 2, TUBA, BRASS)), echo=90),
    'bolivar': lambda: played(again(SPANISH, 3), 100, [GUITAR], up=-12, drum=strum, echo=70),
}

# Address at the Library of Congress, first and last second (None for the end), and whether it is an old disc with its noise.
BAND, DISC = 'public/navcc/ihas-{0}/ihas-{0}.mp3', 'service/mbrsrs/mbrsjukebox/{0}/{0}.mp3'
RECORDINGS = {name: (place.format(id), start, end, place is DISC) for name, place, id, start, end in (
    ('civilwar', BAND, '100010386', 2, None),
    ('marches', BAND, '100010504', 0.8, None),
    ('ww1', BAND, '100010387', 0, None),
    ('navy', BAND, '100010498', 1.4, None),
    ('ww2', DISC, 'ucsb_victor_18124_01_b17693_07', 0, None),
    ('france', DISC, 'ucsb_col_a1733_01_39538_02', 0, None),
    ('prussia', DISC, 'ucsb_victor_77172_01_b27825_03', 0, None),
    ('empire', DISC, 'ucsb_col_a974_01_19124_02', 0, None),
    ('russia', DISC, 'ucsb_victor_73153_01_b25067_06', 0, None),
    ('scotland', DISC, 'dlc_victor_17920_01_b16787_01', 0, None),
    ('robins', DISC, 'dlc_victor_17760_01_b15594_03', 0.8, None),
    ('machaut', DISC, 'ucsb_victor_45083_01_b15595_04', 0.4, 96),
    ('arcadelt', DISC, 'dlc_victor_17793_01_b15804_02', 1.8, 122.5),
    ('lasso', DISC, 'dlc_victor_17793_01_b15812_02', 1.8, 133.5),
    ('palestrina', DISC, 'dlc_victor_17548_01_b13956_02', 0.3, None),
    ('lully', DISC, 'dlc_victor_1437_01_b24465_06', 0, None),
    ('bach', DISC, 'ucsb_victor_76028_01_c15560_04', 1.8, None),
    ('hallelujah', DISC, 'ucsb_col_a5802_01_48636_02', 1.8, None),
    ('morris', DISC, 'ucsb_col_a3066_01_47105_01', 1.8, 118.5),
    ('pipes', DISC, 'ucsb_victor_18366_01_b19565_02', 0.8, 129.3),
    ('boccherini', DISC, 'dlc_victor_18049_01_b14026_05', 0.4, None),
    ('overture1812', DISC, 'ucsb_col_a5174_01_30375_01', 1.8, None),
    ('polonaise', DISC, 'ucsb_col_a5550_01_36697_04', 1.8, None),
    ('pilgrims', DISC, 'ucsb_col_a5530_01_36847_01', 1.8, None),
    ('jota', DISC, 'ucsb_col_a2090_01_48245_01', 2.8, None),
    ('cimbalom', DISC, 'ucsb_victor_67988_01_b17394_01', 0.4, None),
    ('syrtos', DISC, 'jvm_victor_72072_01_b21344_01', 1.3, None),
    ('arabsong', DISC, 'jvm_victor_69105_01_b18486_02', 1.3, None),
    ('chinaensemble', DISC, 'dgio_victor_7127f_01_b7127_01', 0, None),
    ('chinaduet', DISC, 'dgio_victor_7183d_01_b1772_01', 1.2, None),
    ('quena', DISC, 'jvm_victor_65643_01_l304_01', 1.3, None),
    ('canela', DISC, 'jvm_victor_67010_01_l310_01', 1.3, None),
    ('moses', DISC, 'dlc_victor_17688_01_b15167_01', 0.3, None),
    ('banjo', DISC, 'ucsb_victor_16127_01_b6504_01', 1.2, 134.7),
    ('tipperary', DISC, 'dlc_victor_896_01_b15415_01', 0.2, None),
    ('chanties', DISC, 'ucsb_col_a1559_01_39173_04', 0, None),
    ('seasongs', DISC, 'ucsb_victor_35351_01_c13723_04', 0.6, 111.2),
    ('nelson', DISC, 'dlc_victor_31706_01_c6128_02', 0, None),
    ('biscay', DISC, 'dlc_victor_16033_02_b6144_02', 0.6, None),
    ('hailcolumbia', DISC, 'dlc_victor_17581_01_b13711_02', 0, None),
    ('columbia', DISC, 'dlc_victor_17580_01_b13712_03', 0, None),
    ('jacktar', DISC, 'dlc_victor_2419_01_b240_12', 0, None),
    ('piethein', DISC, 'jvm_victor_69772_01_b20556_01', 1.1, None),
    ('holland', DISC, 'dlc_victor_4200_01_b1833_01', 0, 119),
    ('landsoldat', DISC, 'ucsb_victor_69493_01_b19995_01', 0.7, None),
    ('garibaldi', DISC, 'ucsb_victor_72357_01_b22853_01', 0.8, 140),
    ('santalucia', DISC, 'ucsb_col_a2009_01_46718_02', 0.6, None),
    ('radetzky', DISC, 'ucsb_victor_5300_01_e4801_01', 0, None),
    ('japanesenavy', DISC, 'ucsb_victor_73986_01_b28263_02', 0.9, None),
    ('accordion', DISC, 'ucsb_col_a3566_01_79831_02', 1, None),
)}
NEW = dict(stone=stone, mesopotamia=mesopotamia, egypt=egypt, rome=rome, china=china, india=india, caliphates=caliphates, ottoman=ottoman, byzantium=byzantium,
           crusades=crusades, vikings=vikings, mongols=mongols, africa=africa, andes=andes, mesoamerica=mesoamerica, polar=polar, modern=modern, greece=greece, medieval=medieval,
           triremes=triremes, galleys=galleys, turtleships=turtleships, strait=strait,
           caravan=caravan, openocean=openocean, sledges=sledges, longship=longship, coasting=coasting, horizon=horizon)


def download(address, file):
    # The Library refuses requests without the name of the program.
    request = urllib.request.Request(address, headers={'User-Agent': 'MapHistoryMusic/1.0'})
    with urllib.request.urlopen(request, timeout=60) as sound, open(file, 'wb') as out: out.write(sound.read())


def encode(source, target, start=0, end=None, old=False):
    long = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source]))
    end = min(end or long, long, start + LONGEST + 5)
    quiet = 'highpass=f=90,lowpass=f=5200,afftdn=nr=14:nf=-32,' if old else ''
    fade = 'afade=t=in:d=0.4,afade=t=out:st=%.2f:d=4' % (end - start - 4)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(start), '-t', str(end - start), '-i', source, '-af', quiet + 'loudnorm=I=-20:TP=-2:LRA=9,' + fade,
                    # Old discs hold nothing above 5 kHz, so half the samples are enough.
                    '-ar', '22050' if old else '44100', '-ac', '1' if old else '2', '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '48k' if old else '96k', target], check=True)


def make(name, folder):
    target = os.path.join(OUT, name + '.mp3')
    if name in RECORDINGS:
        address, start, end, old = RECORDINGS[name]
        file = os.path.join(folder, name + '.mp3')
        if not os.path.exists(file): download(TILE + address, file)
        return encode(file, target, start, end, old)
    piece = (NEW.get(name) or SCORES[name])()
    with tempfile.TemporaryDirectory() as t:
        piece.save(t + '/a.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.5', '-r', '44100', '-o', 'synth.reverb.room-size=.7', '-o', 'synth.reverb.level=.6',
                        '-F', t + '/a.wav', FONT, t + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        encode(t + '/a.wav', target, max(0, min(at for at, *_ in piece.notes) * 60 / piece.bpm - .1), max(a + long for a, long, *_ in piece.notes) * 60 / piece.bpm + 4)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[2:] or [*NEW, *SCORES, *RECORDINGS]:
        make(name, sys.argv[1])
        print(name, os.path.getsize(os.path.join(OUT, name + '.mp3')) // 1024, 'KB', flush=True)
