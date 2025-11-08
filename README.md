# 🚀 Ultimate Productivity Extension

A powerful Chrome extension designed to boost your productivity by helping you stay focused, organized, and efficient while browsing the web.

## ✨ Features

### 🎯 Focus Mode
- **Distraction-free browsing**: Automatically hides distracting elements like ads, social media widgets, and sidebars
- **Content highlighting**: Emphasizes main content with clean, readable styling
- **Quick toggle**: Easy activation via popup or keyboard shortcut (Ctrl/Cmd + Shift + F)
- **Visual indicator**: Shows when focus mode is active with a floating indicator

### 💾 Tab Management
- **Save important tabs**: Quickly save tabs for later reference
- **Organized storage**: View and manage all saved tabs in one place
- **One-click access**: Open saved tabs with a single click
- **Context menu integration**: Right-click to save tabs directly from any page

### 📝 Quick Notes
- **Instant note-taking**: Capture thoughts and ideas while browsing
- **Context-aware**: Notes are linked to the current page
- **Persistent storage**: Notes are saved locally and persist across sessions
- **Easy access**: View and manage notes from the extension popup

### ⚙️ Customizable Settings
- **Dark mode**: Toggle between light and dark themes
- **Notification preferences**: Control when and how you receive notifications
- **Persistent settings**: All preferences are saved and restored

### 🎨 Modern UI
- **Beautiful design**: Clean, modern interface with gradient backgrounds
- **Responsive layout**: Works perfectly on different screen sizes
- **Smooth animations**: Polished interactions and transitions
- **Accessibility**: Keyboard shortcuts and clear visual feedback

## 🚀 Installation

### Method 1: Load as Unpacked Extension (Development)

1. **Download or clone this repository**
   ```bash
   git clone <repository-url>
   cd ultimate-productivity-extension
   ```

2. **Open Chrome Extensions page**
   - Open Chrome and navigate to `chrome://extensions/`
   - Or go to Menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the `ultimate-productivity-extension` folder
   - The extension should now appear in your extensions list

5. **Pin the extension**
   - Click the puzzle piece icon in Chrome's toolbar
   - Find "Ultimate Productivity Extension" and click the pin icon

### Method 2: Install from Chrome Web Store (Coming Soon)
*This extension will be available on the Chrome Web Store soon.*

## 📖 How to Use

### Getting Started
1. **Click the extension icon** in your Chrome toolbar to open the popup
2. **Explore the features** using the buttons in the popup interface
3. **Try focus mode** by clicking the "Focus Mode" button or using Ctrl/Cmd + Shift + F

### Focus Mode
- **Activate**: Click the Focus Mode button in the popup or use the keyboard shortcut
- **Visual feedback**: A floating indicator will show when focus mode is active
- **Deactivate**: Click the indicator or use the keyboard shortcut again
- **Automatic**: Focus mode can be set to activate automatically on certain sites

### Saving Tabs
- **From popup**: Click "Save Tab" while on any webpage
- **From context menu**: Right-click on any page and select "Save Tab to Ultimate Productivity"
- **Manage saved tabs**: View all saved tabs in the popup's "Saved Items" section

### Quick Notes
- **Create notes**: Click "Quick Notes" in the popup or right-click and select "Add Quick Note"
- **Context-aware**: Notes are automatically linked to the current page
- **Access notes**: View all notes in the popup interface

### Settings
- **Dark mode**: Toggle the dark mode switch in the popup
- **Notifications**: Control notification preferences
- **Settings persist**: All preferences are automatically saved

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + Shift + F` | Toggle Focus Mode |

## 🛠️ Technical Details

### Architecture
- **Manifest V3**: Uses the latest Chrome extension manifest format
- **Service Worker**: Background script for extension lifecycle management
- **Content Scripts**: Inject functionality into web pages
- **Storage API**: Local storage for user preferences and data
- **Context Menus**: Right-click integration for quick actions

### File Structure
```
ultimate-productivity-extension/
├── manifest.json          # Extension configuration
├── popup.html             # Extension popup interface
├── popup.css              # Popup styling
├── popup.js               # Popup functionality
├── background.js          # Service worker script
├── content.js             # Content script for page interaction
├── content.css            # Content script styles
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # This file
```

### Permissions
- **activeTab**: Access to the current tab for saving and focus mode
- **storage**: Local storage for user preferences and saved data
- **tabs**: Tab management for opening saved tabs
- **contextMenus**: Right-click menu integration
- **declarativeNetRequest**: Site blocking functionality (Manifest V3 compliant)
- **alarms**: Productivity reminders and Pomodoro timer
- **host_permissions**: Access to all URLs for site blocking

## 🔧 Development

### Prerequisites
- Chrome browser (version 88+)
- Basic knowledge of HTML, CSS, and JavaScript

### Local Development
1. **Make changes** to the extension files
2. **Reload the extension** in `chrome://extensions/`
3. **Test functionality** in a new tab or existing tabs
4. **Debug** using Chrome DevTools

### Building for Production
1. **Test thoroughly** on different websites
2. **Optimize code** and remove console logs
3. **Create a ZIP file** of the extension folder
4. **Submit to Chrome Web Store** (if publishing)

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature-name`
3. **Make your changes** and test thoroughly
4. **Commit your changes**: `git commit -m 'Add feature'`
5. **Push to the branch**: `git push origin feature-name`
6. **Submit a pull request**

### Areas for Contribution
- **New features**: Additional productivity tools
- **UI improvements**: Better design and user experience
- **Performance**: Optimize code and reduce resource usage
- **Accessibility**: Improve accessibility features
- **Documentation**: Better guides and examples

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Bug Reports & Feature Requests

Found a bug or have a feature request? Please:

1. **Check existing issues** on GitHub
2. **Create a new issue** with detailed description
3. **Include steps to reproduce** (for bugs)
4. **Provide screenshots** if applicable

## 🔮 Roadmap

### Upcoming Features
- **Website-specific settings**: Customize focus mode per website
- **Time tracking**: Track time spent on different websites
- **Productivity analytics**: Insights into browsing habits
- **Sync across devices**: Cloud storage for settings and data
- **More keyboard shortcuts**: Additional productivity shortcuts
- **Website blocking**: Block distracting websites during focus time
- **Pomodoro timer**: Built-in timer for work sessions

### Version History
- **v1.0.0**: Initial release with focus mode, tab saving, and quick notes

## 🙏 Acknowledgments

- **Chrome Extensions API**: For providing the platform
- **Open source community**: For inspiration and tools
- **Beta testers**: For feedback and suggestions

## 📞 Support

Need help? Here are your options:

- **GitHub Issues**: For bug reports and feature requests
- **Documentation**: Check this README and inline comments
- **Community**: Join discussions in GitHub Discussions

---

**Made with ❤️ for productivity enthusiasts**

*Happy browsing and stay productive!* 🚀
