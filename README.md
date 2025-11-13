# Notion Meeting Exporter

A browser extension that allows you to download meeting summaries and transcripts from Notion pages in multiple formats (Word, Markdown, and Plain Text).

![No Screenshot Found](images/screenshot.png "Example Screenshot")

## Features

- **Dual Content Export**: Download both meeting summaries and transcripts separately
- **Multiple Formats**: Export to Microsoft Word (.doc), Markdown (.md), or Plain Text (.txt)
- **Auto Tab Switching**: Automatically switches between Summary and Transcript tabs
- **Browser Compatible**: Works with Firefox, Chrome, Edge, and other modern browsers
- **Clean UI**: Modern modal interface with format selection
- **Smart Detection**: Shows an alert when used on non-Notion pages
- **Clean Export**: Removes links, footnotes, and Notion UI elements from exports

## Installation

### Chrome/Edge (Recommended - Permanent Installation)

1. **Install the Extension**:
   - Open Chrome/Edge
   - Navigate to `chrome://extensions` (or `edge://extensions`)
   - Enable "Developer mode" (toggle in top-right corner)
   - Click "Load unpacked"
   - Select the extension directory (the folder containing `manifest.json`)
   - The extension will remain installed permanently

2. **Test the Extension**:
   - Navigate to a Notion meeting page
   - Click the extension icon in the toolbar
   - The export modal should appear

**Note**: The extension will stay installed across browser restarts. To remove it, go back to `chrome://extensions` and click "Remove".

### Firefox (Temporary Installation Only)

**Important**: Firefox does not allow permanent installation of unsigned extensions outside of their Add-ons store. The extension will be removed when Firefox restarts.

1. **Load the Extension Temporarily**:
   - Open Firefox
   - Type `about:debugging` in the address bar
   - Click "This Firefox" in the left sidebar
   - Click "Load Temporary Add-on"
   - Navigate to the extension directory and select `manifest.json`

2. **For Permanent Firefox Installation**:
   - The extension must be signed by Mozilla and published to addons.mozilla.org
   - Alternatively, use Firefox Developer Edition or Nightly with `xpinstall.signatures.required` set to `false` in `about:config`

3. **Test the Extension**:
   - Navigate to a Notion meeting page (e.g., `https://*.notion.site/*`)
   - Click the extension icon in the toolbar
   - The export modal should appear

## Usage

1. **Navigate to a Notion Meeting Page**:
   - Open any Notion page that contains meeting notes
   - Example: `https://rowan-shift-183.notion.site/MyMeeting-...`

2. **Click the Extension Icon**:
   - Look for the Notion Exporter icon in your browser toolbar
   - Click it to open the export modal

3. **Choose Content Type and Format**:
   - Select either "Meeting Summary" or "Meeting Transcript"
   - Choose your preferred format (Word is selected by default):
     - **Word (.doc)**: Formatted document that can be opened in Microsoft Word
     - **Markdown (.md)**: Plain text with Markdown formatting
     - **Text (.txt)**: Plain text without formatting

4. **Download**:
   - Click the "Download" button
   - The file will be saved to your browser's default download location
   - Filename format: `[Meeting-Name]_[Summary|Transcript]_[YYYY-MM-DD].[ext]`

## How It Works

### Content Detection
The extension detects Notion pages by checking the URL pattern (`*.notion.site/*` or `*.notion.so/*`). When activated on a valid page, it shows the export modal; otherwise, it displays an error message.

### Content Extraction
The extension uses DOM parsing to extract content from the Notion page:
- Automatically clicks the Summary or Transcript tab based on your selection
- Extracts all content blocks from the active tab
- Removes links, footnote references, and Notion UI elements
- Preserves text formatting and structure

### Format Conversion
- **Plain Text**: Extracts text content with proper line breaks and paragraph structure
- **Markdown**: Converts HTML elements to Markdown syntax (headers, lists, emphasis)
- **Word (.doc)**: Creates an HTML document with Word-compatible formatting and Office XML namespaces

## Project Structure

```
NotionExportPlugin/
├── manifest.json              # Extension configuration
├── package.json              # Node.js dependencies
├── icons/                    # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   ├── icon128.png
│   └── icon.svg             # SVG template for creating icons
├── src/
│   ├── background/
│   │   └── background.js    # Background service worker
│   ├── content/
│   │   ├── content.js       # Content script for page interaction
│   │   └── modal.css        # Modal styling
│   └── utils/               # Utility functions (future use)
└── docs/
    └── PRD.md               # Product Requirements Document
```

## Development

### Prerequisites
- Node.js (for managing dependencies)
- Modern web browser (Firefox, Chrome, or Edge)

### Setup
```bash
# Install dependencies
npm install

# Run with auto-reload (recommended for development)
npm start
```

The `npm start` command will:
- Open Firefox with the extension loaded
- Auto-reload the extension when you save changes
- Keep a separate browser profile for testing

### Testing
1. Run `npm start` to load the extension with auto-reload
2. Navigate to a Notion page with meeting notes (make sure it has both Summary and Transcript tabs)
3. Test all three export formats for both summary and transcript
4. Verify error handling on non-Notion pages

### Making Changes
- **Background script**: Edit `src/background/background.js`
- **Content script**: Edit `src/content/content.js`
- **Styling**: Edit `src/content/modal.css`
- **Configuration**: Edit `manifest.json`

If using `npm start`, changes will auto-reload. Otherwise, manually reload:
- **Firefox**: Click "Reload" in `about:debugging`
- **Chrome/Edge**: Click the refresh icon on the extension card in `chrome://extensions`

## Known Limitations

1. **Word Format**: The .doc export is an HTML file with Office XML namespaces, not a true DOCX file
2. **DOM Parsing**: The extension relies on Notion's HTML structure, which may break if Notion updates their UI
3. **Authentication**: Works only on Notion pages you're already logged into
4. **Tab Structure**: Requires Notion pages to have separate Summary and Transcript tabs
5. **Browser Restrictions**: Error alerts cannot be shown on some restricted pages (chrome://, about:, etc.)

## Future Enhancements

- True DOCX generation using the `docx` library
- PDF export option
- Batch download multiple meetings
- Custom file naming templates
- Better content detection algorithms
- Support for more Notion page types

## Troubleshooting

### Extension doesn't appear in toolbar
- Make sure the extension loaded without errors in the browser's extension management page
- All icon files are included in the repository

### Modal doesn't show on Notion pages
- Verify you're on a `*.notion.site` or `*.notion.so` URL
- Check the browser console (F12) for JavaScript errors
- Try reloading the extension

### Download fails or produces empty files
- Ensure the Notion page has Summary and/or Transcript tabs
- Check that you're logged into Notion and can see the content
- Look for errors in the browser console (F12)

### Transcript downloads the wrong content
- Make sure the page has a separate "Transcript" tab
- The extension automatically clicks the tab - wait for the download to complete
- If tabs don't exist, the extension cannot distinguish between content types

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.
