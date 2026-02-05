
let fields = [];

document.getElementById('addFieldBtn').addEventListener('click', () => {
  const type = document.getElementById('fieldType').value;
  fields.push({ type, name: '', value: '', extra: '' });
  renderFields();
});

function renderFields() {
  const listDiv = document.getElementById('fieldsList');
  listDiv.innerHTML = '';

  fields.forEach((f, i) => {
    listDiv.innerHTML += `
      <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
        <input type="text" placeholder="Field Name" value="${f.name}" data-index="${i}" data-key="name" class="field-input" style="flex:1;" />
        <input type="text" placeholder="Value / Fixed Part / Initial DateTime" value="${f.value}" data-index="${i}" data-key="value" class="field-input" style="flex:2;" />
        <input type="text" placeholder="Extra (e.g., increment seconds)" value="${f.extra}" data-index="${i}" data-key="extra" class="field-input" style="flex:1;" />
        <span style="min-width:100px;">${f.type}</span>
        <button class="removeFieldBtn" data-index="${i}" style="background:red;color:white;border:none;padding:4px 8px;border-radius:3px;cursor:pointer;">X</button>
      </div>
    `;
  });

  // Attach listeners for remove buttons
  document.querySelectorAll('.removeFieldBtn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.getAttribute('data-index'), 10);
      fields.splice(index, 1);
      renderFields();
    });
  });

  // Attach listeners for input changes
  document.querySelectorAll('.field-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const index = parseInt(e.target.getAttribute('data-index'), 10);
      const key = e.target.getAttribute('data-key');
      fields[index][key] = e.target.value;
      generateQueries();
    });
  });

  generateQueries();
}


function parseLocalDateTime(str) {
  const [datePart, timePart] = str.split(' ');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute, second] = timePart.split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, second);
}

function formatLocalDateTime(date) {
  const pad = n => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
         `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}


function oldgenerateQueries() {
  const loopCount = parseInt(document.getElementById('loopCount').value, 10);
  const tableName = document.getElementById('tableName').value.trim() || 'table_name';
  let queries = '';

  for (let i = 0; i < loopCount; i++) {
    let cols = [];
    let vals = [];
    fields.forEach(f => {
      if (!f.name) return;
      cols.push(f.name);
      if (f.type === 'fixed') {
        vals.push(`'${f.value}'`);
      } else if (f.type === 'dynamic_text') {
        vals.push(`'${f.value}${i + 1}'`);
      } else if (f.type === 'dynamic_datetime') {
        const increment = parseInt(f.extra || '0', 10);
        let baseDate = parseLocalDateTime(f.value);
        baseDate.setSeconds(baseDate.getSeconds() + increment * i);
        const formatted = formatLocalDateTime(baseDate);
        vals.push(`'${formatted}'`);
      }
    });
    if (cols.length > 0) {
      queries += `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES (${vals.join(', ')});`;
    }
  }

  document.getElementById('mysqlOutput').value = queries;
}

// Modify generateQueries to handle single query option
function generateQueries() {
  const loopCount = parseInt(document.getElementById('loopCount').value, 10);
  const tableName = document.getElementById('tableName').value.trim() || 'table_name';
  const singleQuery = document.getElementById('singleQueryOption').checked;
  let queries = '';

  if (singleQuery) {
    let cols = fields.map(f => f.name).filter(n => n);
    let valuesArr = [];

    for (let i = 0; i < loopCount; i++) {
      let vals = [];
      fields.forEach(f => {
        if (f.type === 'fixed') {
          vals.push(`'${f.value}'`);
        } else if (f.type === 'dynamic_text') {
          vals.push(`'${f.value}${i + 1}'`);
        } else if (f.type === 'dynamic_datetime') {
          let baseDate = parseLocalDateTime(f.value);
          const increment = parseInt(f.extra || '0', 10);
          baseDate.setSeconds(baseDate.getSeconds() + increment * i);
          const formatted = formatLocalDateTime(baseDate);
          vals.push(`'${formatted}'`);
        }
      });
      valuesArr.push(`(${vals.join(', ')})`);
    }

    if (cols.length > 0) {
      queries = `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES\n` + valuesArr.join(',\n'); + ';';
    }
  } else {
    for (let i = 0; i < loopCount; i++) {
      let cols = [];
      let vals = [];
      fields.forEach(f => {
        if (!f.name) return;
        cols.push(f.name);
        if (f.type === 'fixed') {
          vals.push(`'${f.value}'`);
        } else if (f.type === 'dynamic_text') {
          vals.push(`'${f.value}${i + 1}'`);
        } else if (f.type === 'dynamic_datetime') {
          let baseDate = parseLocalDateTime(f.value);
          const increment = parseInt(f.extra || '0', 10);
          baseDate.setSeconds(baseDate.getSeconds() + increment * i);
          const formatted = formatLocalDateTime(baseDate);
          vals.push(`'${formatted}'`);
        }
      });
      if (cols.length > 0) {
        queries += `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES (${vals.join(', ')});\n`;
      }
    }
  }
  // console.log('create queries done');
  document.getElementById('mysqlOutput').value = queries;
}

document.getElementById('loopCount').addEventListener('input', generateQueries);

document.getElementById('copyMysqlBtn').addEventListener('click', () => {
  const text = document.getElementById('mysqlOutput').value;
  navigator.clipboard.writeText(text).then(() => {
    const flash = document.getElementById('flashMysqlMessage');
    flash.style.display = 'block';
    setTimeout(() => flash.style.display = 'none', 2000);
  });
});


// Bulk Add functionality
const bulkAddBtn = document.getElementById('bulkAddBtn');
bulkAddBtn.addEventListener('click', () => {
  const namesInput = document.getElementById('bulkFieldNames').value.trim();
  const type = document.getElementById('bulkFieldType').value;
  if (!namesInput) return;

  const names = namesInput.split(',').map(n => n.trim()).filter(n => n);
  names.forEach(name => {
    fields.push({ type, name, value: '', extra: '' });
  });
  renderFields();
});

// Save and Clear functionality
const saveBtn = document.getElementById('saveDataBtn');
const clearBtn = document.getElementById('clearDataBtn');

function flashButton(btn, newText, color) {
  const originalText = btn.textContent;
  const originalBg = btn.style.backgroundColor;
  btn.textContent = newText;
  btn.style.backgroundColor = color;
  btn.style.color = '#fff';
  setTimeout(() => {
    btn.textContent = originalText;
    btn.style.backgroundColor = originalBg;
    btn.style.color = '';
  }, 3000);
}

saveBtn.addEventListener('click', () => {
  const data = {
    tableName: document.getElementById('tableName').value.trim(),
    loopCount: document.getElementById('loopCount').value,
    singleQuery: document.getElementById('singleQueryOption').checked,
    fields: fields
  };
  localStorage.setItem('mysqlToolData', JSON.stringify(data));
  flashButton(saveBtn, 'Saved!', 'green');
});

clearBtn.addEventListener('click', () => {
  localStorage.removeItem('mysqlToolData');
  fields = [];
  document.getElementById('tableName').value = '';
  document.getElementById('loopCount').value = 1;
  document.getElementById('singleQueryOption').checked = false;
  renderFields();
  flashButton(clearBtn, 'Cleared!', 'red');
});


// Restore data on page load
window.addEventListener('load', () => {
  const saved = localStorage.getItem('mysqlToolData');
  if (saved) {
    const data = JSON.parse(saved);
    document.getElementById('tableName').value = data.tableName || '';
    document.getElementById('loopCount').value = data.loopCount || 1;
    document.getElementById('singleQueryOption').checked = data.singleQuery || false;
    fields = data.fields || [];
    renderFields();
  }
});