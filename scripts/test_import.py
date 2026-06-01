import importlib
import traceback
import sys
from pathlib import Path

# Ensure repo root is on sys.path so 'app' package can be imported when running
# this script from the scripts/ directory.
repo_root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(repo_root))

try:
    importlib.import_module('app.main')
    print('import succeeded')
except Exception:
    traceback.print_exc()
    raise
