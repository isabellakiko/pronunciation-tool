// 英语发音助手 - JavaScript 功能
// Author: Stephen Chan
// Version: 1.0.0

class PronunciationTool {
    constructor() {
        this.audioPlayer = document.getElementById('audioPlayer');
        this.visualizer = document.getElementById('visualizer');
        this.wordInput = document.getElementById('wordInput');
        this.currentAudio = null;
        this.isPlaying = false;
        this.isBatchPlaying = false;
        this.batchPlayingIndex = 0;
        this.batchWords = [];
        
        // 数据存储
        this.favorites = this.loadData('pronunciation-favorites', []);
        this.history = this.loadData('pronunciation-history', []);
        this.settings = this.loadData('pronunciation-settings', {
            autoPlay: true,
            loopMode: false,
            batchInterval: 1,
            defaultSpeed: 1,
            theme: 'dark'
        });
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.renderFavorites();
        this.renderHistory();
        this.loadSettings();
        this.setupKeyboardShortcuts();
        
        // 初始化时聚焦输入框
        setTimeout(() => this.wordInput.focus(), 100);
    }
    
    // 事件监听器设置
    setupEventListeners() {
        // 输入框事件
        this.wordInput.addEventListener('input', this.handleInputChange.bind(this));
        this.wordInput.addEventListener('keypress', this.handleKeyPress.bind(this));
        
        // 音频播放事件
        if (this.audioPlayer) {
            this.audioPlayer.addEventListener('loadstart', () => this.showVisualizer());
            this.audioPlayer.addEventListener('canplay', () => this.hideVisualizer());
            this.audioPlayer.addEventListener('ended', this.handleAudioEnd.bind(this));
            this.audioPlayer.addEventListener('error', this.handleAudioError.bind(this));
        }
        
        // 文件导入
        document.getElementById('fileInput').addEventListener('change', this.handleFileImport.bind(this));
    }
    
    // 键盘快捷键
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // 如果正在输入，只处理特殊快捷键
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                if (e.code === 'Space' && e.target === this.wordInput) {
                    e.preventDefault();
                    this.playWord();
                } else if (e.code === 'Tab' && e.target === this.wordInput) {
                    e.preventDefault();
                    this.toggleAccent();
                } else if (e.code === 'Enter' && e.target === this.wordInput) {
                    e.preventDefault();
                    this.playWordAndSave();
                } else if (e.code === 'Escape') {
                    this.clearInput();
                }
                return;
            }
            
            // 全局快捷键
            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    this.playWord();
                    break;
                case 'Tab':
                    e.preventDefault();
                    this.toggleAccent();
                    break;
                case 'KeyS':
                    if (e.ctrlKey || e.metaKey) {
                        e.preventDefault();
                        this.addToFavorites();
                    }
                    break;
                case 'Escape':
                    this.clearInput();
                    break;
            }
        });
    }
    
    // 输入变化处理
    handleInputChange() {
        const word = this.wordInput.value.trim();
        if (word && this.settings.autoPlay) {
            // 防抖播放
            clearTimeout(this.autoPlayTimer);
            this.autoPlayTimer = setTimeout(() => {
                if (this.wordInput.value.trim() === word) {
                    this.playWord();
                }
            }, 500);
        }
    }
    
    // 按键处理
    handleKeyPress(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            this.playWordAndSave();
        }
    }
    
    // 播放单词
    playWord() {
        const word = this.wordInput.value.trim();
        if (!word) {
            this.showToast('请输入要发音的单词或短语', 'error');
            return;
        }
        
        this.playAudio(word);
    }
    
    // 播放并保存到历史
    playWordAndSave() {
        const word = this.wordInput.value.trim();
        if (!word) return;
        
        this.playAudio(word);
        this.addToHistory(word);
    }
    
    // 播放音频
    async playAudio(word, accent = null) {
        if (!word) return;
        
        // 停止当前播放
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }
        
        // 获取发音类型
        const accentType = accent !== null ? accent : this.getSelectedAccent();
        
        // 创建音频URL
        const audioUrl = `https://dict.youdao.com/dictvoice?type=${accentType}&audio=${encodeURIComponent(word)}`;
        
        try {
            this.showVisualizer();
            this.isPlaying = true;
            
            // 创建新的音频对象
            const audio = new Audio(audioUrl);
            this.currentAudio = audio;
            
            // 设置播放速度
            const speed = parseFloat(document.getElementById('speedControl').value);
            audio.playbackRate = speed;
            
            // 播放音频
            await audio.play();
            
            // 播放成功回调
            audio.addEventListener('ended', () => {
                this.handleAudioEnd();
            });
            
            audio.addEventListener('error', () => {
                this.handleAudioError();
            });
            
        } catch (error) {
            console.error('播放失败:', error);
            this.handleAudioError();
        }
    }
    
    // 音频播放结束处理
    handleAudioEnd() {
        this.hideVisualizer();
        this.isPlaying = false;
        this.currentAudio = null;
        
        // 检查是否需要重复播放
        const repeatCount = parseInt(document.getElementById('repeatControl').value);
        if (repeatCount > 1) {
            this.handleRepeatPlay(repeatCount);
        }
        
        // 检查批量播放
        if (this.isBatchPlaying) {
            setTimeout(() => {
                this.playNextInBatch();
            }, this.settings.batchInterval * 1000);
        }
    }
    
    // 处理重复播放
    handleRepeatPlay(totalRepeats) {
        if (!this.repeatCounter) {
            this.repeatCounter = 1;
        }
        
        this.repeatCounter++;
        
        if (this.repeatCounter <= totalRepeats) {
            setTimeout(() => {
                const word = this.wordInput.value.trim();
                if (word) {
                    this.playAudio(word);
                }
            }, 500);
        } else {
            this.repeatCounter = 1;
        }
    }
    
    // 音频错误处理
    handleAudioError() {
        this.hideVisualizer();
        this.isPlaying = false;
        this.currentAudio = null;
        this.showToast('播放失败，请检查网络连接', 'error');
    }
    
    // 获取选中的口音类型
    getSelectedAccent() {
        const checkedRadio = document.querySelector('input[name="accent"]:checked');
        return checkedRadio ? checkedRadio.value : '1';
    }
    
    // 切换口音
    toggleAccent() {
        const radios = document.querySelectorAll('input[name="accent"]');
        const currentIndex = Array.from(radios).findIndex(r => r.checked);
        const nextIndex = (currentIndex + 1) % radios.length;
        radios[nextIndex].checked = true;
    }
    
    // 显示音波可视化
    showVisualizer() {
        this.visualizer.classList.add('active');
    }
    
    // 隐藏音波可视化
    hideVisualizer() {
        this.visualizer.classList.remove('active');
    }
    
    // 清空输入
    clearInput() {
        this.wordInput.value = '';
        this.wordInput.focus();
    }
    
    // 添加到收藏
    addToFavorites() {
        const word = this.wordInput.value.trim();
        if (!word) {
            this.showToast('请输入要收藏的单词', 'error');
            return;
        }
        
        // 检查是否已存在
        if (this.favorites.some(item => item.word.toLowerCase() === word.toLowerCase())) {
            this.showToast('该单词已在收藏夹中', 'error');
            return;
        }
        
        const favoriteItem = {
            word: word,
            timestamp: Date.now(),
            accent: this.getSelectedAccent()
        };
        
        this.favorites.unshift(favoriteItem);
        this.saveData('pronunciation-favorites', this.favorites);
        this.renderFavorites();
        this.showToast('已添加到收藏夹', 'success');
        
        // 更新收藏按钮状态
        const favoriteBtn = document.querySelector('.quick-actions .btn-secondary');
        if (favoriteBtn) {
            const icon = favoriteBtn.querySelector('i');
            icon.className = 'fas fa-star';
            setTimeout(() => {
                icon.className = 'far fa-star';
            }, 2000);
        }
    }
    
    // 添加到历史记录
    addToHistory(word) {
        if (!word) return;
        
        // 移除已存在的记录（避免重复）
        this.history = this.history.filter(item => 
            item.word.toLowerCase() !== word.toLowerCase()
        );
        
        const historyItem = {
            word: word,
            timestamp: Date.now(),
            accent: this.getSelectedAccent()
        };
        
        this.history.unshift(historyItem);
        
        // 限制历史记录数量
        if (this.history.length > 100) {
            this.history = this.history.slice(0, 100);
        }
        
        this.saveData('pronunciation-history', this.history);
        this.renderHistory();
    }
    
    // 渲染收藏列表
    renderFavorites() {
        const container = document.getElementById('favoritesList');
        
        if (this.favorites.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-star"></i>
                    <p>暂无收藏的单词</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.favorites.map(item => `
            <div class="word-item">
                <div class="word-info">
                    <div class="word-text">${item.word}</div>
                    <div class="word-meta">
                        ${item.accent === '1' ? '🇬🇧 英式' : '🇺🇸 美式'} • 
                        ${this.formatDate(item.timestamp)}
                    </div>
                </div>
                <div class="word-actions">
                    <button class="word-btn" onclick="app.playFromList('${item.word}', ${item.accent})">
                        <i class="fas fa-play"></i>
                    </button>
                    <button class="word-btn" onclick="app.removeFromFavorites('${item.word}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    // 渲染历史记录
    renderHistory() {
        const container = document.getElementById('historyList');
        
        if (this.history.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <p>暂无查询记录</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.history.slice(0, 50).map(item => `
            <div class="word-item">
                <div class="word-info">
                    <div class="word-text">${item.word}</div>
                    <div class="word-meta">
                        ${item.accent === '1' ? '🇬🇧 英式' : '🇺🇸 美式'} • 
                        ${this.formatDate(item.timestamp)}
                    </div>
                </div>
                <div class="word-actions">
                    <button class="word-btn" onclick="app.playFromList('${item.word}', ${item.accent})">
                        <i class="fas fa-play"></i>
                    </button>
                    <button class="word-btn" onclick="app.removeFromHistory('${item.word}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    // 从列表播放
    playFromList(word, accent) {
        this.wordInput.value = word;
        // 设置对应的口音
        const radios = document.querySelectorAll('input[name="accent"]');
        radios.forEach(radio => {
            radio.checked = radio.value === accent.toString();
        });
        this.playAudio(word, accent);
    }
    
    // 从收藏移除
    removeFromFavorites(word) {
        this.favorites = this.favorites.filter(item => 
            item.word.toLowerCase() !== word.toLowerCase()
        );
        this.saveData('pronunciation-favorites', this.favorites);
        this.renderFavorites();
        this.showToast('已从收藏夹移除', 'success');
    }
    
    // 从历史移除
    removeFromHistory(word) {
        this.history = this.history.filter(item => 
            item.word.toLowerCase() !== word.toLowerCase()
        );
        this.saveData('pronunciation-history', this.history);
        this.renderHistory();
        this.showToast('已从历史记录移除', 'success');
    }
    
    // 批量播放
    async playBatch() {
        const batchText = document.getElementById('batchInput').value.trim();
        if (!batchText) {
            this.showToast('请输入要播放的单词列表', 'error');
            return;
        }
        
        this.batchWords = batchText.split('\n')
            .map(line => line.trim())
            .filter(word => word.length > 0);
            
        if (this.batchWords.length === 0) {
            this.showToast('没有找到有效的单词', 'error');
            return;
        }
        
        this.isBatchPlaying = true;
        this.batchPlayingIndex = 0;
        
        // 显示进度条
        const progressDiv = document.getElementById('batchProgress');
        progressDiv.style.display = 'block';
        
        // 开始播放
        this.playNextInBatch();
    }
    
    // 播放批量中的下一个
    playNextInBatch() {
        if (!this.isBatchPlaying || this.batchPlayingIndex >= this.batchWords.length) {
            this.stopBatch();
            return;
        }
        
        const currentWord = this.batchWords[this.batchPlayingIndex];
        
        // 更新进度显示
        this.updateBatchProgress(currentWord);
        
        // 播放当前单词
        this.wordInput.value = currentWord;
        this.playAudio(currentWord);
        
        // 添加到历史
        this.addToHistory(currentWord);
        
        this.batchPlayingIndex++;
    }
    
    // 更新批量播放进度
    updateBatchProgress(currentWord) {
        const progress = (this.batchPlayingIndex / this.batchWords.length) * 100;
        const progressFill = document.getElementById('progressFill');
        const currentWordSpan = document.getElementById('currentWord');
        const progressCount = document.getElementById('progressCount');
        
        if (progressFill) progressFill.style.width = `${progress}%`;
        if (currentWordSpan) currentWordSpan.textContent = currentWord;
        if (progressCount) {
            progressCount.textContent = `${this.batchPlayingIndex + 1}/${this.batchWords.length}`;
        }
    }
    
    // 停止批量播放
    stopBatch() {
        this.isBatchPlaying = false;
        this.batchPlayingIndex = 0;
        this.batchWords = [];
        
        // 隐藏进度条
        const progressDiv = document.getElementById('batchProgress');
        if (progressDiv) progressDiv.style.display = 'none';
        
        // 停止当前播放
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }
        
        this.hideVisualizer();
        this.showToast('批量播放已停止', 'success');
    }
    
    // 加载示例文本
    loadExample() {
        const exampleWords = [
            'hello',
            'world', 
            'pronunciation',
            'language',
            'learning',
            'practice',
            'improvement',
            'communication',
            'vocabulary',
            'fluency'
        ];
        
        document.getElementById('batchInput').value = exampleWords.join('\n');
    }
    
    // 清空批量输入
    clearBatch() {
        document.getElementById('batchInput').value = '';
    }
    
    // 切换标签页
    switchTab(tabName) {
        // 更新标签按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[onclick="switchTab('${tabName}')"]`).classList.add('active');
        
        // 更新标签页内容
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }
    
    // 清空收藏
    clearFavorites() {
        if (this.favorites.length === 0) return;
        
        if (confirm('确定要清空所有收藏吗？此操作无法恢复。')) {
            this.favorites = [];
            this.saveData('pronunciation-favorites', this.favorites);
            this.renderFavorites();
            this.showToast('收藏夹已清空', 'success');
        }
    }
    
    // 清空历史
    clearHistory() {
        if (this.history.length === 0) return;
        
        if (confirm('确定要清空历史记录吗？此操作无法恢复。')) {
            this.history = [];
            this.saveData('pronunciation-history', this.history);
            this.renderHistory();
            this.showToast('历史记录已清空', 'success');
        }
    }
    
    // 导出收藏
    exportFavorites() {
        if (this.favorites.length === 0) {
            this.showToast('收藏夹为空，无法导出', 'error');
            return;
        }
        
        const data = {
            type: 'pronunciation-favorites',
            version: '1.0.0',
            timestamp: Date.now(),
            data: this.favorites
        };
        
        this.downloadJSON(data, `pronunciation-favorites-${this.formatDateForFile()}.json`);
        this.showToast('收藏夹导出成功', 'success');
    }
    
    // 导出历史
    exportHistory() {
        if (this.history.length === 0) {
            this.showToast('历史记录为空，无法导出', 'error');
            return;
        }
        
        const data = {
            type: 'pronunciation-history',
            version: '1.0.0',
            timestamp: Date.now(),
            data: this.history
        };
        
        this.downloadJSON(data, `pronunciation-history-${this.formatDateForFile()}.json`);
        this.showToast('历史记录导出成功', 'success');
    }
    
    // 导出所有数据
    exportAllData() {
        const data = {
            type: 'pronunciation-all-data',
            version: '1.0.0',
            timestamp: Date.now(),
            data: {
                favorites: this.favorites,
                history: this.history,
                settings: this.settings
            }
        };
        
        this.downloadJSON(data, `pronunciation-all-data-${this.formatDateForFile()}.json`);
        this.showToast('所有数据导出成功', 'success');
    }
    
    // 导入数据
    importData() {
        document.getElementById('fileInput').click();
    }
    
    // 处理文件导入
    handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.type === 'pronunciation-favorites') {
                    this.favorites = [...this.favorites, ...data.data];
                    this.saveData('pronunciation-favorites', this.favorites);
                    this.renderFavorites();
                    this.showToast('收藏夹导入成功', 'success');
                } else if (data.type === 'pronunciation-history') {
                    this.history = [...this.history, ...data.data];
                    this.saveData('pronunciation-history', this.history);
                    this.renderHistory();
                    this.showToast('历史记录导入成功', 'success');
                } else if (data.type === 'pronunciation-all-data') {
                    if (data.data.favorites) {
                        this.favorites = data.data.favorites;
                        this.saveData('pronunciation-favorites', this.favorites);
                        this.renderFavorites();
                    }
                    if (data.data.history) {
                        this.history = data.data.history;
                        this.saveData('pronunciation-history', this.history);
                        this.renderHistory();
                    }
                    if (data.data.settings) {
                        this.settings = { ...this.settings, ...data.data.settings };
                        this.saveData('pronunciation-settings', this.settings);
                        this.loadSettings();
                    }
                    this.showToast('所有数据导入成功', 'success');
                } else {
                    this.showToast('不支持的文件格式', 'error');
                }
                
            } catch (error) {
                console.error('导入失败:', error);
                this.showToast('文件格式错误，导入失败', 'error');
            }
        };
        
        reader.readAsText(file);
    }
    
    // 加载设置
    loadSettings() {
        const autoPlayCheckbox = document.getElementById('autoPlay');
        const loopModeCheckbox = document.getElementById('loopMode');
        const batchIntervalInput = document.getElementById('batchInterval');
        
        if (autoPlayCheckbox) autoPlayCheckbox.checked = this.settings.autoPlay;
        if (loopModeCheckbox) loopModeCheckbox.checked = this.settings.loopMode;
        if (batchIntervalInput) batchIntervalInput.value = this.settings.batchInterval;
        
        // 绑定设置变更事件
        if (autoPlayCheckbox) {
            autoPlayCheckbox.addEventListener('change', (e) => {
                this.settings.autoPlay = e.target.checked;
                this.saveData('pronunciation-settings', this.settings);
            });
        }
        
        if (loopModeCheckbox) {
            loopModeCheckbox.addEventListener('change', (e) => {
                this.settings.loopMode = e.target.checked;
                this.saveData('pronunciation-settings', this.settings);
            });
        }
        
        if (batchIntervalInput) {
            batchIntervalInput.addEventListener('change', (e) => {
                this.settings.batchInterval = parseFloat(e.target.value);
                this.saveData('pronunciation-settings', this.settings);
            });
        }
    }
    
    // 工具方法
    
    // 数据存储
    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error('保存数据失败:', error);
        }
    }
    
    // 数据加载
    loadData(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('加载数据失败:', error);
            return defaultValue;
        }
    }
    
    // JSON文件下载
    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    // 日期格式化
    formatDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // 小于1分钟
            return '刚刚';
        } else if (diff < 3600000) { // 小于1小时
            return `${Math.floor(diff / 60000)}分钟前`;
        } else if (diff < 86400000) { // 小于1天
            return `${Math.floor(diff / 3600000)}小时前`;
        } else if (diff < 604800000) { // 小于1周
            return `${Math.floor(diff / 86400000)}天前`;
        } else {
            return date.toLocaleDateString();
        }
    }
    
    // 文件名日期格式化
    formatDateForFile() {
        const now = new Date();
        return now.toISOString().slice(0, 19).replace(/:/g, '-');
    }
    
    // 显示提示消息
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    
    // 主题切换
    toggleTheme() {
        // 暂时显示提示，后续可以实现浅色主题
        this.showToast('主题切换功能开发中...', 'info');
    }
}

// 全局函数（供HTML调用）
function playWord() {
    app.playWord();
}

function clearInput() {
    app.clearInput();
}

function addToFavorites() {
    app.addToFavorites();
}

function playBatch() {
    app.playBatch();
}

function stopBatch() {
    app.stopBatch();
}

function loadExample() {
    app.loadExample();
}

function clearBatch() {
    app.clearBatch();
}

function switchTab(tabName) {
    app.switchTab(tabName);
}

function clearFavorites() {
    app.clearFavorites();
}

function clearHistory() {
    app.clearHistory();
}

function exportFavorites() {
    app.exportFavorites();
}

function exportHistory() {
    app.exportHistory();
}

function exportAllData() {
    app.exportAllData();
}

function importData() {
    app.importData();
}

function toggleTheme() {
    app.toggleTheme();
}

// 应用初始化
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new PronunciationTool();
    
    // 调试模式 - 仅在开发环境下启用
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.app = app; // 全局访问，便于调试
        console.log('英语发音助手已启动 - 调试模式');
        console.log('可用命令: app.playAudio("hello"), app.addToFavorites() 等');
    }
});

// 防止页面刷新时丢失数据
window.addEventListener('beforeunload', (e) => {
    if (app && (app.isPlaying || app.isBatchPlaying)) {
        e.preventDefault();
        e.returnValue = '正在播放音频，确定要离开吗？';
        return e.returnValue;
    }
});