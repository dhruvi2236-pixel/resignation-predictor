#!/usr/bin/env python
"""Test Pydantic Settings behavior with backend_cors_origins."""

import os
import sys
import json

print("=" * 60)
print("PYDANTIC SETTINGS DESERIALIZATION TEST")
print("=" * 60)

# Test 1: No env var set
print("\nTest 1: No BACKEND_CORS_ORIGINS env var set")
print("-" * 60)
if 'BACKEND_CORS_ORIGINS' in os.environ:
    del os.environ['BACKEND_CORS_ORIGINS']

try:
    from app.core.config import settings
    print(f"✓ SUCCESS")
    print(f"  backend_cors_origins = {settings.backend_cors_origins}")
    print(f"  type = {type(settings.backend_cors_origins)}")
except Exception as e:
    print(f"✗ ERROR: {type(e).__name__}")
    print(f"  {str(e)[:200]}")
    sys.exit(1)

# Test 2: Empty string (what Render might be doing)
print("\nTest 2: BACKEND_CORS_ORIGINS = '' (empty string)")
print("-" * 60)
os.environ['BACKEND_CORS_ORIGINS'] = ''

try:
    import importlib
    import app.core.config
    importlib.reload(app.core.config)
    from app.core.config import settings
    print(f"✓ SUCCESS")
    print(f"  backend_cors_origins = {settings.backend_cors_origins}")
except Exception as e:
    print(f"✗ ERROR: {type(e).__name__}")
    print(f"  {str(e)[:200]}")

# Test 3: Valid JSON array
print("\nTest 3: BACKEND_CORS_ORIGINS = '[\"http://localhost:3000\"]'")
print("-" * 60)
os.environ['BACKEND_CORS_ORIGINS'] = '["http://localhost:3000"]'

try:
    importlib.reload(app.core.config)
    from app.core.config import settings
    print(f"✓ SUCCESS")
    print(f"  backend_cors_origins = {settings.backend_cors_origins}")
except Exception as e:
    print(f"✗ ERROR: {type(e).__name__}")
    print(f"  {str(e)[:200]}")

# Test 4: Comma-separated
print("\nTest 4: BACKEND_CORS_ORIGINS = 'http://localhost:3000'")
print("-" * 60)
os.environ['BACKEND_CORS_ORIGINS'] = 'http://localhost:3000'

try:
    importlib.reload(app.core.config)
    from app.core.config import settings
    print(f"✓ SUCCESS")
    print(f"  backend_cors_origins = {settings.backend_cors_origins}")
except Exception as e:
    print(f"✗ ERROR: {type(e).__name__}")
    print(f"  {str(e)[:200]}")

print("\n" + "=" * 60)
print("CONCLUSION: The issue occurs at which stage?")
print("=" * 60)
