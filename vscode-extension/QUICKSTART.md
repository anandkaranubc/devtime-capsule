# Quick Start: VS Code Extension

## Install the Extension

1. **Open the extension folder**:

   ```bash
   code /Users/loadedguns/Downloads/devai/vscode-extension
   ```

2. **Press F5** to launch Extension Development Host
   - A new VS Code window will open with the extension loaded

## Use It!

### Method 1: Capture Decision (Keyboard Shortcut)

1. Open any code file
2. Select some code (or don't, it will use the whole file)
3. Press **Cmd+Shift+D** (Mac) or **Ctrl+Shift+D** (Windows/Linux)
4. Follow the prompts:
   - Create/select project
   - Enter why you made this decision
   - Add tags (optional)
   - Select decision type
5. Done! Decision captured ✅

### Method 2: Chat in Sidebar

1. Click the **Archive icon** in the left activity bar
2. Type your question: "Why did we choose this approach?"
3. Press Enter
4. Get instant answers based on your code decisions!

## Configuration (Optional)

Open VS Code Settings (Cmd+,) and search for "DevTime":

- **API URL**: Default is `http://localhost:3001`
- **Project ID**: Auto-set on first capture

## Tips

- The extension auto-captures the current file name and selected code
- Chat automatically includes your current file as context
- Use descriptive explanations when capturing decisions
- Tag decisions for better searchability

## Troubleshooting

**Extension not working?**

- Make sure DevTime Capsule backend is running on http://localhost:3001
- Check the Output panel: "DevTime Capsule" for errors

**Want to package for permanent install?**

```bash
cd vscode-extension
npm install -g @vscode/vsce
vsce package
code --install-extension devtime-capsule-1.0.0.vsix
```
