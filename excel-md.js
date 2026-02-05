// Show/hide tab logic for Excel/Sheet to Markdown
window.showTab = window.showTab || function(tabId) {
  document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
  const tab = document.getElementById(tabId);
  if (tab) tab.style.display = '';
};

// Tab switching for Excel/Sheet to Markdown tab
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    if (btn.dataset.tab === 'excel-md') {
      // Hide all tab contents
      document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
      // Show only the Excel/Sheet to Markdown tab
      document.getElementById('tab-excel-md').style.display = '';
    }
    // ...do not change other tab logic...
  });
});

// Markdown conversion logic
function detectDelimiter(text) {
  if (text.includes('\t')) return '\t';
  if (text.includes(',')) return ',';
  return '\t';
}

function parseTable(text, delimiter) {
  const rows = text.trim().split(/\r?\n/);
  return rows.map(row => row.split(delimiter));
}

function toMarkdownTable(table) {
  if (!table.length) return '';
  const header = table[0];
  const aligns = header.map(() => '---');
  const lines = [
    '| ' + header.join(' | ') + ' |',
    '| ' + aligns.join(' | ') + ' |'
  ];
  for (let i = 1; i < table.length; i++) {
    lines.push('| ' + table[i].join(' | ') + ' |');
  }
  return lines.join('\n');
}

// Input event for conversion
const excelMdInput = document.getElementById('excel-md-input');
const excelMdOutput = document.getElementById('excel-md-output');
if (excelMdInput && excelMdOutput) {
  excelMdInput.addEventListener('input', () => {
    const text = excelMdInput.value;
    if (!text.trim()) {
      excelMdOutput.textContent = '';
      return;
    }
    const delimiter = detectDelimiter(text);
    const table = parseTable(text, delimiter);
    excelMdOutput.textContent = toMarkdownTable(table);
  });
}
