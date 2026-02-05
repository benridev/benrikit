document.addEventListener('DOMContentLoaded', function () {
  const fileInput = document.getElementById('mdFileInput');
  const fileInfo = document.getElementById('mdFileInfo');
  const optimizeBtn = document.getElementById('optimizeMdBtn');
  const outputArea = document.getElementById('mdOptimizedOutput');
  const downloadBtn = document.getElementById('downloadMdBtn');
  const copyBtn = document.getElementById('copyMdBtn');
  const flashMsg = document.getElementById('flashMdMessage');

  let currentFileName = '';
  let currentFileContent = '';

  flashMsg.style.display = 'none';

  // File selection handler
  fileInput.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) {
      optimizeBtn.disabled = true;
      fileInfo.textContent = '';
      return;
    }

    currentFileName = file.name;
    fileInfo.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`;

    const reader = new FileReader();
    reader.onload = function (event) {
      currentFileContent = event.target.result;
      optimizeBtn.disabled = false;
    };
    reader.onerror = function () {
      fileInfo.textContent = 'Error reading file';
      optimizeBtn.disabled = true;
    };
    reader.readAsText(file);
  });

  // Optimize markdown function (adapted from md-optimize.js)
  function optimizeMarkdown(inputText) {
    const lines = inputText.split(/\r?\n/);
    const output = [];
    let topLevelHeadingCounter = 0;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      
      // Check if this is a top-level numbered section (no indentation, starts with digit.)
      if (/^\d+\.\s/.test(line) && !/^\s/.test(line)) {
        // Check if this looks like a section heading by examining context
        const prevLine = i > 0 ? lines[i - 1].trim() : '';
        const nextLine = i < lines.length - 1 ? lines[i + 1] : '';
        
        // It's a heading if:
        // - Previous line is empty or it's the first line
        // - OR next line is empty/indented
        // - OR next line is a URL (starts with http)
        const isPrevEmpty = prevLine === '' || i === 0;
        const isNextEmptyOrIndented = !nextLine || nextLine.trim() === '' || /^\s/.test(nextLine);
        const isNextUrl = nextLine && nextLine.trim().match(/^https?:\/\//);
        
        if (isPrevEmpty || isNextEmptyOrIndented || isNextUrl) {
          // Increment heading counter and replace with sequential number
          topLevelHeadingCounter++;
          line = line.replace(/^\d+\.\s+(.*)/, `## ${topLevelHeadingCounter}. $1`);
          output.push(line);
          output.push(""); // blank line after header
          continue;
        }
      }

      // Normalize tabs to two spaces
      line = line.replace(/\t/g, "  ");

      // Normalize numbered lists spacing (preserve indentation)
      line = line.replace(/^(\s*)(\d+\.)\s+/, "$1$2 ");

      // Normalize bullet lists spacing (preserve indentation)
      line = line.replace(/^(\s*)-\s+/, "$1- ");

      output.push(line);
    }

    // Renumber ordered lists at each indentation level
    const renumbered = renumberOrderedLists(output);

    // Remove excessive blank lines (max 2)
    const cleaned = [];
    let blankCount = 0;

    for (const line of renumbered) {
      if (line.trim() === "") {
        blankCount++;
        if (blankCount <= 2) {
          cleaned.push(line);
        }
      } else {
        blankCount = 0;
        cleaned.push(line);
      }
    }

    return cleaned.join("\n");
  }

  // Renumber ordered lists to be sequential at each indentation level
  function renumberOrderedLists(lines) {
    const result = [];
    const counters = {}; // Track counter for each indentation level
    let lastIndentLevel = -1;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Skip if it's a heading (starts with ##)
      if (line.trim().startsWith('##')) {
        result.push(line);
        // Reset all counters when we hit a new section
        Object.keys(counters).forEach(key => delete counters[key]);
        lastIndentLevel = -1;
        continue;
      }
      
      const match = line.match(/^(\s*)(\d+)\.\s+(.*)$/);
      
      if (match) {
        const indent = match[1];
        const content = match[3];
        const indentLevel = indent.length;
        
        // Reset counters for all levels deeper than current
        Object.keys(counters).forEach(level => {
          if (parseInt(level) > indentLevel) {
            delete counters[level];
          }
        });
        
        // If moving to a shallower level, also reset deeper levels
        if (indentLevel < lastIndentLevel) {
          Object.keys(counters).forEach(level => {
            if (parseInt(level) > indentLevel) {
              delete counters[level];
            }
          });
        }
        
        // Initialize or increment counter for this indentation level
        if (counters[indentLevel] === undefined) {
          counters[indentLevel] = 1;
        } else {
          counters[indentLevel]++;
        }
        
        lastIndentLevel = indentLevel;
        result.push(`${indent}${counters[indentLevel]}. ${content}`);
      } else {
        result.push(line);
        
        // If we hit a blank line or non-list content, check if we should reset
        if (line.trim() === '') {
          // Don't reset counters on blank lines within lists
          // Only reset if next non-blank line is at a shallower level or a heading
        } else if (!line.match(/^\s/) && line.trim() !== '') {
          // Non-indented, non-list content - reset counters
          Object.keys(counters).forEach(key => delete counters[key]);
          lastIndentLevel = -1;
        }
      }
    }
    
    return result;
  }

  // Optimize button handler
  optimizeBtn.addEventListener('click', function () {
    if (!currentFileContent) return;

    const optimized = optimizeMarkdown(currentFileContent);
    outputArea.value = optimized;

    // Show download and copy buttons
    downloadBtn.style.display = 'inline-block';
    copyBtn.style.display = 'inline-block';
  });

  // Download button handler
  downloadBtn.addEventListener('click', function () {
    const content = outputArea.value;
    if (!content) return;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    // Generate output filename
    const baseName = currentFileName.replace(/\.(md|txt)$/i, '');
    a.href = url;
    a.download = `${baseName}_optimized.md`;
    a.click();
    
    URL.revokeObjectURL(url);
  });

  // Copy button handler
  copyBtn.addEventListener('click', function () {
    const content = outputArea.value;
    if (!content) return;

    navigator.clipboard.writeText(content)
      .then(() => {
        flashMsg.style.display = 'block';
        setTimeout(() => flashMsg.style.display = 'none', 2000);
      })
      .catch(err => console.error('Failed to copy:', err));
  });
});