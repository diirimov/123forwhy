"""Locations. Third-party data (all CC0 / free-use) lives outside the repository; tools/fetch_deps.sh fetches it."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MPFB = os.environ.get('MPFB_DATA', '/home/user/makehumancommunity/mpfb2/src/mpfb/data')
CMU = os.environ.get('CMU_MOCAP', '/home/user/una-dinosauria/cmu-mocap')
CACHE = os.environ.get('POMPEII_CACHE', '/home/user/.cache/pompeii3d')
os.makedirs(CACHE, exist_ok=True)
