// Content script for Notion Meeting Exporter
// This script runs on Notion pages and handles the modal UI and content extraction

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showModal') {
    showModal();
    sendResponse({ success: true });
  }
  return true;
});

// Create and show the export modal
function showModal() {
  // Remove existing modal if present
  const existingModal = document.getElementById('notion-export-modal');
  if (existingModal) {
    existingModal.remove();
  }

  // Create modal
  const modal = document.createElement('div');
  modal.id = 'notion-export-modal';

  const content = document.createElement('div');
  content.id = 'notion-export-modal-content';

  content.innerHTML = `
    <h2>Export Notion Meeting Notes</h2>

    <div class="export-section">
      <h3>Meeting Summary</h3>
      <div class="format-options">
        <div class="format-option">
          <input type="radio" id="summary-word" name="summary-format" value="docx" checked>
          <label for="summary-word">Word (.doc)</label>
        </div>
        <div class="format-option">
          <input type="radio" id="summary-md" name="summary-format" value="md">
          <label for="summary-md">Markdown (.md)</label>
        </div>
        <div class="format-option">
          <input type="radio" id="summary-txt" name="summary-format" value="txt">
          <label for="summary-txt">Text (.txt)</label>
        </div>
      </div>
      <button class="download-btn" id="download-summary">Download Summary</button>
      <div class="status-message" id="summary-status"></div>
    </div>

    <div class="export-section">
      <h3>Meeting Transcript</h3>
      <div class="format-options">
        <div class="format-option">
          <input type="radio" id="transcript-word" name="transcript-format" value="docx" checked>
          <label for="transcript-word">Word (.doc)</label>
        </div>
        <div class="format-option">
          <input type="radio" id="transcript-md" name="transcript-format" value="md">
          <label for="transcript-md">Markdown (.md)</label>
        </div>
        <div class="format-option">
          <input type="radio" id="transcript-txt" name="transcript-format" value="txt">
          <label for="transcript-txt">Text (.txt)</label>
        </div>
      </div>
      <button class="download-btn" id="download-transcript">Download Transcript</button>
      <div class="status-message" id="transcript-status"></div>
    </div>

    <div class="modal-footer">
      <button class="close-btn" id="close-modal">Close</button>
    </div>
  `;

  modal.appendChild(content);
  document.body.appendChild(modal);

  // Set up event listeners
  setupEventListeners(modal);
}

function setupEventListeners(modal) {
  // Close button
  document.getElementById('close-modal').addEventListener('click', () => {
    modal.remove();
  });

  // Close on background click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });

  // Download summary button
  document.getElementById('download-summary').addEventListener('click', async () => {
    const format = document.querySelector('input[name="summary-format"]:checked').value;
    await handleDownload('summary', format);
  });

  // Download transcript button
  document.getElementById('download-transcript').addEventListener('click', async () => {
    const format = document.querySelector('input[name="transcript-format"]:checked').value;
    await handleDownload('transcript', format);
  });
}

async function handleDownload(contentType, format) {
  const statusElement = document.getElementById(`${contentType}-status`);
  const buttonElement = document.getElementById(`download-${contentType}`);

  // Reset status
  statusElement.className = 'status-message';
  statusElement.textContent = '';

  // Disable button
  buttonElement.disabled = true;
  buttonElement.textContent = 'Processing...';

  try {
    // If downloading transcript, try to switch to the transcript tab first
    if (contentType === 'transcript') {
      await switchToTab('transcript');
    } else if (contentType === 'summary') {
      await switchToTab('summary');
    }

    // Extract content from the page
    const content = extractContent(contentType);

    if (!content) {
      throw new Error(`Could not find ${contentType} content on this page`);
    }

    // Get meeting title and date
    const meetingInfo = getMeetingInfo();

    // Convert to requested format
    const { blob, extension } = await convertToFormat(content, format, meetingInfo);

    // Generate filename
    const filename = generateFilename(meetingInfo.title, contentType, meetingInfo.date, extension);

    // Download the file
    await downloadFile(blob, filename);

    // Show success message
    statusElement.className = 'status-message success';
    statusElement.textContent = `Successfully downloaded ${filename}`;

  } catch (error) {
    console.error('Download error:', error);
    statusElement.className = 'status-message error';
    statusElement.textContent = `Error: ${error.message}`;
  } finally {
    // Re-enable button
    buttonElement.disabled = false;
    buttonElement.textContent = `Download ${contentType.charAt(0).toUpperCase() + contentType.slice(1)}`;
  }
}

async function switchToTab(tabName) {
  // Try to find and click the tab button for the requested content
  // Look for tabs with role="tab" and id ending with the tab name
  const tabs = document.querySelectorAll('[role="tab"]');

  for (const tab of tabs) {
    const id = tab.getAttribute('id') || '';
    const text = tab.textContent.toLowerCase().trim();

    // Check if this is the tab we want by ID or text content
    if (id.includes(`-${tabName}-tab`) || text === tabName) {
      tab.click();
      // Wait for content to load
      await new Promise(resolve => setTimeout(resolve, 1500));
      return;
    }
  }
}

function extractContent(contentType) {
  // This function extracts content from the Notion page
  // After switching tabs, all visible content should be what we want

  try {
    // Find all blocks on the page
    const allBlocks = document.querySelectorAll('[data-block-id]');

    if (!allBlocks || allBlocks.length === 0) {
      throw new Error('Could not find page content');
    }

    // Create a container for the content
    const container = document.createElement('div');

    // Skip the first block (title) and collect the rest
    // Since we've switched to the correct tab, all visible content is what we want
    for (let i = 1; i < allBlocks.length; i++) {
      container.appendChild(allBlocks[i].cloneNode(true));
    }

    // If container is empty, something went wrong
    if (container.children.length === 0) {
      throw new Error(`No content found for ${contentType}`);
    }

    // Clean up the content
    return cleanContent(container);

  } catch (error) {
    console.error('Content extraction error:', error);
    return null;
  }
}

function cleanContent(element) {
  // Remove Notion-specific UI elements
  const clone = element.cloneNode(true);

  // Remove elements that shouldn't be exported
  const selectorsToRemove = [
    '.notion-presence-container',
    '.notion-topbar',
    '.notion-sidebar',
    '[data-content-editable-void="true"]',
    'button',
    'input',
    'select'
  ];

  selectorsToRemove.forEach(selector => {
    clone.querySelectorAll(selector).forEach(el => el.remove());
  });

  // Remove all <a> links completely (including their text content if they only contain numbers)
  clone.querySelectorAll('a').forEach(link => {
    const linkText = link.textContent.trim();
    // If the link is just numbers (like footnote references), remove it entirely
    if (/^\d+(\s+\d+)*$/.test(linkText)) {
      link.remove();
    } else {
      // Otherwise keep the text content
      const textNode = document.createTextNode(linkText);
      link.parentNode.replaceChild(textNode, link);
    }
  });

  return clone;
}

function getMeetingInfo() {
  // Extract meeting title and date from the page
  const titleElement = document.querySelector('h1') ||
                      document.querySelector('[data-content-editable-leaf="true"]') ||
                      document.querySelector('.notion-page-block');

  const title = titleElement ?
                titleElement.textContent.trim().replace(/[^a-z0-9]/gi, '-').substring(0, 50) :
                'meeting-notes';

  const today = new Date();
  const date = today.toISOString().split('T')[0]; // YYYY-MM-DD format

  return { title, date };
}

async function convertToFormat(content, format, meetingInfo) {
  switch (format) {
    case 'txt':
      return convertToText(content);

    case 'md':
      return convertToMarkdown(content, meetingInfo);

    case 'docx':
      return await convertToWord(content, meetingInfo);

    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

function convertToText(content) {
  // Extract text with proper line breaks and avoid duplicates
  let text = '';
  const processedTexts = new Set();

  // Process each block to maintain structure
  const blocks = content.querySelectorAll('[data-block-id]');

  if (blocks.length > 0) {
    blocks.forEach(block => {
      // Get only the direct text content, not nested blocks
      let blockText = '';

      // Get text from direct text nodes and spans, but avoid nested blocks
      const walker = document.createTreeWalker(
        block,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: function(node) {
            // Check if this text node is inside a nested block
            let parent = node.parentElement;
            while (parent && parent !== block) {
              if (parent.hasAttribute('data-block-id')) {
                return NodeFilter.FILTER_REJECT;
              }
              parent = parent.parentElement;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        }
      );

      let textParts = [];
      let node;
      while (node = walker.nextNode()) {
        const text = node.textContent.trim();
        if (text && text !== '​') {
          textParts.push(text);
        }
      }

      blockText = textParts.join(' ').trim();

      // Only add if we haven't seen this text before and it's not empty
      if (blockText && !processedTexts.has(blockText)) {
        processedTexts.add(blockText);
        text += blockText + '\n\n';
      }
    });
  } else {
    // Fallback: process common HTML elements
    const elements = content.querySelectorAll('h1, h2, h3, h4, h5, h6, p, div, li');
    elements.forEach(el => {
      const elementText = el.textContent.trim();
      if (elementText && !processedTexts.has(elementText)) {
        processedTexts.add(elementText);
        text += elementText + '\n\n';
      }
    });
  }

  // If still no text, fallback to textContent
  if (!text.trim()) {
    text = content.textContent || '';
  }

  const blob = new Blob([text.trim()], { type: 'text/plain' });
  return { blob, extension: 'txt' };
}

function convertToMarkdown(content, meetingInfo) {
  // Convert HTML to Markdown
  let markdown = `# ${meetingInfo.title}\n\n`;
  markdown += `Date: ${meetingInfo.date}\n\n---\n\n`;

  // Simple HTML to Markdown conversion
  const htmlContent = content.innerHTML;

  // Basic conversion rules
  let md = htmlContent
    // Headers
    .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
    .replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n')
    // Lists
    .replace(/<ul[^>]*>/gi, '\n')
    .replace(/<\/ul>/gi, '\n')
    .replace(/<ol[^>]*>/gi, '\n')
    .replace(/<\/ol>/gi, '\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
    // Paragraphs
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
    .replace(/<div[^>]*>(.*?)<\/div>/gi, '$1\n')
    // Formatting
    .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**')
    .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
    .replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*')
    .replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`')
    // Links
    .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
    // Line breaks
    .replace(/<br\s*\/?>/gi, '\n')
    // Remove remaining HTML tags
    .replace(/<[^>]+>/g, '')
    // Decode HTML entities
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    // Clean up extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  markdown += md;

  const blob = new Blob([markdown], { type: 'text/markdown' });
  return { blob, extension: 'md' };
}

async function convertToWord(content, meetingInfo) {
  // Create an HTML document that Microsoft Word can open
  // Word can open HTML files with .doc extension (not true DOCX, but works)

  const html = `
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset="utf-8">
<title>${meetingInfo.title}</title>
<!--[if gte mso 9]>
<xml>
<w:WordDocument>
<w:View>Print</w:View>
<w:Zoom>90</w:Zoom>
<w:DoNotOptimizeForBrowser/>
</w:WordDocument>
</xml>
<![endif]-->
<style>
body {
  font-family: Calibri, Arial, sans-serif;
  font-size: 11pt;
  line-height: 1.5;
}
h1 {
  font-size: 18pt;
  font-weight: bold;
  color: #2c3e50;
  border-bottom: 2px solid #3498db;
  padding-bottom: 8px;
  margin-bottom: 12px;
}
h2 {
  font-size: 14pt;
  font-weight: bold;
  color: #34495e;
  margin-top: 16px;
  margin-bottom: 8px;
}
h3 {
  font-size: 12pt;
  font-weight: bold;
  color: #7f8c8d;
  margin-top: 12px;
  margin-bottom: 6px;
}
p {
  margin: 8px 0;
}
.metadata {
  color: #7f8c8d;
  font-size: 10pt;
  margin-bottom: 16px;
}
</style>
</head>
<body>
<h1>${meetingInfo.title}</h1>
<div class="metadata">Date: ${meetingInfo.date}</div>
<hr>
${content.innerHTML}
</body>
</html>
  `;

  // Use application/msword MIME type for .doc format
  const blob = new Blob(['\ufeff', html], {
    type: 'application/msword'
  });
  return { blob, extension: 'doc' };
}

function generateFilename(title, contentType, date, extension) {
  const safeTitle = title.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  const typeLabel = contentType.charAt(0).toUpperCase() + contentType.slice(1);
  return `${safeTitle}_${typeLabel}_${date}.${extension}`;
}

async function downloadFile(blob, filename) {
  // Create a download link and trigger it
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // Clean up the URL
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
