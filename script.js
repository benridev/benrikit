
function showTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.style.display = 'none';
  });
  document.getElementById(tabId).style.display = 'block';
}

const envInput = document.getElementById('envInput');
const jsonOutput = document.getElementById('jsonOutput');
const ignoreEmpty = document.getElementById('ignoreEmpty');
const convertTypes = document.getElementById('convertTypes');
const convertNullToEmpty = document.getElementById('convertNullToEmpty');

envInput.addEventListener('input', convertEnv);
ignoreEmpty.addEventListener('change', convertEnv);
convertTypes.addEventListener('change', convertEnv);
convertNullToEmpty.addEventListener('change', convertEnv);

function convertEnv() {
  const lines = envInput.value.split('\n');
  const result = {};
  const skipEmpty = ignoreEmpty.checked;
  const shouldConvertTypes = convertTypes.checked;

  lines.forEach(line => {
    if (!line.trim() || line.trim().startsWith('#')) return;

    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let value = match[2].trim();

      if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      value = value.replace(/\\n/g, '\n')
        .replace(/\\r/g, '\r')
        .replace(/\\t/g, '\t')
        .replace(/\\\\/g, '\\');

      if (skipEmpty && value === '') return;

      if (shouldConvertTypes) {
        if (value === 'null') {
          if (convertNullToEmpty.checked) {
            result[key] = "";
          } else {
            result[key] = null;
          }
        } else if (value === 'true') {
          result[key] = true;
        } else if (value === 'false') {
          result[key] = false;
        }
        else if (!isNaN(value) && /^[0-9]+$/.test(value) && !/^0[0-9]+$/.test(value)) {
          // Convert to number only if it's all digits and doesn't start with leading zero
          result[key] = Number(value);
        } else {
          result[key] = value;
        }
      } else {
        if (value === 'null' && convertNullToEmpty.checked) {
          result[key] = "";
        } else {
          result[key] = value;
        }
      }

      // result[key] = value;
    }
  });

  jsonOutput.value = JSON.stringify(result, null, 2);
}

const copyBtn = document.getElementById('copyBtn');
const flashMessage = document.getElementById('flashMessage');

copyBtn.addEventListener('click', () => {
  const jsonText = jsonOutput.value;
  navigator.clipboard.writeText(jsonText).then(() => {
    flashMessage.style.display = 'block';
    flashMessage.style.opacity = '1';

    setTimeout(() => {
      flashMessage.style.display = 'none';
    }, 2000);
  }).catch(err => {
    alert('Failed to copy: ' + err);
  });
});




// Event listeners for Template JSON Merger
const templateInput = document.getElementById('templateJsonInput');
const currentInput = document.getElementById('currentJsonInput');
const mergedOutput = document.getElementById('mergedJsonOutput');

function updateMergedJson() {
  try {
    const template = JSON.parse(templateInput.value || '{}');
    const current = JSON.parse(currentInput.value || '{}');
    const merged = mergeJson(template, current);
    mergedOutput.value = JSON.stringify(merged, null, 2);
  } catch (e) {
    mergedOutput.value = 'Invalid JSON input';
  }
}

templateInput.addEventListener('input', updateMergedJson);
currentInput.addEventListener('input', updateMergedJson);


function mergeJson(template, current) {
  function deepMerge(templateNode, currentNode) {
    if (Array.isArray(templateNode) && Array.isArray(currentNode)) {
      // If current array is empty, keep template array
      return currentNode.length > 0 ? currentNode : templateNode;
    }

    if (typeof templateNode !== 'object' || templateNode === null) return templateNode;

    const result = Array.isArray(templateNode) ? [] : {};
    for (const key in templateNode) {
      if (templateNode.hasOwnProperty(key)) {
        if (
          currentNode &&
          typeof currentNode === 'object' &&
          key in currentNode
        ) {
          if (Array.isArray(templateNode[key]) && Array.isArray(currentNode[key])) {
            result[key] = currentNode[key].length > 0 ? currentNode[key] : templateNode[key];
          } else if (typeof templateNode[key] === 'object') {
            result[key] = deepMerge(templateNode[key], currentNode[key]);
          } else {
            result[key] = currentNode[key];
          }
        } else {
          result[key] = templateNode[key];
        }
      }
    }
    return result;
  }

  return deepMerge(template, current);
}


// Copy button for merged output
const copyMergedBtn = document.getElementById('copyMergedBtn');
const flashMergedMessage = document.getElementById('flashMergedMessage');

copyMergedBtn.addEventListener('click', () => {
  const jsonText = mergedOutput.value;
  navigator.clipboard.writeText(jsonText).then(() => {
    flashMergedMessage.style.display = 'block';
    flashMergedMessage.style.opacity = '1';
    setTimeout(() => {
      flashMergedMessage.style.display = 'none';
    }, 2000);
  }).catch(err => {
    alert('Failed to copy: ' + err);
  });
});

// ===== Task Definition ENV Tool =====
const fixedTextInput = document.getElementById('fixedTextInput');
const taskEnvInput = document.getElementById('taskEnvInput');
const taskEnvOutput = document.getElementById('taskEnvOutput');
const copyTaskEnvBtn = document.getElementById('copyTaskEnvBtn');
const flashTaskEnvMessage = document.getElementById('flashTaskEnvMessage');

function convertTaskEnv() {
  const fixedText = fixedTextInput.value.trim();
  const lines = taskEnvInput.value.split('\n');
  const result = [];

  lines.forEach(line => {
    if (!line.trim() || line.startsWith('#')) return;
    const match = line.match(/^([^=]+)=/);
    if (match) {
      const key = match[1].trim();
      result.push({
        name: key,
        valueFrom: `${fixedText}${key}::`
      });
    }
  });

  taskEnvOutput.value = JSON.stringify(result, null, 2);
}

fixedTextInput.addEventListener('input', convertTaskEnv);
taskEnvInput.addEventListener('input', convertTaskEnv);

// Copy button
copyTaskEnvBtn.addEventListener('click', () => {
  const jsonText = taskEnvOutput.value;
  navigator.clipboard.writeText(jsonText).then(() => {
    flashTaskEnvMessage.style.display = 'block';
    flashTaskEnvMessage.style.opacity = '1';
    setTimeout(() => {
      flashTaskEnvMessage.style.display = 'none';
    }, 2000);
  }).catch(err => {
    alert('Failed to copy: ' + err);
  });
});
