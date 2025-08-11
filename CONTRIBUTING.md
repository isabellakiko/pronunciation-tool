# Contributing to English Pronunciation Tool

Thank you for your interest in contributing to the English Pronunciation Tool! This document provides guidelines and information for contributors.

## 🤝 Ways to Contribute

### 1. Bug Reports
- Use the [GitHub Issues](https://github.com/stephenchan-dev/english-pronunciation-tool/issues) to report bugs
- Include detailed steps to reproduce
- Provide browser/OS information
- Include screenshots if applicable

### 2. Feature Requests
- Open an issue with the "enhancement" label
- Describe the feature and its benefits
- Consider implementation complexity
- Be open to discussion and feedback

### 3. Code Contributions
- Fix bugs or implement new features
- Improve performance or accessibility
- Enhance documentation
- Write or improve tests

### 4. Documentation
- Improve README or other documentation
- Add code comments
- Create tutorials or examples
- Translate documentation

## 🚀 Development Setup

### Prerequisites
- Node.js 16+ and npm 8+
- Git
- Modern browser for testing
- Text editor (VS Code recommended)

### Setup Steps
```bash
# 1. Fork and clone the repository
git clone https://github.com/YOUR_USERNAME/english-pronunciation-tool.git
cd english-pronunciation-tool

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open http://localhost:3000
```

### Project Structure
```
english-pronunciation-tool/
├── src/                    # Source code (after restructure)
├── tests/                  # Test files
├── scripts/                # Build and deployment scripts
├── docs/                   # Documentation
├── examples/               # Usage examples
├── .github/                # GitHub workflows
└── dist/                   # Built files (generated)
```

## 📋 Development Guidelines

### Code Style
- Follow the existing code style
- Use ESLint and Prettier (configured)
- Write clear, descriptive variable names
- Add comments for complex logic
- Keep functions small and focused

### JavaScript Standards
```javascript
// Use const/let instead of var
const apiUrl = 'https://dict.youdao.com/dictvoice';

// Use arrow functions for short functions
const formatDate = timestamp => new Date(timestamp).toLocaleDateString();

// Use template literals
const message = `Playing ${word} with ${accent} accent`;

// Use destructuring when appropriate
const { word, accent, timestamp } = favoriteItem;

// Handle errors gracefully
try {
  await audio.play();
} catch (error) {
  console.error('Audio playback failed:', error);
  showToast('播放失败，请检查网络连接', 'error');
}
```

### CSS Guidelines
```css
/* Use CSS custom properties (variables) */
.button {
  background: var(--primary-color);
  border-radius: var(--border-radius-base);
}

/* Follow mobile-first responsive design */
.container {
  padding: 1rem;
}

@media (min-width: 768px) {
  .container {
    padding: 2rem;
  }
}

/* Use semantic class names */
.pronunciation-input { /* Good */ }
.blue-box { /* Avoid */ }
```

### Accessibility
- Use semantic HTML elements
- Provide alt text for images
- Ensure keyboard navigation works
- Maintain good color contrast
- Add ARIA labels where needed

```html
<!-- Good accessibility -->
<button 
  aria-label="播放 hello 的发音"
  onclick="playWord('hello')"
>
  <i class="fas fa-play" aria-hidden="true"></i>
  播放
</button>

<!-- Add screen reader announcements -->
<div 
  id="status" 
  aria-live="polite" 
  aria-atomic="true"
  class="sr-only"
>
  正在播放...
</div>
```

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- pronunciation.test.js
```

### Writing Tests
```javascript
describe('Feature Name', () => {
  test('should do something specific', () => {
    // Arrange
    const input = 'test-value';
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe('expected-value');
  });
});
```

### Test Coverage Requirements
- Maintain >80% code coverage
- Test both happy and error paths
- Include integration tests for user flows
- Mock external dependencies appropriately

## 🔄 Workflow

### Branch Naming
- `feature/feature-name` - New features
- `bugfix/issue-number` - Bug fixes
- `docs/improvement-name` - Documentation
- `refactor/component-name` - Code refactoring

### Commit Messages
Follow [Conventional Commits](https://www.conventionalcommits.org/) format:

```
type(scope): description

[optional body]

[optional footer]
```

Examples:
```
feat(audio): add speed control for pronunciation playback

- Add speed selection dropdown (0.5x to 1.5x)
- Update audio playback logic to support speed changes
- Add tests for speed control functionality

Closes #123
```

```
fix(favorites): prevent duplicate entries in favorites list

The favorites system was allowing duplicate words to be added.
Now checks for existing entries before adding new ones.

Fixes #456
```

```
docs(readme): improve installation instructions

- Add troubleshooting section
- Update dependency versions
- Add development setup examples
```

### Pull Request Process

1. **Before Creating PR**
   ```bash
   # Ensure your code is formatted and linted
   npm run format
   npm run lint:fix
   
   # Run tests
   npm test
   
   # Build successfully
   npm run build
   ```

2. **PR Title and Description**
   - Clear, descriptive title
   - Reference related issues
   - Describe changes and reasoning
   - Include screenshots for UI changes
   - List any breaking changes

3. **Review Process**
   - At least one maintainer approval required
   - All CI checks must pass
   - Address feedback promptly
   - Keep PR scope focused

4. **After Approval**
   - Squash commits if requested
   - Maintainer will merge when ready

## 🌟 Feature Development

### Adding New Features

1. **Planning Phase**
   - Create or comment on related issue
   - Discuss approach with maintainers
   - Consider backward compatibility
   - Plan testing strategy

2. **Implementation Phase**
   - Create feature branch
   - Implement core functionality
   - Add comprehensive tests
   - Update documentation

3. **Integration Phase**
   - Test with existing features
   - Ensure responsive design
   - Verify accessibility
   - Performance testing

### API Integration Guidelines

When adding new external APIs:

```javascript
// Create a dedicated service module
class YoudaoService {
  constructor() {
    this.baseUrl = 'https://dict.youdao.com';
    this.timeout = 5000;
  }

  async getAudio(word, accent = '1') {
    const url = `${this.baseUrl}/dictvoice?type=${accent}&audio=${encodeURIComponent(word)}`;
    
    try {
      // Implement with proper error handling
      const audio = new Audio(url);
      return audio;
    } catch (error) {
      console.error('API request failed:', error);
      throw new Error('Failed to load pronunciation audio');
    }
  }
}
```

## 🐛 Bug Fixes

### Bug Fix Process
1. Reproduce the issue locally
2. Write a failing test that captures the bug
3. Implement the fix
4. Ensure the test passes
5. Verify no regression in other areas

### Common Issues and Solutions

**Audio Not Playing**
- Check CORS policies
- Verify network connectivity
- Handle browser autoplay restrictions

**LocalStorage Issues**
- Check storage quota limits
- Implement graceful degradation
- Provide user feedback

**Performance Problems**
- Profile with browser dev tools
- Optimize DOM operations
- Implement debouncing for user input

## 📝 Documentation Standards

### Code Documentation
```javascript
/**
 * Plays pronunciation audio for a given word
 * @param {string} word - The word to pronounce
 * @param {string} accent - '1' for British, '0' for American
 * @param {Object} options - Additional playback options
 * @param {number} options.speed - Playback speed (0.5-2.0)
 * @param {number} options.repeat - Number of times to repeat
 * @returns {Promise<void>} Promise that resolves when playback starts
 * @throws {Error} When audio fails to load or play
 */
async playAudio(word, accent = '1', options = {}) {
  // Implementation here
}
```

### README Updates
- Keep installation instructions current
- Update feature lists
- Include new usage examples
- Maintain changelog

## 🔧 Performance Considerations

### Optimization Guidelines
- Minimize DOM manipulations
- Use event delegation
- Implement lazy loading
- Optimize image assets
- Cache API responses appropriately

### Monitoring
- Use browser performance tools
- Monitor bundle size
- Check memory usage
- Test on various devices

## 🌐 Internationalization

When adding translatable content:

```javascript
// Use i18n keys instead of hardcoded strings
const messages = {
  en: {
    'audio.play': 'Play pronunciation',
    'audio.loading': 'Loading audio...',
    'error.network': 'Network error occurred'
  },
  zh: {
    'audio.play': '播放发音',
    'audio.loading': '加载音频中...',
    'error.network': '网络错误'
  }
};

// Usage
const message = i18n.t('audio.play');
```

## 📱 Mobile Considerations

- Test on actual mobile devices
- Ensure touch targets are ≥44px
- Optimize for slow connections
- Consider offline functionality
- Test with various screen sizes

## 🎯 Release Process

### Versioning
- Follow [Semantic Versioning](https://semver.org/)
- `MAJOR.MINOR.PATCH`
- Update CHANGELOG.md
- Tag releases in git

### Pre-release Checklist
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Performance tested
- [ ] Accessibility verified
- [ ] Cross-browser tested
- [ ] Mobile responsive
- [ ] Security reviewed

## 💬 Community

### Getting Help
- GitHub Issues for bugs and features
- Discussions for questions and ideas
- Email maintainers for security issues

### Code of Conduct
- Be respectful and inclusive
- Provide constructive feedback
- Help others learn and grow
- Follow GitHub community guidelines

## 📄 License

By contributing to this project, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to make English pronunciation learning more accessible and effective! 🚀