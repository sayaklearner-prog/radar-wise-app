import re
import os

with open('index.js', 'r') as f:
    content = f.read()

def extract_function_by_braces(func_name, content):
    # Find the function definition
    # e.g., function AH( or const AH =
    pattern1 = r'function\s+' + func_name + r'\s*\('
    pattern2 = r'const\s+' + func_name + r'\s*=\s*\('
    pattern3 = r'const\s+' + func_name + r'\s*=\s*(?:async\s*)?\(\s*\)\s*=>'
    
    match = re.search(pattern1, content)
    if not match:
        match = re.search(pattern2, content)
    if not match:
        match = re.search(pattern3, content)
        
    if not match:
        return None
        
    start_idx = match.start()
    # Now find the first opening brace '{' after start_idx
    brace_start = content.find('{', start_idx)
    if brace_start == -1:
        return None
        
    # Count braces to find the matching closing brace
    count = 1
    idx = brace_start + 1
    while count > 0 and idx < len(content):
        if content[idx] == '{':
            count += 1
        elif content[idx] == '}':
            count -= 1
        idx += 1
        
    return content[start_idx:idx]

funcs = ['AH', 't9', 'lW', 'OH', 'Hge', 'Kge', 'Gge', 'Xge', 'Jge', 'Qge', 'tye', 'rye', 'nye']
output_dir = 'extracted_components'
os.makedirs(output_dir, exist_ok=True)

for func in funcs:
    code = extract_function_by_braces(func, content)
    if code:
        with open(os.path.join(output_dir, f'{func}.js'), 'w') as f_out:
            f_out.write(code)
        print(f'Extracted {func} ({len(code)} chars)')
    else:
        print(f'Could not extract {func}')

# Let's extract mock data definitions
# Typical definitions like: const Sx=[ or var Sx=[ or Sx=[
# Let's find definitions for key variables:
vars_to_find = ['Sx', 'oO', 'Zge', 'eye', 'O0', 'vg', 'uW']
for var in vars_to_find:
    pattern = r'\b' + var + r'\s*=\s*\['
    match = re.search(pattern, content)
    if not match:
        pattern = r'\b' + var + r'\s*=\s*\{'
        match = re.search(pattern, content)
    if match:
        start_idx = match.start()
        # Find ending brace or bracket
        opener = content[match.end() - 1]
        closer = ']' if opener == '[' else '}'
        count = 1
        idx = match.end()
        while count > 0 and idx < len(content):
            if content[idx] == opener:
                count += 1
            elif content[idx] == closer:
                count -= 1
            idx += 1
        var_code = content[start_idx:idx]
        with open(os.path.join(output_dir, f'{var}.json'), 'w') as f_out:
            f_out.write(var_code)
        print(f'Extracted variable {var} ({len(var_code)} chars)')
    else:
        print(f'Could not find variable {var}')

