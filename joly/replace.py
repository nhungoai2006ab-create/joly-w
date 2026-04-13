import re

file_path = "src/style.css"
with open(file_path, "r", encoding="utf-8") as f:
    css = f.read()

# Turn all border-radius to 0 globally
css = re.sub(r"border-radius:\s*[^;]+;", "border-radius: 0;", css)

# Update CSS variable values for --radius
css = re.sub(r"--radius-sm:\s*[^;]+;", "--radius-sm: 0;", css)
css = re.sub(r"--radius-md:\s*[^;]+;", "--radius-md: 0;", css)
css = re.sub(r"--radius-lg:\s*[^;]+;", "--radius-lg: 0;", css)
css = re.sub(r"--radius-pill:\s*[^;]+;", "--radius-pill: 0;", css)

# Change .btn padding and styles to brutalist uppercase
btn_new = """.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 32px;
  font-size: 0.95rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-radius: 0;
  cursor: pointer;
  transition: all var(--transition);
  border: 1px solid transparent;
}"""
css = re.sub(r"\.btn\s*\{[^\}]+\}", btn_new, css, count=1)

# Revert .navbar to solid full width top header
navbar_new = """.navbar {
  position: sticky;
  top: 0;
  width: 100%;
  padding: 0;
  background-color: var(--color-bg-main);
  border-bottom: 1px solid var(--color-border);
  z-index: 1000;
}

.navbar .container {
  padding: 0 var(--space-lg);
}

.nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 72px;
}"""

# A bit fragile with regex, let's just replace from .navbar { to .logo-text {
css = re.sub(r"/\*\s*Navigation.*?(?=\.logo-text\s*\{)", "/* Navigation */\n" + navbar_new + "\n\n", css, flags=re.DOTALL)

# Revert mobile navbar override if exists
css = re.sub(r"\.navbar\s*\{\s*top:\s*16px;\s*width:\s*calc[^\}]+\}", "", css)
css = re.sub(r"\.navbar\s*\.container\s*\{\s*padding:\s*0\s*20px;\s*\}", "", css)

with open(file_path, "w", encoding="utf-8") as f:
    f.write(css)

print("Squared off all corners!")
