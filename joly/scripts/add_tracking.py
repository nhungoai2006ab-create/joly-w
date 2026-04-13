import os
import glob
import re

base_path = "c:/Users/LENOVO/Downloads/joly"
files = glob.glob(os.path.join(base_path, "*_*.html"))

tracking_script_tag = '    <script src="./src/js/tracking.js" defer></script>\n'

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if tracking_script_tag in content:
        print(f"Skipping {os.path.basename(f)} (already has tracker)")
        continue
    
    if '</body>' in content:
        new_content = content.replace('</body>', tracking_script_tag + '</body>')
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f"Added tracker to {os.path.basename(f)}")
    else:
        print(f"No </body> found in {os.path.basename(f)}")
