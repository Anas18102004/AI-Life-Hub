import os
from pathlib import Path

def create_structure():
    base_dir = Path(__file__).parent
    
    # Main directories
    dirs = [
        "app/api",
        "app/core",
        "app/db",
        "app/agents",
        "app/services",
        "app/sdk",
        "app/workers",
        "tests"
    ]
    
    # Create directories
    for dir_path in dirs:
        (base_dir / dir_path).mkdir(parents=True, exist_ok=True)
    
    # Create __init__.py files
    for root, dirs, _ in os.walk(base_dir / "app"):
        if "__pycache__" not in root:
            init_file = Path(root) / "__init__.py"
            init_file.touch(exist_ok=True)
    
    # Create test __init__.py
    (base_dir / "tests" / "__init__.py").touch(exist_ok=True)
    
    print("Project structure created successfully!")

if __name__ == "__main__":
    create_structure()
