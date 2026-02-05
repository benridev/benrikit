
let fields = [];

document.getElementById('addFieldBtn').addEventListener('click', () => {
  const name = document.getElementById('fieldName').value.trim();
  const type = document.getElementById('fieldType').value;
  const value = document.getElementById('fieldValue').value.trim();
  const extra = document.getElementById('extraValue').value.trim();

  if (!name) return;

  if (type === 'fixed') {
    fields.push({ type, name, value });
  } else if (type === 'dynamic_text') {
    fields.push({ type, name, fixedPart: value });
  } else if (type === 'dynamic_datetime') {
    const increment = parseInt(extra || '0', 10);
    fields.push({ type, name, initialValue: value, increment });
  }

  renderFields();
});

function renderFields() {
  const listDiv = document.getElementById('fieldsList');
  listDiv.innerHTML = '';
  fields.forEach((f, i) => {
    listDiv.innerHTML += `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
        <span>${i + 1}. ${f.name} (${f.type})</span>
        <button class="removeFieldBtn" data-index="${i}" style="background:red;color:white;border:none;padding:4px 8px;border-radius:3px;cursor:pointer;">X</button>
      </div>
    `;
  });

  console.log('here');
  // Attach event listeners for remove buttons
  document.querySelectorAll('.removeFieldBtn').forEach(btn => {
    console.log('here');
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.getAttribute('data-index'), 10);
      fields.splice(index, 1);
      renderFields();
    });
  });

  generateQueries();
}

function generateQueries() {
  const loopCount = parseInt(document.getElementById('loopCount').value, 10);
  const tableName = document.getElementById('tableName').value.trim() || 'table_name';
  let queries = '';

  for (let i = 0; i < loopCount; i++) {
    let cols = [];
    let vals = [];
    fields.forEach(f => {
      cols.push(f.name);
      if (f.type === 'fixed') {
        vals.push(`'${f.value}'`);
      } else if (f.type === 'dynamic_text') {
        vals.push(`'${f.fixedPart}${i + 1}'`);
      } else if (f.type === 'dynamic_datetime') {
        let baseDate = new Date(f.initialValue.replace(' ', 'T'));
        baseDate.setSeconds(baseDate.getSeconds() + f.increment * i);
        const formatted = baseDate.toISOString().slice(0, 19).replace('T', ' ');
        vals.push(`'${formatted}'`);
      }
    });
    queries += `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES (${vals.join(', ')});\n`;
  }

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
