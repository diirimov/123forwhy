"""python3 check.py DIR v1 v2 v3 [--png OUTDIR] : numbers (and pictures) of the drafts written by render.py --tmp DIR"""
import importlib, json, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from candy import *

q = lambda z: 10 * np.log10(np.mean(z ** 2) + 1e-12)
B_ = lambda x, a, b: bw(x, "band", [a, b], 4, True)
NM = dict(v1="POISONED_CANDY_V1_CURSED_SHOP_SET2", v2="POISONED_CANDY_V2_ARSENIC_WALTZ_SET2", v3="POISONED_CANDY_V3_SWEET_LITTLE_DEATH_SET2")
MOD = dict(v1="v1_shop", v2="v2_waltz", v3="v3_sweet")
LEADS = ("organ", "violins", "mbox_lead", "mbox_top", "pno_mel", "pizz_lead", "pluck", "pluck_q", "vln", "vln_low", "mbox", "lead", "lead_box", "lead_pz", "lead_low")


def picture(path, y, J):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from scipy.signal import spectrogram
    m = y.mean(1)
    f, t, S_ = spectrogram(m, SR, nperseg=4096, noverlap=3584)
    fig, ax = plt.subplots(3, 1, figsize=(20, 12), gridspec_kw=dict(height_ratios=(3, 1.2, 1.2)))
    ax[0].pcolormesh(t, f, 10 * np.log10(S_ + 1e-11), vmin=-100, vmax=-30, shading="auto", cmap="magma")
    ax[0].set_yscale("symlog", linthresh=200)
    ax[0].set_ylim(30, 18000)
    ax[0].axvline(J["drop_s"], color="cyan", lw=1)
    n = int(.05 * SR)
    lv = [q(y[i:i + n]) for i in range(0, len(y) - n, n // 2)]
    ax[1].plot(np.arange(len(lv)) * n / 2 / SR, lv)
    ax[1].set_xlim(0, 15)
    ax[1].set_ylim(-45, -3)
    ax[1].axvline(J["drop_s"], color="r", lw=.8)
    for w, a, b in J["words"]:
        ax[1].text(a, -6, w, fontsize=9)
    ax[2].plot(np.arange(len(m)) / SR, m, lw=.3)
    ax[2].set_xlim(0, 15)
    plt.tight_layout()
    plt.savefig(path, dpi=80)
    plt.close()


def main():
    a = sys.argv[1:]
    png = a[a.index("--png") + 1] if "--png" in a else None
    D = a[0]
    for x in [v for v in a[1:] if v in NM]:
        J = json.load(open(f"{D}/cues/{NM[x]}_BEATMAP.json"))
        y, _ = sf.read(f"{D}/{NM[x]}.wav")
        mu, _ = sf.read(f"{D}/music_only/{NM[x]}_MUSIC.wav")
        d, b = J["drop_s"], J["beat_s"]
        Z = np.load(f"{D}/{x}.npz")
        g = float(Z["gain"])
        s = slice(int(d * SR), int(15 * SR))
        mo = mu[s].mean(1)
        TP = 20 * np.log10(np.abs(resample_poly(y, 4, 1, axis=0)).max())
        print(f"== {x} drop {d} | TP {TP:.2f} dBTP | drop {M.integrated_loudness(mu[s]):.1f} LUFS crest {20 * np.log10(np.abs(mo).max()) - q(mo):.1f} | "
              f"L-R {q(mu[s][:, 0]) - q(mu[s][:, 1]):+.1f} dB, side/mid {q((mu[s][:, 0] - mu[s][:, 1]) / 2) - q(mo):.1f} | whole {M.integrated_loudness(y):.1f}")
        o = np.array([q(B_(mo, f / 2 ** .5, min(f * 2 ** .5, 23000))) for f in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 14000)])
        print("   octaves 31..14k:", " ".join("%.0f" % w for w in o - o.max()), "  (Kuru -17 0 -4 -13 -13 -11 -16 -20 -25; Tetanus -23 0 -8 -13 -7 -8 -11 -17 -25)")
        lo = B_(mo, 30, 150)
        n16 = J["grid_per_bar"]
        e = np.zeros(n16)
        step = 4 * b / n16
        nbar = int((15 - d) / (4 * b))
        for k in range(nbar * n16):
            i = int(k * step * SR)
            e[k % n16] += np.mean(lo[i:i + int(.85 * step * SR)] ** 2)
        e = 10 * np.log10(e)
        print(f"   low end per grid step ({n16}/bar):", " ".join("%.0f" % w for w in e - e.max()))
        lead = sum(Z[k][s] for k in Z.files if k.startswith("b_") and k[2:] in LEADS).mean(1)
        rest = sum(Z[k][s] for k in Z.files if k.startswith("b_") and k[2:] not in LEADS + ("hall", "room", "echo")).mean(1)
        print("   tune over the band 350-4500 Hz: %+.1f dB" % (q(B_(lead, 350, 4500)) - q(B_(rest, 350, 4500))))
        print("   buses LUFS in drop:", " ".join("%s:%.0f" % (k[2:], M.integrated_loudness(Z[k][s]) + 20 * np.log10(g))
                                                 for k in Z.files if k.startswith("b_") and np.isfinite(M.integrated_loudness(Z[k][s]))))
        i = slice(int(.35 * SR), int((d - .05) * SR))
        V, mm = Z["V"][i].mean(1), Z["mus"][i].mean(1)
        w = int(.05 * SR)
        fr = lambda z: np.array([q(p) for p in B_(z, 300, 4000)[: len(z) // w * w].reshape(-1, w)])
        on = fr(V)
        msk = on > on.max() - 22
        diff = (on - fr(mm))[msk]
        print("   narrator over music 300-4000 Hz: median %+.1f, weakest tenth %+.1f dB; music under him %.1f LUFS, narrator %.1f"
              % (np.median(diff), np.percentile(diff, 10), M.integrated_loudness(Z["mus"][i]), M.integrated_loudness(Z["V"][i])))
        sm = [M.integrated_loudness(mu[int(t * SR):int((t + .4) * SR)]) for t in np.arange(0, 14.6, .4)]
        print("   music loudness every .4 s:", " ".join("%.0f" % w for w in sm))
        print("   last 100 ms %.1f dB against the drop; last sample %.4f" % (q(mu[-4800:]) - q(mu[s]), np.abs(y[-1]).max()))
        if png:
            picture(f"{png}/{x}.png", y, J)


main()
