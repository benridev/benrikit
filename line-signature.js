
// line-signature.js

// ---- Tab switching (simple attach if you don't have a global tab handler) ----
// (function initTabSwitching() {
//   const btns = document.querySelectorAll('.tab-btn[data-tab="lineSignatureTab"]');
//   btns.forEach(btn => {
//     btn.addEventListener('click', () => {
//       document.querySelectorAll('.tab-content').forEach(sec => (sec.style.display = 'none'));
//       document.getElementById('lineSignatureTab').style.display = 'flex';
//     });
//   });
// })();

// ---- Helpers: UTF-8 and Base64 ----
function utf8ToBytes(str) {
  return new TextEncoder().encode(str); // Uint8Array
}
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

// ---- Compute HMAC-SHA256 and return Base64 ----
async function computeXLineSignature(channelSecret, rawOrNormalizedBody) {
  const keyData = utf8ToBytes(channelSecret);
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const bodyBytes = utf8ToBytes(rawOrNormalizedBody);
  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, bodyBytes);
  return arrayBufferToBase64(signatureBuffer);
}

// ---- DOM wiring ----
const secretInput = document.getElementById('lineChannelSecret');
const bodyInput   = document.getElementById('lineRequestBody');
const normalizeCb = document.getElementById('normalizeJsonOption');
const outputArea  = document.getElementById('lineSignatureOutput');
const sigCopyBtn     = document.getElementById('copyLineSignatureBtn');
const flashMsg    = document.getElementById('flashLineSignatureMessage');

// Restore saved values
(function restoreState() {
  const saved = localStorage.getItem('lineSignatureData');
  if (saved) {
    const { secret, body, normalize } = JSON.parse(saved);
    if (secret)    secretInput.value = secret;
    if (body)      bodyInput.value   = body;
    if (normalize) normalizeCb.checked = true;
    updateSignature();
  }
})();

// Normalize JSON if requested; otherwise use input verbatim.
function getBodyToSign() {
  const raw = bodyInput.value || '';
  if (!normalizeCb.checked) return raw;

  // Try to parse and compact; if parse fails, fall back to raw but show error inline
  try {
    const parsed = JSON.parse(raw);
    // Deterministic compact string: no spaces, default key order by engine
    return JSON.stringify(parsed);
  } catch (err) {
    // Surface error in output area so user knows normalization failed
    return { error: `Normalize JSON failed: ${err.message}` };
  }
}

// Persist and recompute on changes
async function updateSignature() {
  const secret = (secretInput.value || '').trim();
  const bodyOrError = getBodyToSign();

  // Save for convenience
  localStorage.setItem('lineSignatureData', JSON.stringify({
    secret,
    body: bodyInput.value || '',
    normalize: normalizeCb.checked
  }));

  if (!secret || !bodyInput.value) {
    outputArea.value = '';
    return;
  }

  if (typeof bodyOrError === 'object' && bodyOrError.error) {
    outputArea.value = bodyOrError.error;
    return;
  }

  try {
    const sig = await computeXLineSignature(secret, bodyOrError);
    outputArea.value = sig;
  } catch (err) {
    outputArea.value = `Error: ${err.message || err}`;
  }
}

secretInput.addEventListener('input', updateSignature);
bodyInput.addEventListener('input', updateSignature);
normalizeCb.addEventListener('change', updateSignature);

// Copy to clipboard with flash UX
sigCopyBtn.addEventListener('click', () => {
  const text = outputArea.value;
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    flashMsg.style.display = 'block';
    setTimeout(() => (flashMsg.style.display = 'none'), 2000);
  });
});
