"""Comprehensive codebase validation"""
import sys
import os

print("=" * 60)
print("🔍 AURA CODEBASE VALIDATION")
print("=" * 60)

errors = []
warnings = []

# Test 1: Check all critical imports
print("\n1️⃣  Testing Critical Imports...")
try:
    from app.config import settings
    print("   ✓ Config")
except Exception as e:
    errors.append(f"Config import failed: {e}")
    print(f"   ✗ Config: {e}")

try:
    from app.db.database import db, get_database
    print("   ✓ Database")
except Exception as e:
    errors.append(f"Database import failed: {e}")
    print(f"   ✗ Database: {e}")

try:
    from app.models.user import UserInDB
    from app.models.task import TaskInDB
    from app.models.integration import IntegrationInDB
    from app.models.sdk import SDKSession
    print("   ✓ All Models")
except Exception as e:
    errors.append(f"Models import failed: {e}")
    print(f"   ✗ Models: {e}")

try:
    from app.db.task_repository import task_repository
    from app.db.sdk_repository import sdk_repository
    from app.db.integration_repository import integration_repository
    print("   ✓ All Repositories")
except Exception as e:
    errors.append(f"Repositories import failed: {e}")
    print(f"   ✗ Repositories: {e}")

try:
    from app.agents.workflow import AuraWorkflow
    print("   ✓ Agent Workflow")
except Exception as e:
    errors.append(f"Agent workflow import failed: {e}")
    print(f"   ✗ Agent Workflow: {e}")

try:
    from app.api.routes_auth import router as auth_router
    from app.api.routes_agent import router as agent_router
    from app.api.routes_tasks import router as tasks_router
    from app.api.routes_speech import router as speech_router
    from app.api.routes_integrations import router as integrations_router
    from app.api.routes_sdk import router as sdk_router
    print("   ✓ All API Routes")
except Exception as e:
    errors.append(f"API routes import failed: {e}")
    print(f"   ✗ API Routes: {e}")

try:
    from app.main import app
    print("   ✓ Main Application")
except Exception as e:
    errors.append(f"Main app import failed: {e}")
    print(f"   ✗ Main Application: {e}")

# Test 2: Check configuration
print("\n2️⃣  Checking Configuration...")
try:
    from app.config import settings
    
    required_settings = [
        'MONGODB_URI', 'MONGODB_NAME', 'SECRET_KEY', 
        'GEMINI_API_KEY', 'DEEPGRAM_API_KEY'
    ]
    
    for setting in required_settings:
        value = getattr(settings, setting, None)
        if value:
            print(f"   ✓ {setting}")
        else:
            warnings.append(f"{setting} not configured")
            print(f"   ⚠ {setting} (not set)")
    
    # Check SDK keys
    if settings.SDK_API_KEY and settings.SDK_SECRET_KEY:
        print(f"   ✓ SDK_API_KEY")
        print(f"   ✓ SDK_SECRET_KEY")
    else:
        warnings.append("SDK keys not configured")
        print(f"   ⚠ SDK keys (not set)")
        
except Exception as e:
    errors.append(f"Configuration check failed: {e}")
    print(f"   ✗ Configuration: {e}")

# Test 3: Check file structure
print("\n3️⃣  Checking File Structure...")
critical_files = [
    'app/main.py',
    'app/config.py',
    'app/db/database.py',
    'app/models/user.py',
    'app/models/task.py',
    'app/models/sdk.py',
    'app/api/v1/endpoints/sdk.py',
    'app/agents/workflow.py',
    '.env'
]

for file_path in critical_files:
    if os.path.exists(file_path):
        print(f"   ✓ {file_path}")
    else:
        errors.append(f"Missing file: {file_path}")
        print(f"   ✗ {file_path} (missing)")

# Test 4: Check for common issues
print("\n4️⃣  Checking for Common Issues...")

# Check for old import patterns (Windows compatible)
try:
    import glob
    old_imports_found = False
    for py_file in glob.glob('app/**/*.py', recursive=True):
        try:
            with open(py_file, 'r', encoding='utf-8') as f:
                content = f.read()
                if 'from app.core.config import' in content:
                    old_imports_found = True
                    warnings.append(f"Old import in {py_file}")
        except:
            pass
    
    if old_imports_found:
        print(f"   ⚠ Old import pattern found in some files")
    else:
        print(f"   ✓ No old import patterns")
except Exception as e:
    print(f"   ⚠ Could not check imports: {e}")

# Test 5: MongoDB connection
print("\n5️⃣  Checking MongoDB...")
try:
    import subprocess
    result = subprocess.run(['mongod', '--version'], capture_output=True, text=True, timeout=5)
    if result.returncode == 0:
        print(f"   ✓ MongoDB installed")
    else:
        warnings.append("MongoDB not found")
        print(f"   ⚠ MongoDB not installed or not in PATH")
except Exception as e:
    warnings.append(f"MongoDB check failed: {e}")
    print(f"   ⚠ MongoDB: {e}")

# Summary
print("\n" + "=" * 60)
print("📊 VALIDATION SUMMARY")
print("=" * 60)

if not errors:
    print("✅ NO CRITICAL ERRORS FOUND!")
else:
    print(f"❌ {len(errors)} CRITICAL ERROR(S) FOUND:")
    for i, error in enumerate(errors, 1):
        print(f"   {i}. {error}")

if warnings:
    print(f"\n⚠️  {len(warnings)} WARNING(S):")
    for i, warning in enumerate(warnings, 1):
        print(f"   {i}. {warning}")
else:
    print("\n✨ NO WARNINGS!")

print("\n" + "=" * 60)

if errors:
    print("❌ CODEBASE HAS ISSUES - NEEDS FIXES")
    sys.exit(1)
elif warnings:
    print("⚠️  CODEBASE OK - MINOR WARNINGS")
    sys.exit(0)
else:
    print("✅ CODEBASE PERFECT - READY TO RUN!")
    sys.exit(0)
