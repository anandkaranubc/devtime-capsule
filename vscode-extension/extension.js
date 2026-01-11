const vscode = require('vscode');
const axios = require('axios');

let chatViewProvider;

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  console.log('DevTime Capsule extension is now active!');

  // Register capture decision command
  let captureCommand = vscode.commands.registerCommand('devtime.captureDecision', async () => {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('No active editor found');
      return;
    }

    // Get file name - if untitled, ask user
    let fileName = vscode.workspace.asRelativePath(editor.document.uri);
    if (fileName.startsWith('Untitled') || fileName.includes('untitled')) {
      fileName = await vscode.window.showInputBox({
        prompt: 'Enter file name (e.g., auth.js, UserService.ts)',
        placeHolder: 'example.js'
      });

      if (!fileName) {
        vscode.window.showErrorMessage('File name is required');
        return;
      }
    }

    // Get selected code or entire document
    const selection = editor.selection;
    const code = selection.isEmpty
      ? editor.document.getText()
      : editor.document.getText(selection);

    if (!code.trim()) {
      vscode.window.showErrorMessage('No code to capture');
      return;
    }

    // Get API URL and Project ID from settings
    const config = vscode.workspace.getConfiguration('devtime');
    const apiUrl = config.get('apiUrl');

    // Always prompt for project selection
    const projects = await fetchProjects(apiUrl);
    let projectId;

    if (projects.length === 0) {
      // Create new project
      const projectName = await vscode.window.showInputBox({
        prompt: 'Enter project name',
        placeHolder: 'My Awesome Project'
      });

      if (!projectName) return;

      const newProject = await createProject(apiUrl, projectName);
      projectId = newProject.id;
    } else {
      // Select existing project
      const items = projects.map(p => ({ label: p.name, id: p.id }));
      items.push({ label: '$(plus) Create New Project', id: 'new' });

      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Select a project'
      });

      if (!selected) return;

      if (selected.id === 'new') {
        const projectName = await vscode.window.showInputBox({
          prompt: 'Enter project name',
          placeHolder: 'My Awesome Project'
        });

        if (!projectName) return;

        const newProject = await createProject(apiUrl, projectName);
        projectId = newProject.id;
      } else {
        projectId = selected.id;
      }
    }

    // Get explanation from user
    const explanation = await vscode.window.showInputBox({
      prompt: 'Why did you make this decision?',
      placeHolder: 'e.g., Used JWT instead of sessions because we need stateless auth for mobile app',
      multiline: true
    });

    if (!explanation) return;

    // Get tags (optional)
    const tagsInput = await vscode.window.showInputBox({
      prompt: 'Add tags (comma-separated, optional)',
      placeHolder: 'e.g., authentication, security, performance'
    });

    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()) : [];

    // Get decision type
    const decisionType = await vscode.window.showQuickPick([
      'Technical',
      'Architecture',
      'Performance',
      'Security',
      'UX',
      'Business',
      'Other'
    ], {
      placeHolder: 'Select decision type'
    });

    if (!decisionType) return;

    // Show progress
    await vscode.window.withProgress({
      location: vscode.ProgressLocation.Notification,
      title: 'Capturing decision...',
      cancellable: false
    }, async () => {
      try {
        await captureDecision(apiUrl, projectId, {
          fileName,
          code,
          explanation,
          tags,
          decisionType
        });

        vscode.window.showInformationMessage('✅ Decision captured successfully!');
      } catch (error) {
        vscode.window.showErrorMessage(`Failed to capture decision: ${error.message}`);
      }
    });
  });

  // Register chat view provider
  chatViewProvider = new ChatViewProvider(context.extensionUri);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('devtime.chatView', chatViewProvider)
  );

  // Register open chat command
  let openChatCommand = vscode.commands.registerCommand('devtime.openChat', () => {
    vscode.commands.executeCommand('workbench.view.extension.devtime-capsule');
  });

  context.subscriptions.push(captureCommand, openChatCommand);
}

async function fetchProjects(apiUrl) {
  try {
    const response = await axios.get(`${apiUrl}/api/projects`);
    return response.data.projects || response.data || [];
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return [];
  }
}

async function createProject(apiUrl, name) {
  const response = await axios.post(`${apiUrl}/api/projects`, { name });
  return response.data.project || response.data;
}

async function captureDecision(apiUrl, projectId, data) {
  await axios.post(`${apiUrl}/api/capsules`, {
    projectId,
    fileName: data.fileName,
    code: data.code,
    explanation: data.explanation,
    tags: data.tags,
    decisionType: data.decisionType
  });
}

class ChatViewProvider {
  constructor(extensionUri) {
    this._extensionUri = extensionUri;
    this._view = null;
  }

  resolveWebviewView(webviewView) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri]
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // Handle messages from the webview
    webviewView.webview.onDidReceiveMessage(async (data) => {
      switch (data.type) {
        case 'query':
          await this.handleQuery(data.question, data.codeContext);
          break;
      }
    });
  }

  async handleQuery(question, codeContext) {
    const config = vscode.workspace.getConfiguration('devtime');
    const apiUrl = config.get('apiUrl');
    const projectId = config.get('projectId');

    if (!projectId) {
      this._view.webview.postMessage({
        type: 'error',
        message: 'Please select a project first (use DevTime: Capture Decision command)'
      });
      return;
    }

    try {
      // Get current file context if available
      const editor = vscode.window.activeTextEditor;
      const currentFileContext = editor && !codeContext ? editor.document.getText() : codeContext;

      const response = await axios.post(`${apiUrl}/api/query`, {
        projectId,
        question,
        codeContext: currentFileContext
      });

      this._view.webview.postMessage({
        type: 'answer',
        data: response.data
      });
    } catch (error) {
      this._view.webview.postMessage({
        type: 'error',
        message: `Failed to query: ${error.message}`
      });
    }
  }

  _getHtmlForWebview(webview) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DevTime Chat</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background-color: var(--vscode-editor-background);
      padding: 10px;
    }

    .container {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }

    .chat-header {
      padding: 10px;
      border-bottom: 1px solid var(--vscode-panel-border);
      margin-bottom: 10px;
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 10px;
      margin-bottom: 10px;
    }

    .message {
      margin-bottom: 15px;
      padding: 10px;
      border-radius: 5px;
    }

    .message.question {
      background-color: var(--vscode-input-background);
      border-left: 3px solid var(--vscode-button-background);
    }

    .message.answer {
      background-color: var(--vscode-editor-inactiveSelectionBackground);
      border-left: 3px solid var(--vscode-textLink-foreground);
    }

    .message.error {
      background-color: var(--vscode-inputValidation-errorBackground);
      border-left: 3px solid var(--vscode-errorForeground);
    }

    .message-label {
      font-weight: bold;
      margin-bottom: 5px;
      opacity: 0.8;
      font-size: 0.9em;
    }

    .input-area {
      border-top: 1px solid var(--vscode-panel-border);
      padding-top: 10px;
    }

    textarea {
      width: 100%;
      background-color: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      border: 1px solid var(--vscode-input-border);
      padding: 8px;
      border-radius: 3px;
      resize: vertical;
      min-height: 60px;
      font-family: var(--vscode-font-family);
    }

    textarea:focus {
      outline: 1px solid var(--vscode-focusBorder);
    }

    button {
      margin-top: 8px;
      width: 100%;
      background-color: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
      border: none;
      padding: 8px 16px;
      border-radius: 3px;
      cursor: pointer;
      font-weight: 500;
    }

    button:hover {
      background-color: var(--vscode-button-hoverBackground);
    }

    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .empty-state {
      text-align: center;
      padding: 40px 20px;
      opacity: 0.6;
    }

    .capsule-link {
      display: inline-block;
      margin: 5px 5px 5px 0;
      padding: 4px 8px;
      background-color: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
      border-radius: 3px;
      font-size: 0.85em;
      text-decoration: none;
    }

    .loading {
      text-align: center;
      padding: 10px;
      opacity: 0.7;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="chat-header">
      <h3>💬 Code Chat</h3>
      <p style="font-size: 0.9em; opacity: 0.7; margin-top: 5px;">Ask questions about your code decisions</p>
    </div>

    <div class="chat-messages" id="messages">
      <div class="empty-state">
        <p>👋 Ask me anything about your code!</p>
        <p style="margin-top: 10px; font-size: 0.9em;">Try: "Why did we choose this approach?"</p>
      </div>
    </div>

    <div class="input-area">
      <textarea 
        id="question" 
        placeholder="Ask a question about your code..."
        rows="3"
      ></textarea>
      <button id="askBtn">Ask Question</button>
    </div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    const messages = document.getElementById('messages');
    const questionInput = document.getElementById('question');
    const askBtn = document.getElementById('askBtn');

    askBtn.addEventListener('click', () => {
      const question = questionInput.value.trim();
      if (!question) return;

      // Clear empty state
      if (messages.querySelector('.empty-state')) {
        messages.innerHTML = '';
      }

      // Add question to chat
      addMessage('question', question);
      
      // Show loading
      addMessage('loading', 'Thinking...');
      
      // Send to extension
      vscode.postMessage({
        type: 'query',
        question: question,
        codeContext: ''
      });

      questionInput.value = '';
      askBtn.disabled = true;
    });

    // Handle Enter key (Shift+Enter for new line)
    questionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        askBtn.click();
      }
    });

    function addMessage(type, content) {
      const msg = document.createElement('div');
      msg.className = \`message \${type}\`;
      
      if (type === 'loading') {
        msg.textContent = content;
        msg.id = 'loading-msg';
      } else if (type === 'question') {
        msg.innerHTML = \`
          <div class="message-label">You asked:</div>
          <div>\${escapeHtml(content)}</div>
        \`;
      } else if (type === 'answer') {
        msg.innerHTML = \`
          <div class="message-label">Answer:</div>
          <div>\${escapeHtml(content)}</div>
        \`;
      } else if (type === 'error') {
        msg.innerHTML = \`
          <div class="message-label">Error:</div>
          <div>\${escapeHtml(content)}</div>
        \`;
      }
      
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
    }

    function escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    // Handle messages from extension
    window.addEventListener('message', event => {
      const message = event.data;
      
      // Remove loading message
      const loadingMsg = document.getElementById('loading-msg');
      if (loadingMsg) {
        loadingMsg.remove();
      }

      switch (message.type) {
        case 'answer':
          addMessage('answer', message.data.answer);
          askBtn.disabled = false;
          break;
        case 'error':
          addMessage('error', message.message);
          askBtn.disabled = false;
          break;
      }
    });
  </script>
</body>
</html>`;
  }
}

function deactivate() { }

module.exports = {
  activate,
  deactivate
};
