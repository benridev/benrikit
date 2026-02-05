# Plan: Excel/Sheet to Markdown Table Converter Tab

Add a new tab to the web tools interface for converting pasted tabular data (from Google Sheets or Excel) into Markdown table format, maintaining the original table structure and intent.

## Steps

1. **Update index.html**
   - Add a tab button labeled "Excel/Sheet to Markdown".
   - Add a tab content section with:
     - Textarea for user to paste table data.
     - Output area for generated Markdown table.
     - Copy and download buttons.
     - Flash message for copy feedback.

2. **Update script.js**
   - Implement function to parse pasted TSV/CSV content and convert to Markdown table syntax.
   - Add event listeners for input, copy, and download actions.
   - Integrate flash message feedback for copy action.
   - Auto-detect delimiter (tab or comma) or provide a selector.

3. **Update style.css** (if needed)
   - Add styling for the new tab and its components.

4. **Ensure UI/UX consistency**
   - Match copy/download/flash message patterns of existing tools.

## Verification

- Paste sample table data from Google Sheets/Excel into the new tab.
- Confirm Markdown table output matches input structure.
- Test copy and download buttons for correct output and feedback.
- Check edge cases (empty cells, quoted fields, multiline).

## Decisions

- Auto-detect delimiter for pasted content.
- Include download feature for Markdown output.
- Match UI/UX patterns of existing tools.
