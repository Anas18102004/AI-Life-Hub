import os

def create_directory_structure():
    base_dirs = [
        'app/api/endpoints',
        'app/api/models',
        'app/api/schemas',
        'app/core',
        'app/db',
        'app/services',
        'app/utils',
        'app/workers',
        'app/integrations',
        'app/agents',
        'app/vector_store',
    ]
    
    # Create base directories
    for directory in base_dirs:
        os.makedirs(directory, exist_ok=True)
        print(f"Created directory: {directory}")
    
    # Create __init__.py files
    for root, dirs, _ in os.walk('app'):
        for dir_name in dirs:
            init_file = os.path.join(root, dir_name, '__init__.py')
            with open(init_file, 'w') as f:
                f.write('')
            print(f"Created: {init_file}")

if __name__ == "__main__":
    create_directory_structure()
