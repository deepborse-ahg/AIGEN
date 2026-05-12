import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

const replacements = [
  { regex: /(?<!\w)(text-white)(?!\w)/g, replacement: "text-gray-900 dark:text-white" },
  { regex: /(?<!\w)(bg-white\/5)(?!\w)/g, replacement: "bg-black/5 dark:bg-white/5" },
  { regex: /(?<!\w)(bg-white\/10)(?!\w)/g, replacement: "bg-black/10 dark:bg-white/10" },
  { regex: /(?<!\w)(border-white\/5)(?!\w)/g, replacement: "border-black/5 dark:border-white/5" },
  { regex: /(?<!\w)(border-white\/10)(?!\w)/g, replacement: "border-black/10 dark:border-white/10" },
  { regex: /(?<!\w)(border-white\/20)(?!\w)/g, replacement: "border-black/20 dark:border-white/20" },
  { regex: /(?<!\w)(hover:bg-white\/5)(?!\w)/g, replacement: "hover:bg-black/5 dark:hover:bg-white/5" },
  { regex: /(?<!\w)(hover:bg-white\/10)(?!\w)/g, replacement: "hover:bg-black/10 dark:hover:bg-white/10" },
  { regex: /(?<!\w)(hover:text-white)(?!\w)/g, replacement: "hover:text-gray-900 dark:hover:text-white" },
  { regex: /(?<!\w)(bg-surface\/50)(?!\w)/g, replacement: "bg-surface/80 dark:bg-surface/50" },
  { regex: /(?<!\w)(border-white\/\[0\.05\])(?!\w)/g, replacement: "border-black/5 dark:border-white/[0.05]" },
];

let filesModified = 0;

walkDir('./src', function(filePath) {
  if (filePath.endsWith('.jsx') || filePath.endsWith('.js')) {
    let content = fs.readFileSync(filePath, 'utf-8');
    let original = content;
    
    replacements.forEach(r => {
      content = content.replace(r.regex, r.replacement);
    });

    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log(`Modified: ${filePath}`);
      filesModified++;
    }
  }
});

console.log(`Finished. Modified ${filesModified} files.`);
