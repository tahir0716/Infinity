const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'app');

function walkDir(currentPath) {
  const files = fs.readdirSync(currentPath);
  for (const file of files) {
    const fullPath = path.join(currentPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const original = content;
      
      content = content.replace(/#fbbf24/gi, '#a855f7');
      content = content.replace(/#f59e0b/gi, '#9333ea');
      content = content.replace(/#78350f/gi, '#ffffff');
      content = content.replace(/rgba\(51,\s*39,\s*1,\s*0\.8\)/gi, 'rgba(88, 28, 135, 0.8)');
      
      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated', fullPath);
      }
    }
  }
}

walkDir(dir);
console.log('Done!');
