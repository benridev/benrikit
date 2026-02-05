
document.addEventListener('DOMContentLoaded', function () {
    const inputArea = document.getElementById('dbColumns');
    const outputArea = document.getElementById('fillable');
    const copyBtn = document.getElementById('copyFillableBtn');
    const flashMsg = document.getElementById('flashFillable');
    const errorMsg = document.getElementById('errorMsg');

    flashMsg.style.display = 'none';

    // Regex for valid MySQL column name
    const validColumnRegex = /^[a-zA-Z_][a-zA-Z0-9_]*$/;

    inputArea.addEventListener('input', function () {
        const columns = inputArea.value
            .split('\n')
            .map(col => col.trim())
            .filter(col => col !== '');

        let invalidColumns = columns.filter(col => !validColumnRegex.test(col));

        if (invalidColumns.length > 0) {
            errorMsg.textContent = `Invalid column names: ${invalidColumns.join(', ')}`;
            outputArea.value = '';
            return;
        } else {
            errorMsg.textContent = '';
        }

        if (columns.length > 0) {
            const fillable = `protected $fillable = [\n    '${columns.join("',\n    '")}'\n];`;
            outputArea.value = fillable;
        } else {
            outputArea.value = '';
        }
    });

    copyBtn.addEventListener('click', function () {
        if (outputArea.value.trim() !== '') {
            navigator.clipboard.writeText(outputArea.value)
                .then(() => {
                    flashMsg.style.display = 'block';
                    setTimeout(() => flashMsg.style.display = 'none', 2000);
                })
                .catch(err => console.error('Failed to copy:', err));
        }
    });
});
