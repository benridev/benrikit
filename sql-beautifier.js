(function () {
  const input = document.getElementById('sqlInput');
  const output = document.getElementById('sqlOutput');
  const dialectSel = document.getElementById('sqlDialect');
  const indentSel = document.getElementById('sqlIndent');
  const keywordCaseSel = document.getElementById('sqlKeywordCase');
  const copyBtn = document.getElementById('copySqlBtn');
  const flash = document.getElementById('flashSqlMessage');

  if (!input || !output) return;

  function getOptions() {
    const indentVal = indentSel.value;
    const tabWidth = indentVal === 'tab' ? 4 : parseInt(indentVal, 10);
    return {
      language: dialectSel.value,
      tabWidth,
      useTabs: indentVal === 'tab',
      keywordCase: keywordCaseSel.value, // 'upper' | 'lower' | 'preserve'
      linesBetweenQueries: 2,
    };
  }

  function format() {
    const src = input.value;
    if (!src.trim()) {
      output.value = '';
      return;
    }
    const formatter = window.sqlFormatter;
    if (!formatter || typeof formatter.format !== 'function') {
      output.value = '[sql-formatter failed to load — check your internet connection]';
      return;
    }
    try {
      output.value = formatter.format(src, getOptions());
    } catch (err) {
      output.value = 'Error: ' + (err && err.message ? err.message : String(err));
    }
  }

  input.addEventListener('input', format);
  dialectSel.addEventListener('change', format);
  indentSel.addEventListener('change', format);
  keywordCaseSel.addEventListener('change', format);

  copyBtn.addEventListener('click', () => {
    if (!output.value) return;
    navigator.clipboard.writeText(output.value).then(() => {
      flash.style.display = 'block';
      setTimeout(() => { flash.style.display = 'none'; }, 2000);
    }).catch(err => {
      alert('Failed to copy: ' + err);
    });
  });
})();
