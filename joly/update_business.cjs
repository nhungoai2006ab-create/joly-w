const fs = require('fs');
let css = fs.readFileSync('src/style.css', 'utf8');

// Normalize line endings for replacement
css = css.replace(/\r\n/g, '\n');

css = css.replace(
  /\.business-card \{[\s\S]*?opacity: 0;\n\}/g,
  \`.business-card {
  background-color: #FFF;
  color: #000;
  border-radius: 0;
  padding: 24px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid #000;
  box-shadow: 4px 4px 0 rgba(0,0,0,1);
  animation: fadeUp 0.6s ease-out forwards;
  opacity: 0;
}\`
);

css = css.replace(
  /\.business-card:hover \{[\s\S]*?box-shadow: var\(--shadow-subtle\);\n\}/g,
  \`.business-card:hover,
.business-card:active {
  background-color: #000;
  color: #FFF;
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 rgba(0,0,0,1);
}\`
);

css = css.replace(
  /\.b-card-title \{[\s\S]*?color: var\(--color-text-main\);\n\}/g,
  \`.b-card-title {
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: 4px;
  font-family: var(--font-mono);
  color: inherit;
  text-transform: uppercase;
}\`
);

css = css.replace(
  /\.b-card-desc \{[\s\S]*?line-height: 1\.4;\n\}/g,
  \`.b-card-desc {
  font-size: 0.95rem;
  color: inherit;
  opacity: 0.8;
  line-height: 1.4;
}\`
);

css = css.replace(
  /\.b-arrow-icon \{[\s\S]*?transition: background-color var\(--transition\);\n\}/g,
  \`.b-arrow-icon {
  width: 36px;
  height: 36px;
  min-width: 36px;
  background-color: #FFF;
  border: 2px solid #000;
  box-shadow: 2px 2px 0 #000;
  border-radius: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: bold;
  color: #000;
  transition: all 0.2s ease;
}\`
);

css = css.replace(
  /\.business-card:hover \.b-arrow-icon \{[\s\S]*?\}\n?/g,
  \`.business-card:hover .b-arrow-icon,
.business-card:active .b-arrow-icon {
  background-color: #FFF;
  border-color: #FFF;
  color: #000;
  box-shadow: 0 0 0 transparent;
}\n\`
);

// Write back with CRLF if needed (but Git/editors handle LF fine on Windows for web projects)
fs.writeFileSync('src/style.css', css);
console.log('Done replacing business card!');
