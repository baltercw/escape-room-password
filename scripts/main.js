class PasswordGame {
    constructor() {
        this.correctPassword = '3742190586';
        this.currentInput = '';
        this.maxLength = 10;
        
        this.passwordInput = document.getElementById('passwordInput');
        this.successOverlay = document.getElementById('successOverlay');
        this.typewriterContainer = document.getElementById('typewriterContainer');
        this.typewriterText = document.getElementById('typewriterText');
        
        // 音檔相關
        this.audio = null;
        this.typewriterAudio = null;
        
        // 確保每次都是全新開始
        this.clearAllStorage();
        this.init();
    }
    
    init() {
        // 監聽輸入框事件
        this.passwordInput.addEventListener('input', (e) => this.handleInput(e));
        this.passwordInput.addEventListener('keydown', (e) => this.handleInputKeydown(e));
        
        // 讓輸入框自動聚焦
        this.passwordInput.focus();
        
        // 初始化顯示
        this.updateDisplay();
    }
    
    handleInput(e) {
        // 只保留數字
        const value = e.target.value.replace(/[^0-9]/g, '');
        
        // 限制長度
        if (value.length <= this.maxLength) {
            this.currentInput = value;
            this.updateDisplay();
        } else {
            this.passwordInput.value = this.currentInput;
        }
    }
    
    handleInputKeydown(e) {
        if (e.key === 'Enter') {
            e.preventDefault(); // 防止表單提交
            this.checkPassword();
        }
    }
    
    handleKeyPress(e) {
        const key = e.key;
        
        // 只接受數字鍵
        if (key >= '0' && key <= '9') {
            if (this.currentInput.length < this.maxLength) {
                this.currentInput += key;
                this.updateDisplay();
                this.playKeySound();
            }
        }
        // 退格鍵
        else if (key === 'Backspace') {
            this.currentInput = this.currentInput.slice(0, -1);
            this.updateDisplay();
        }
        // Enter 鍵檢查密碼
        else if (key === 'Enter') {
            this.checkPassword();
        }
    }
    
    updateDisplay() {
        this.passwordInput.value = this.currentInput;
        
        // 播放按鍵音效（如果不是從輸入框來的）
        if (this.currentInput.length > 0) {
            this.playKeySound();
        }
    }
    
    playKeySound() {
        // 簡單的按鍵音效（之後可以加入真實音效）
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    checkPassword() {
        console.log('檢查密碼:', this.currentInput);
        if (this.currentInput === this.correctPassword) {
            console.log('密碼正確！');
            this.triggerSuccess();
        } else {
            console.log('密碼錯誤！');
            this.handleWrongPassword();
        }
    }
    
    handleWrongPassword() {
        // 靜默處理錯誤，增加恐怖感
        this.currentInput = '';
        this.updateDisplay();
        
        // 輕微的視覺回饋
        this.passwordInput.style.borderColor = '#ff0000';
        setTimeout(() => {
            this.passwordInput.style.borderColor = '#8b0000';
        }, 200);
    }
    
    triggerSuccess() {
        console.log('密碼正確！觸發通關效果');
        this.playSuccessAnimation();
    }
    
    playSuccessAnimation() {
        // 開始強烈閃爍效果
        this.successOverlay.classList.add('active');
        
        // 閃爍 3 次
        let flashCount = 0;
        const maxFlashes = 3;
        
        const flash = () => {
            this.successOverlay.classList.add('flickering');
            
            setTimeout(() => {
                this.successOverlay.classList.remove('flickering');
                flashCount++;
                
                if (flashCount < maxFlashes) {
                    setTimeout(flash, 200); // 200ms 後再次閃爍
                } else {
                    // 閃爍結束，開始打字機效果
                    setTimeout(() => {
                        this.successOverlay.classList.remove('active');
                        this.startTypewriterEffect();
                    }, 500);
                }
            }, 500);
        };
        
        flash();
    }
    
    startTypewriterEffect() {
        // 顯示打字機容器
        this.typewriterContainer.classList.add('active');
        
        // 預載入打字機音效
        this.loadTypewriterSound();
        
        // 開始恐怖閃爍效果
        this.startHorrorFlicker();
        
        // 定義要顯示的文字
        const messages = [
            '...連線中...',
            '...訊號微弱...',
            '隊長？你們還在嗎...',
            '聽好了——',
            '這裡的一切都是謊言',
            '校長... 他才是——'
        ];
        
        let messageIndex = 0;
        let charIndex = 0;
        let currentMessage = '';
        
        const typeNextChar = () => {
            if (messageIndex >= messages.length) {
                // 所有訊息都打完了
                this.typewriterText.classList.add('complete');
                setTimeout(() => {
                    this.startStuckEffect();
                }, 1000);
                return;
            }
            
            const message = messages[messageIndex];
            
            if (charIndex < message.length) {
                currentMessage += message[charIndex];
                this.typewriterText.textContent = currentMessage;
                charIndex++;
                
                // 播放打字機音效
                this.playTypewriterSound();
                
                // 隨機延遲，模擬真實打字
                const delay = Math.random() * 100 + 50; // 50-150ms
                setTimeout(typeNextChar, delay);
            } else {
                // 當前訊息打完，等待一下再打下一句
                setTimeout(() => {
                    messageIndex++;
                    charIndex = 0;
                    currentMessage += '\n\n';
                    this.typewriterText.textContent = currentMessage;
                    setTimeout(typeNextChar, 800); // 800ms 後開始下一句
                }, 1000);
            }
        };
        
        // 開始打字
        setTimeout(typeNextChar, 500);
    }
    
    loadTypewriterSound() {
        try {
            // 建立打字機音效（使用 Web Audio API）
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.typewriterAudio = audioContext;
        } catch (error) {
            console.error('無法建立音效上下文:', error);
        }
    }
    
    startHorrorFlicker() {
        // 隨機恐怖閃爍
        const flicker = () => {
            const randomDelay = Math.random() * 2000 + 500; // 0.5-2.5秒隨機延遲
            
            setTimeout(() => {
                // 隨機閃爍效果
                const flickerType = Math.random();
                
                if (flickerType < 0.3) {
                    // 紅色閃爍
                    this.typewriterContainer.style.background = '#8b0000';
                    setTimeout(() => {
                        this.typewriterContainer.style.background = '#000000';
                    }, 100);
                } else if (flickerType < 0.6) {
                    // 白色閃爍
                    this.typewriterContainer.style.background = '#ffffff';
                    setTimeout(() => {
                        this.typewriterContainer.style.background = '#000000';
                    }, 50);
                } else {
                    // 綠色閃爍（最恐怖）
                    this.typewriterContainer.style.background = '#00ff00';
                    setTimeout(() => {
                        this.typewriterContainer.style.background = '#000000';
                    }, 80);
                }
                
                flicker(); // 繼續下一次閃爍
            }, randomDelay);
        };
        
        flicker();
    }
    
    playTypewriterSound() {
        if (!this.typewriterAudio) return;
        
        try {
            // 隨機選擇恐怖音效
            const sounds = [
                { freq: 150, type: 'sawtooth', duration: 0.1 }, // 低頻恐怖音
                { freq: 3000, type: 'square', duration: 0.03 }, // 高頻刺耳音
                { freq: 800, type: 'triangle', duration: 0.08 }, // 中頻詭異音
                { freq: 5000, type: 'sine', duration: 0.02 }     // 超高頻尖叫音
            ];
            
            const sound = sounds[Math.floor(Math.random() * sounds.length)];
            
            const oscillator = this.typewriterAudio.createOscillator();
            const gainNode = this.typewriterAudio.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.typewriterAudio.destination);
            
            // 恐怖音效參數
            oscillator.frequency.setValueAtTime(sound.freq, this.typewriterAudio.currentTime);
            oscillator.type = sound.type;
            
            gainNode.gain.setValueAtTime(0.08, this.typewriterAudio.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.typewriterAudio.currentTime + sound.duration);
            
            oscillator.start(this.typewriterAudio.currentTime);
            oscillator.stop(this.typewriterAudio.currentTime + sound.duration);
            
        } catch (error) {
            console.error('播放恐怖音效失敗:', error);
        }
    }
    
    startStuckEffect() {
        // 開始卡住閃爍效果
        this.typewriterText.classList.add('stuck');
        
        // 3秒後進入錄音播放階段
        setTimeout(() => {
            this.typewriterText.classList.remove('stuck');
            this.typewriterText.classList.add('complete');
            this.playRecordingPhase();
        }, 3000);
    }
    
    playRecordingPhase() {
        // 畫面閃黑 0.5 秒
        this.typewriterContainer.style.background = '#000000';
        
        setTimeout(() => {
            // 播放錄音
            this.playRecording();
        }, 500);
    }
    
    playRecording() {
        try {
            // 嘗試載入音檔
            this.audio = new Audio('assets/audio/fm-radio-static-82334.wav');
            
            // 設定音檔事件
            this.audio.addEventListener('canplaythrough', () => {
                console.log('音檔載入完成，開始播放');
                this.audio.play();
            });
            
            this.audio.addEventListener('ended', () => {
                console.log('音檔播放結束');
                // 音檔播放完後回到遊戲畫面
                setTimeout(() => {
                    this.typewriterContainer.classList.remove('active');
                    this.resetGame();
                }, 1000);
            });
            
            this.audio.addEventListener('error', (e) => {
                console.error('音檔載入失敗:', e);
                // 如果音檔載入失敗，5秒後回到遊戲畫面
                setTimeout(() => {
                    this.typewriterContainer.classList.remove('active');
                    this.resetGame();
                }, 5000);
            });
            
            // 開始載入音檔
            this.audio.load();
            
        } catch (error) {
            console.error('音檔播放錯誤:', error);
            // 如果播放失敗，5秒後回到遊戲畫面
            setTimeout(() => {
                this.typewriterContainer.classList.remove('active');
                this.resetGame();
            }, 5000);
        }
    }
    
    resetGame() {
        this.currentInput = '';
        this.updateDisplay();
        this.passwordInput.focus();
    }
    
    clearAllStorage() {
        // 清除所有本地儲存
        try {
            localStorage.clear();
            sessionStorage.clear();
            
            // 清除瀏覽器自動填充
            if (this.passwordInput) {
                this.passwordInput.setAttribute('autocomplete', 'off');
                this.passwordInput.setAttribute('data-lpignore', 'true');
                this.passwordInput.setAttribute('data-form-type', 'other');
            }
            
            // 清除所有可能的表單資料
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                form.reset();
            });
            
            console.log('清除所有本地儲存和表單資料完成');
        } catch (error) {
            console.log('清除本地儲存完成');
        }
    }
}

// 初始化遊戲
document.addEventListener('DOMContentLoaded', () => {
    // 強制清除所有可能的資料
    try {
        localStorage.clear();
        sessionStorage.clear();
        
        // 清除所有輸入框的內容
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => {
            input.value = '';
            input.setAttribute('autocomplete', 'off');
        });
        
        console.log('頁面載入時清除所有資料完成');
    } catch (error) {
        console.log('清除資料時發生錯誤:', error);
    }
    
    new PasswordGame();
});
