"""Test if all imports work"""
import sys

print("Testing imports...")

try:
    print("1. Testing config...")
    from app.config import settings
    print("   ✓ Config OK")
except Exception as e:
    print(f"   ✗ Config failed: {e}")
    sys.exit(1)

try:
    print("2. Testing database...")
    from app.db.database import db
    print("   ✓ Database OK")
except Exception as e:
    print(f"   ✗ Database failed: {e}")
    sys.exit(1)

try:
    print("3. Testing models...")
    from app.models.user import UserInDB
    from app.models.task import TaskInDB
    from app.models.integration import IntegrationInDB
    from app.models.sdk import SDKSession
    print("   ✓ Models OK")
except Exception as e:
    print(f"   ✗ Models failed: {e}")
    sys.exit(1)

try:
    print("4. Testing agents...")
    from app.agents.workflow import AuraWorkflow
    print("   ✓ Agents OK")
except Exception as e:
    print(f"   ✗ Agents failed: {e}")
    sys.exit(1)

try:
    print("5. Testing routes...")
    from app.api.routes_auth import router as auth_router
    from app.api.routes_agent import router as agent_router
    from app.api.routes_tasks import router as tasks_router
    print("   ✓ Routes OK")
except Exception as e:
    print(f"   ✗ Routes failed: {e}")
    sys.exit(1)

try:
    print("6. Testing main app...")
    from app.main import app
    print("   ✓ Main app OK")
except Exception as e:
    print(f"   ✗ Main app failed: {e}")
    sys.exit(1)

print("\n✅ All imports successful!")
print("Server should start without errors.")
