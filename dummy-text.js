(function () {
  const lengthInput = document.getElementById('dummyLength');
  const seedInput = document.getElementById('dummySeed');
  const generateBtn = document.getElementById('generateDummyBtn');
  const output = document.getElementById('dummyOutput');
  const charCountEl = document.getElementById('dummyCharCount');
  const copyBtn = document.getElementById('copyDummyBtn');
  const flash = document.getElementById('flashDummyMessage');

  const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. ';

  // Count user-perceived characters. Uses Intl.Segmenter when available so that
  // combined emoji/grapheme clusters count as 1; falls back to code-point count
  // (Array.from) which already treats あ and surrogate-pair emoji as 1.
  const segmenter = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

  function countChars(str) {
    if (!str) return 0;
    if (segmenter) {
      let n = 0;
      for (const _ of segmenter.segment(str)) n++;
      return n;
    }
    return Array.from(str).length;
  }

  function toGraphemes(str) {
    if (segmenter) {
      const arr = [];
      for (const s of segmenter.segment(str)) arr.push(s.segment);
      return arr;
    }
    return Array.from(str);
  }

  function buildText(targetLen, seed) {
    if (targetLen <= 0) return '';
    const seedGraphemes = seed ? toGraphemes(seed) : [];
    const fillerGraphemes = toGraphemes(LOREM);

    if (seedGraphemes.length >= targetLen) {
      return seedGraphemes.slice(0, targetLen).join('');
    }

    const result = seedGraphemes.slice();
    if (seedGraphemes.length > 0 && result[result.length - 1] !== ' ') {
      result.push(' ');
    }
    let i = 0;
    while (result.length < targetLen) {
      result.push(fillerGraphemes[i % fillerGraphemes.length]);
      i++;
    }
    return result.slice(0, targetLen).join('');
  }

  function updateCount() {
    charCountEl.textContent = countChars(output.value);
  }

  generateBtn.addEventListener('click', () => {
    const len = parseInt(lengthInput.value, 10);
    if (!Number.isFinite(len) || len < 1) {
      alert('Please enter a valid length (>= 1).');
      return;
    }
    output.value = buildText(len, seedInput.value || '');
    updateCount();
  });

  output.addEventListener('input', updateCount);

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(output.value).then(() => {
      flash.style.display = 'block';
      flash.style.opacity = '1';
      setTimeout(() => { flash.style.display = 'none'; }, 2000);
    }).catch(err => {
      alert('Failed to copy: ' + err);
    });
  });

  updateCount();
})();
