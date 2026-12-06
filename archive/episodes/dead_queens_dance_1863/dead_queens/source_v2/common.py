"""V2 shared paths for wind.py (VCSL recorder samples)."""
import os
VCSL = os.environ.get("VCSL_DIR", "/home/user/sgossner/vcsl")
CACHE = os.environ.get("DQ_CACHE", "/tmp/dq_cache")
os.makedirs(CACHE, exist_ok=True)
