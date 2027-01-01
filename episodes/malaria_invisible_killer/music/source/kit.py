"""Shared sample kit (all CC0: VCSL and VSCO 2 Community Edition)."""
import engine as E
from engine import hit, Inst, N

M = "VCSL/Membranophones/Struck Membranophones/"; I = "VCSL/Idiophones/Struck Idiophones/"
A = "VCSL/Aerophones/Edge-blown Aerophones/"; V = "VSCO-2-CE/"
conga = lambda k, s="Conga_HitN_v2", g=1.0: hit(M + f"Conga/{s}_rr*.wav", k, 0.45, g)
darb = lambda k, n=1, v=1, g=1.0: hit(M + f"Darbuka/Darbuka_{n}_hit_vl{v}_rr*.wav", k, 0.35, g)
bongo = lambda k, s="BongoH_Hit1_v2", g=1.0: hit(M + f"Bongos/{s}_rr*.wav", k, 0.3, g)
frame = lambda k, s="HDrumL_Hit_v2", g=1.0: hit(M + f"Frame Drum/{s}_rr*.wav", k, 0.6, g)
bassdrum = lambda k, g=1.0: hit(M + "Bass Drum 1/BDrumNew_hit_v3_rr*.wav", k, 0.6, g)
clap = lambda k, g=1.0: hit(I + "Claps/Clap_rr*.wav", k, 0.35, g)
shk = lambda k, d="Down", g=1.0: hit(I + f"Shaker, Small/Mid_ShakerHighFaster_{d}_rr*.wav", k, 0.14, g)
lshk = lambda k, g=1.0: hit(I + "Shaker, Large/LShaker_Hit_rr*.wav", k, 0.2, g)
cabasa = lambda k, g=1.0: hit(I + "Cabasa/Cabasa1_Hit_rr*.wav", k, 0.18, g)
claves = lambda k, g=1.0: hit(I + "Claves/Claves1_Hit_v2_rr*.wav", k, 0.25, g)
slit = lambda k, w="Lo", g=1.0, tune=0.0: hit(I + f"Slit Drum/LogDrum{w}_MedM_v2_rr*.wav", k, 0.35, g, tune)
wood = lambda k, g=1.0: hit(I + "Woodblock/wood_click_f_rr*.wav", k, 0.15, g)

_c = {}
def inst(name):
    if name not in _c:
        _c[name] = {
            "rec_st": lambda: Inst(A + "Baroque Alto Recorder/Staccato/*.wav"),
            "rec": lambda: Inst(A + "Baroque Alto Recorder/Sustain/*.wav"),
            "flute": lambda: Inst(V + "Woodwinds/Flute/susvib/*.wav"),
            "oboe": lambda: Inst(V + "Woodwinds/Oboe/Vib/*.wav"),
            "oboe_st": lambda: Inst(V + "Woodwinds/Oboe/Stacc/*.wav"),
            "bassoon": lambda: Inst(V + "Woodwinds/Bassoon/stac/*.wav"),
            "balafon": lambda: Inst("VCSL/Idiophones/Struck Idiophones/Balafon/Traditional Mallet/*.wav"),
            "kalimba": lambda: Inst("VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav", r"_([A-G]#?)(-?\d)_k"),
            "marimba": lambda: Inst("VCSL/Idiophones/Struck Idiophones/Marimba/*.wav"),
            "tranh": lambda: Inst("VCSL/Chordophones/Zithers/Dan Tranh/Normal/*.wav", r"^([A-Ga-g]#?)(-?\d)_"),
            "vc_spic": lambda: Inst(V + "Strings/Cello Section/spic/*.wav", r"spic_([A-G]#?)(-?\d)_"),
            "vc_sus": lambda: Inst(V + "Strings/Cello Section/susvib/*.wav", r"susvib_([A-G]#?)(-?\d)_"),
            "cb_pizz": lambda: Inst(V + "Strings/Solo Contrabass/Pizz/*.wav"),
        }[name]()
    return _c[name]
