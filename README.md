# JSON & Markdown Web Tools

## Description
This folder contains a suite of web-based tools for working with JSON, Markdown, MySQL, and other formats. Each tool is accessible via the main interface and runs entirely in the browser.

## Purpose
These tools help users convert, merge, optimize, and generate content for various development and documentation tasks, including environment variable conversion, JSON merging, Task Definition ENV generation, and Laravel fillable array generation.

## Structure

- **index.html**: Main web interface with tabs for each tool.
- **script.js**: Handles tab switching and core logic for ENV to JSON conversion, JSON merging, Task Definition ENV generation, and LINE signature creation.
- **mysql-tool.js**: Generates MySQL INSERT queries with support for bulk and dynamic fields.
- **fillable.js**: Generates Laravel `$fillable` arrays from database column lists.
- **md-optimizer-web.js**: Optimizes Markdown files for formatting and readability.
- **style.css**: Stylesheet for the web interface.
- **README.md**: Documentation and overview.

## Overview of Tools & Features

### ENV to JSON Converter (`script.js`)
- **Convert .env files to JSON**: Parses environment variable files and converts them to JSON format.
- **Options**:
  - Ignore empty values.
  - Convert "null", "true", "false" to native types.
  - Convert "null" to empty string.
- **Features**:
  - Paste .env content and get JSON output.
  - Copy result to clipboard.
  - Flash message on copy.

### JSON Merger (`script.js`)
- **Merge JSON objects**: Combines a template JSON with a current JSON, filling in missing keys.
- **Features**:
  - Paste template and current JSON.
  - View merged output.
  - Copy result to clipboard.
  - Flash message on copy.

### Task Definition ENV Generator (`script.js`)
- **Generate AWS ECS task definition environment JSON**: Converts .env content to JSON with a fixed prefix for parameter names.
- **Features**:
  - Enter fixed prefix and .env content.
  - View generated JSON.
  - Copy result to clipboard.
  - Flash message on copy.

### MySQL Insert Generator (`mysql-tool.js`)
- **Generate bulk MySQL INSERT queries**: Creates queries for inserting multiple rows, with support for fixed and dynamic fields.
- **Features**:
  - Specify table name, field names, field types, and loop count.
  - Add fields individually or in bulk.
  - Option to generate a single query for multiple rows.
  - Save/clear field configurations.
  - Copy result to clipboard.
  - Flash message on copy.

### LINE Signature Generator (`script.js`)
- **Create X-Line-Signature**: Generates LINE webhook signatures using a channel secret and request body.
- **Features**:
  - Enter channel secret and request body.
  - Option to normalize JSON before signing.
  - View generated signature.
  - Copy result to clipboard.
  - Flash message on copy.

### Laravel Fillable Generator (`fillable.js`)
- **Generate `$fillable` arrays**: Converts a list of database columns into a Laravel fillable array.
- **Features**:
  - Paste column names.
  - View generated fillable array.
  - Copy result to clipboard.
  - Flash message on copy.

### Markdown Optimizer (`md-optimizer-web.js`)
- **Optimize Markdown files**: Cleans up and standardizes Markdown formatting.
- **Features**:
  - Upload Markdown file.
  - Renumber numbered sections as H2 headings.
  - Normalize indentation and list spacing.
  - Renumber ordered lists.
  - Remove excessive blank lines.
  - Download or copy optimized Markdown.
  - Flash message on copy.

## Usage

1. Open `index.html` in your browser.
2. Select the desired tool tab.
3. Enter or upload your data.
4. Use the provided buttons to process, copy, or download results.

All tools are fully client-side and require no installation or server-side code.
