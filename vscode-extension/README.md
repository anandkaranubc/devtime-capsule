# DevTime Capsule VS Code Extension

Capture and query your code design decisions directly from VS Code.

## Features

### 🧠 Capture Decisions (Cmd+Shift+D)

- Select code or work with entire file
- Auto-captures file name and code
- Quick input for explanation, tags, and decision type
- Sends directly to DevTime Capsule API

### 💬 Sidebar Chat

- Ask questions about your code right in VS Code
- Get AI-powered answers based on your stored decisions
- Auto-includes current file context

## Installation

1. Open this folder in VS Code
2. Press `F5` to launch Extension Development Host
3. In the new window, the extension will be active

Or install from .vsix:

```bash
cd vscode-extension
npm install
vsce package
code --install-extension devtime-capsule-1.0.0.vsix
```

## Setup

1. Open VS Code Settings (Cmd+,)
2. Search for "DevTime"
3. Set API URL (default: http://localhost:3001)

## Usage

### Capture a Decision

1. Open any code file
2. Select the code (or leave empty for entire file)
3. Press `Cmd+Shift+D` (or `Ctrl+Shift+D` on Windows/Linux)
4. Enter your explanation
5. Add tags and select decision type
6. Done! ✅

### Query Your Code

1. Click the DevTime icon in the activity bar (left sidebar)
2. Type your question in the chat
3. Press Enter or click "Ask Question"
4. Get instant answers based on your code decisions

## Requirements

- DevTime Capsule backend running (default: http://localhost:3001)
- VS Code 1.85.0 or higher

## Configuration

- `devtime.apiUrl`: API endpoint URL
- `devtime.projectId`: Current project ID (auto-set on first use)

## Commands

- `DevTime: Capture Decision` - Capture a code decision
- `DevTime: Open Chat` - Open the chat sidebar
