#!/usr/bin/env python
"""Quick test that app.main imports successfully."""

try:
    from app.main import app
    from app.core.config import settings
    print("✓ App and settings imported successfully")
    print(f"  settings.backend_cors_origins = {settings.backend_cors_origins}")
    print(f"  Type: {type(settings.backend_cors_origins)}")
    print("\n✓ CORS configuration working!")
except Exception as e:
    print(f"✗ Error: {e}")
    import traceback
    traceback.print_exc()
