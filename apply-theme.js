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
      
      // Color Palettes
      content = content.replace(/#0f172a/gi, '#0B1020'); // Background
      content = content.replace(/#000000/gi, '#0B1020'); // Deep background
      content = content.replace(/#000(?![\w\d])/gi, '#0B1020'); // Deep background shorthand
      content = content.replace(/#1e293b/gi, '#151D34'); // Surface Cards
      content = content.replace(/#3b82f6/gi, '#4F7CFF'); // Primary Action
      content = content.replace(/#334155/gi, '#233056'); // Borders
      
      // Text / Muted colors
      content = content.replace(/#64748b/gi, '#8193B2');
      content = content.replace(/#94a3b8/gi, '#9AA7C0');
      
      // Revert previous purple karma to new official F59E0B Karma/Reputation color
      content = content.replace(/#a855f7/gi, '#F59E0B');
      content = content.replace(/#9333ea/gi, '#F59E0B');
      content = content.replace(/rgba\(88,\s*28,\s*135,\s*0\.8\)/gi, 'rgba(245, 158, 11, 0.8)'); // Overlay tint
      
      // Premium Features
      content = content.replace(/#fbbf24/gi, '#14B8A6'); // If there's any left
      
      // Add modern SaaS-style shadows to common surface containers:
      // We look for common card styles and inject shadow properties if they don't exist.
      const shadowStr = " shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,";
      
      content = content.replace(/postCard:\s*{([^}]+)}/g, (match, inner) => {
        if (!inner.includes('shadowColor')) return `postCard: {${shadowStr}${inner}}`;
        return match;
      });

      content = content.replace(/communityCard:\s*{([^}]+)}/g, (match, inner) => {
        if (!inner.includes('shadowColor')) return `communityCard: {${shadowStr}${inner}}`;
        return match;
      });

      content = content.replace(/suggestedCard:\s*{([^}]+)}/g, (match, inner) => {
        if (!inner.includes('shadowColor')) return `suggestedCard: {${shadowStr}${inner}}`;
        return match;
      });
      
      content = content.replace(/commentContainer:\s*{([^}]+)}/g, (match, inner) => {
        if (!inner.includes('shadowColor')) return `commentContainer: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2,${inner}}`;
        return match;
      });

      if (content !== original) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log('Updated', fullPath);
      }
    }
  }
}

walkDir(dir);
console.log('Theme applied successfully!');
