class Fireworks {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.rockets = [];
        this.isRunning = false;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    launch() {
        this.isRunning = true;
        
        // Launch multiple rockets
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.createRocket();
            }, i * 200);
        }

        // Additional bursts
        setTimeout(() => {
            for (let i = 0; i < 3; i++) {
                setTimeout(() => this.createRocket(), i * 150);
            }
        }, 800);

        this.animate();

        // Stop after animation
        setTimeout(() => {
            this.isRunning = false;
        }, 4000);
    }

    createRocket() {
        const x = Math.random() * this.canvas.width * 0.6 + this.canvas.width * 0.2;
        const targetY = Math.random() * this.canvas.height * 0.4 + this.canvas.height * 0.1;
        
        this.rockets.push({
            x: x,
            y: this.canvas.height,
            targetY: targetY,
            speed: 8 + Math.random() * 4,
            trail: []
        });
    }

    createExplosion(x, y) {
        const colors = [
            '#FFD700', '#FFA500', '#FF6347', '#FF1493', 
            '#00CED1', '#7B68EE', '#00FF7F', '#FFFFFF',
            '#c9a227', '#f0e68c'
        ];
        
        const particleCount = 80 + Math.floor(Math.random() * 40);
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.2;
            const speed = 2 + Math.random() * 6;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.015 + Math.random() * 0.01,
                color: color,
                size: 2 + Math.random() * 3,
                trail: []
            });
        }

        // Add sparkles
        for (let i = 0; i < 30; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 3;
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.02 + Math.random() * 0.02,
                color: '#FFFFFF',
                size: 1 + Math.random() * 2,
                sparkle: true,
                trail: []
            });
        }
    }

    animate() {
        if (!this.isRunning && this.particles.length === 0 && this.rockets.length === 0) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            return;
        }

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw rockets
        for (let i = this.rockets.length - 1; i >= 0; i--) {
            const rocket = this.rockets[i];
            
            rocket.trail.push({ x: rocket.x, y: rocket.y });
            if (rocket.trail.length > 10) rocket.trail.shift();
            
            // Draw trail
            this.ctx.beginPath();
            this.ctx.strokeStyle = 'rgba(255, 200, 100, 0.6)';
            this.ctx.lineWidth = 2;
            for (let j = 0; j < rocket.trail.length; j++) {
                const point = rocket.trail[j];
                if (j === 0) {
                    this.ctx.moveTo(point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            }
            this.ctx.stroke();

            // Draw rocket
            this.ctx.beginPath();
            this.ctx.fillStyle = '#FFF';
            this.ctx.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2);
            this.ctx.fill();

            rocket.y -= rocket.speed;
            rocket.x += (Math.random() - 0.5) * 2;

            if (rocket.y <= rocket.targetY) {
                this.createExplosion(rocket.x, rocket.y);
                this.rockets.splice(i, 1);
            }
        }

        // Update and draw particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.trail.push({ x: p.x, y: p.y, life: p.life });
            if (p.trail.length > 5) p.trail.shift();

            // Draw trail
            for (let j = 0; j < p.trail.length; j++) {
                const point = p.trail[j];
                const alpha = (j / p.trail.length) * point.life * 0.5;
                this.ctx.beginPath();
                this.ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba').replace('#', '');
                
                // Convert hex to rgba
                if (p.color.startsWith('#')) {
                    const hex = p.color.slice(1);
                    const r = parseInt(hex.substr(0, 2), 16);
                    const g = parseInt(hex.substr(2, 2), 16);
                    const b = parseInt(hex.substr(4, 2), 16);
                    this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
                }
                
                this.ctx.arc(point.x, point.y, p.size * 0.5, 0, Math.PI * 2);
                this.ctx.fill();
            }

            // Draw particle
            this.ctx.beginPath();
            
            if (p.sparkle) {
                this.ctx.fillStyle = `rgba(255, 255, 255, ${p.life})`;
                const sparkleSize = p.size * (0.5 + Math.random() * 0.5);
                this.ctx.arc(p.x, p.y, sparkleSize, 0, Math.PI * 2);
            } else {
                // Convert hex to rgba
                if (p.color.startsWith('#')) {
                    const hex = p.color.slice(1);
                    const r = parseInt(hex.substr(0, 2), 16);
                    const g = parseInt(hex.substr(2, 2), 16);
                    const b = parseInt(hex.substr(4, 2), 16);
                    this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.life})`;
                } else {
                    this.ctx.fillStyle = p.color;
                }
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            }
            
            this.ctx.fill();

            // Update physics
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // gravity
            p.vx *= 0.99; // air resistance
            p.vy *= 0.99;
            p.life -= p.decay;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        requestAnimationFrame(() => this.animate());
    }
}

class ScientificCalculator {
    constructor() {
        this.expressionEl = document.getElementById('expression');
        this.resultEl = document.getElementById('result');
        this.historyPanel = document.getElementById('historyPanel');
        this.historyList = document.getElementById('historyList');
        this.historyToggle = document.getElementById('historyToggle');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        this.degModeEl = document.getElementById('degMode');
        this.radModeEl = document.getElementById('radMode');
        this.memoryIndicator = document.getElementById('memoryIndicator');
        this.helpPanel = document.getElementById('helpPanel');
        this.helpToggle = document.getElementById('helpToggle');
        this.helpTooltip = document.getElementById('helpTooltip');
        this.tooltipTitle = document.getElementById('tooltipTitle');
        this.tooltipDesc = document.getElementById('tooltipDesc');
        this.tooltipExample = document.getElementById('tooltipExample');
        this.themeToggle = document.getElementById('themeToggle');
        this.calculator = document.querySelector('.calculator');
        
        // Initialize fireworks
        this.fireworks = new Fireworks(document.getElementById('fireworksCanvas'));
        
        // Initialize theme
        this.currentTheme = this.loadTheme();
        
        this.currentValue = '0';
        this.previousValue = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.expressionHistory = '';
        this.isSecondFunction = false;
        this.angleMode = 'deg';
        this.memory = 0;
        this.hasMemory = false;
        this.openParenCount = 0;
        this.history = this.loadHistory();
        
        // Help descriptions for each button
        this.helpData = {
            // Basic operations
            'clear': { title: 'AC (All Clear)', desc: '화면의 모든 숫자와 연산을 지우고 0으로 초기화합니다.', example: '어떤 상태에서든 → 0' },
            'backspace': { title: '⌫ (Backspace)', desc: '마지막에 입력한 숫자 하나를 지웁니다.', example: '123 → 12' },
            'percent': { title: '% (퍼센트)', desc: '현재 숫자를 100으로 나눕니다. 할인 계산 등에 유용합니다.', example: '50% → 0.5' },
            'divide': { title: '÷ (나누기)', desc: '첫 번째 숫자를 두 번째 숫자로 나눕니다.', example: '10 ÷ 2 = 5' },
            'multiply': { title: '× (곱하기)', desc: '두 숫자를 곱합니다.', example: '3 × 4 = 12' },
            'subtract': { title: '− (빼기)', desc: '첫 번째 숫자에서 두 번째 숫자를 뺍니다.', example: '10 − 3 = 7' },
            'add': { title: '+ (더하기)', desc: '두 숫자를 더합니다.', example: '5 + 3 = 8' },
            'decimal': { title: '. (소수점)', desc: '소수점을 입력합니다. 소수 계산이 가능해집니다.', example: '3.14, 0.5' },
            'equals': { title: '= (계산)', desc: '입력한 수식을 계산하여 결과를 표시합니다.', example: '2 + 2 = 4' },

            // Scientific - Constants & Parentheses
            'second': { title: '2nd (제2기능)', desc: '누르면 일부 버튼의 기능이 바뀝니다. sin→sin⁻¹, cos→cos⁻¹ 등', example: '2nd + sin → 역사인(sin⁻¹)' },
            'pi': { title: 'π (파이)', desc: '원주율 파이(3.14159...)를 입력합니다. 원의 둘레, 넓이 계산에 사용됩니다.', example: 'π ≈ 3.14159265...' },
            'e': { title: 'e (자연상수)', desc: '자연상수 e(2.71828...)를 입력합니다. 자연로그의 밑입니다.', example: 'e ≈ 2.71828182...' },
            'openParen': { title: '( (여는 괄호)', desc: '괄호를 열어 연산 우선순위를 지정합니다.', example: '(2 + 3) × 4 = 20' },
            'closeParen': { title: ') (닫는 괄호)', desc: '열린 괄호를 닫습니다.', example: '2 × (3 + 4) = 14' },

            // Scientific - Powers
            'square': { title: 'x² (제곱)', desc: '현재 숫자를 제곱합니다 (자기 자신을 곱함).', example: '5² = 25' },
            'cube': { title: 'x³ (세제곱)', desc: '현재 숫자를 세제곱합니다.', example: '3³ = 27' },
            'power': { title: 'xʸ (거듭제곱)', desc: 'x의 y제곱을 계산합니다. 첫 번째 숫자를 두 번째 숫자만큼 거듭제곱합니다.', example: '2^10 = 1024' },
            'exp': { title: 'eˣ (e의 거듭제곱)', desc: '자연상수 e를 현재 숫자만큼 거듭제곱합니다.', example: 'e² ≈ 7.389' },
            'tenPow': { title: '10ˣ (10의 거듭제곱)', desc: '10을 현재 숫자만큼 거듭제곱합니다.', example: '10³ = 1000' },

            // Scientific - Roots
            'sqrt': { title: '√ (제곱근)', desc: '제곱해서 현재 숫자가 되는 값을 찾습니다.', example: '√9 = 3' },
            'cbrt': { title: '³√ (세제곱근)', desc: '세제곱해서 현재 숫자가 되는 값을 찾습니다.', example: '³√27 = 3' },
            'nthroot': { title: 'ʸ√x (n제곱근)', desc: 'x의 y제곱근을 계산합니다. y번 곱해서 x가 되는 값을 찾습니다.', example: '⁴√16 = 2' },
            'ln': { title: 'ln (자연로그)', desc: 'e를 몇 번 곱하면 현재 숫자가 되는지 계산합니다.', example: 'ln(e) = 1, ln(10) ≈ 2.303' },
            'log': { title: 'log (상용로그)', desc: '10을 몇 번 곱하면 현재 숫자가 되는지 계산합니다.', example: 'log(100) = 2, log(1000) = 3' },

            // Scientific - Trigonometry
            'sin': { title: 'sin (사인)', desc: '각도의 사인값을 계산합니다. 직각삼각형에서 (대변÷빗변)입니다.', example: 'sin(30°) = 0.5, sin(90°) = 1' },
            'cos': { title: 'cos (코사인)', desc: '각도의 코사인값을 계산합니다. 직각삼각형에서 (밑변÷빗변)입니다.', example: 'cos(0°) = 1, cos(60°) = 0.5' },
            'tan': { title: 'tan (탄젠트)', desc: '각도의 탄젠트값을 계산합니다. sin÷cos 또는 (대변÷밑변)입니다.', example: 'tan(45°) = 1' },
            'factorial': { title: 'n! (팩토리얼)', desc: '1부터 n까지 모든 자연수를 곱합니다. 경우의 수 계산에 사용됩니다.', example: '5! = 5×4×3×2×1 = 120' },
            'inverse': { title: '1/x (역수)', desc: '1을 현재 숫자로 나눕니다.', example: '1/4 = 0.25, 1/0.5 = 2' },

            // Scientific - Memory
            'mc': { title: 'MC (Memory Clear)', desc: '메모리에 저장된 값을 지웁니다.', example: '메모리 → 0' },
            'mr': { title: 'MR (Memory Recall)', desc: '메모리에 저장된 값을 불러옵니다.', example: '메모리: 100 → 화면: 100' },
            'mplus': { title: 'M+ (Memory Add)', desc: '현재 화면의 숫자를 메모리에 더합니다.', example: '메모리: 50, 화면: 30 → 메모리: 80' },
            'mminus': { title: 'M− (Memory Subtract)', desc: '현재 화면의 숫자를 메모리에서 뺍니다.', example: '메모리: 100, 화면: 30 → 메모리: 70' },
            'abs': { title: '|x| (절대값)', desc: '숫자의 부호를 제거하여 항상 양수로 만듭니다.', example: '|-5| = 5, |3| = 3' }
        };
        
        this.init();
    }

    init() {
        // Button click handlers
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleButtonClick(e));
            
            // Hover handlers for help
            btn.addEventListener('mouseenter', (e) => this.showButtonHelp(e));
            btn.addEventListener('mouseleave', () => this.hideButtonHelp());
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // History toggle
        this.historyToggle.addEventListener('click', () => this.toggleHistory());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Help toggle
        this.helpToggle.addEventListener('click', () => this.toggleHelp());

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Mode toggles
        this.degModeEl.addEventListener('click', () => this.setAngleMode('deg'));
        this.radModeEl.addEventListener('click', () => this.setAngleMode('rad'));

        // Render initial history
        this.renderHistory();
    }

    showButtonHelp(e) {
        const btn = e.currentTarget;
        const helpKey = btn.dataset.help || btn.dataset.action;
        const helpInfo = this.helpData[helpKey];
        
        if (helpInfo && this.helpPanel.classList.contains('active')) {
            this.tooltipTitle.textContent = helpInfo.title;
            this.tooltipDesc.textContent = helpInfo.desc;
            this.tooltipExample.textContent = '예시: ' + helpInfo.example;
            this.helpTooltip.classList.add('active');
            
            // Highlight the button
            btn.classList.add('highlighted');
        }
    }

    hideButtonHelp() {
        this.helpTooltip.classList.remove('active');
        document.querySelectorAll('.btn.highlighted').forEach(btn => {
            btn.classList.remove('highlighted');
        });
    }

    toggleHelp() {
        this.helpPanel.classList.toggle('active');
        this.helpToggle.classList.toggle('active');
    }

    // Theme functions
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(this.currentTheme);
        this.saveTheme(this.currentTheme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
    }

    saveTheme(theme) {
        try {
            localStorage.setItem('calculator-theme', theme);
        } catch (e) {
            console.warn('Could not save theme to localStorage');
        }
    }

    loadTheme() {
        try {
            const saved = localStorage.getItem('calculator-theme');
            const theme = saved || 'dark';
            this.applyTheme(theme);
            return theme;
        } catch (e) {
            return 'dark';
        }
    }

    handleButtonClick(e) {
        const btn = e.currentTarget;
        const value = btn.dataset.value;
        const action = btn.dataset.action;

        if (value !== undefined) {
            this.inputNumber(value);
        } else if (action) {
            this.handleAction(action);
        }

        this.animateResult();
    }

    handleKeyboard(e) {
        const key = e.key;
        
        if (/^[0-9]$/.test(key)) {
            this.inputNumber(key);
        } else if (key === '.') {
            this.handleAction('decimal');
        } else if (key === '+') {
            this.handleAction('add');
        } else if (key === '-') {
            this.handleAction('subtract');
        } else if (key === '*') {
            this.handleAction('multiply');
        } else if (key === '/') {
            e.preventDefault();
            this.handleAction('divide');
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            this.handleAction('equals');
        } else if (key === 'Escape') {
            this.handleAction('clear');
        } else if (key === 'Backspace') {
            this.handleAction('backspace');
        } else if (key === '%') {
            this.handleAction('percent');
        } else if (key === '(') {
            this.handleAction('openParen');
        } else if (key === ')') {
            this.handleAction('closeParen');
        } else if (key === '^') {
            this.handleAction('power');
        } else if (key === 'h' || key === 'H') {
            this.toggleHistory();
        } else if (key === '?') {
            this.toggleHelp();
        } else if (key === 't' || key === 'T') {
            this.toggleTheme();
        }

        this.animateResult();
    }

    handleAction(action) {
        // Check for 2nd function variants
        if (this.isSecondFunction) {
            const secondActions = {
                'sin': 'asin',
                'cos': 'acos',
                'tan': 'atan',
                'ln': 'exp',
                'log': 'tenPow',
                'sqrt': 'square',
                'square': 'sqrt'
            };
            if (secondActions[action]) {
                action = secondActions[action];
            }
        }

        switch (action) {
            // Basic operations
            case 'clear': this.clear(); break;
            case 'backspace': this.backspace(); break;
            case 'percent': this.percentage(); break;
            case 'add': this.setOperation('+'); break;
            case 'subtract': this.setOperation('-'); break;
            case 'multiply': this.setOperation('×'); break;
            case 'divide': this.setOperation('÷'); break;
            case 'decimal': this.inputDecimal(); break;
            case 'equals': this.calculate(); break;

            // Scientific functions
            case 'second': this.toggleSecondFunction(); break;
            case 'pi': this.insertConstant(Math.PI, 'π'); break;
            case 'e': this.insertConstant(Math.E, 'e'); break;
            case 'openParen': this.openParen(); break;
            case 'closeParen': this.closeParen(); break;
            
            case 'square': this.applyFunction(x => x * x, 'sqr'); break;
            case 'cube': this.applyFunction(x => x * x * x, 'cube'); break;
            case 'power': this.setPowerOperation(); break;
            case 'exp': this.applyFunction(x => Math.exp(x), 'exp'); break;
            case 'tenPow': this.applyFunction(x => Math.pow(10, x), '10^'); break;
            
            case 'sqrt': this.applyFunction(x => Math.sqrt(x), '√'); break;
            case 'cbrt': this.applyFunction(x => Math.cbrt(x), '³√'); break;
            case 'nthroot': this.setRootOperation(); break;
            case 'ln': this.applyFunction(x => Math.log(x), 'ln'); break;
            case 'log': this.applyFunction(x => Math.log10(x), 'log'); break;
            
            case 'sin': this.applyTrigFunction(Math.sin, 'sin'); break;
            case 'cos': this.applyTrigFunction(Math.cos, 'cos'); break;
            case 'tan': this.applyTrigFunction(Math.tan, 'tan'); break;
            case 'asin': this.applyInverseTrigFunction(Math.asin, 'sin⁻¹'); break;
            case 'acos': this.applyInverseTrigFunction(Math.acos, 'cos⁻¹'); break;
            case 'atan': this.applyInverseTrigFunction(Math.atan, 'tan⁻¹'); break;
            
            case 'factorial': this.applyFunction(x => this.factorial(x), '!'); break;
            case 'inverse': this.applyFunction(x => 1 / x, '1/'); break;
            case 'abs': this.applyFunction(x => Math.abs(x), '|'); break;

            // Memory functions
            case 'mc': this.memoryClear(); break;
            case 'mr': this.memoryRecall(); break;
            case 'mplus': this.memoryAdd(); break;
            case 'mminus': this.memorySubtract(); break;
        }
    }

    inputNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = num;
            this.shouldResetDisplay = false;
        } else {
            if (this.currentValue === '0' && num !== '0') {
                this.currentValue = num;
            } else if (this.currentValue !== '0' || num !== '0') {
                if (this.currentValue.replace(/[^0-9]/g, '').length < 15) {
                    this.currentValue += num;
                }
            }
        }
        this.updateDisplay();
    }

    inputDecimal() {
        if (this.shouldResetDisplay) {
            this.currentValue = '0.';
            this.shouldResetDisplay = false;
        } else if (!this.currentValue.includes('.')) {
            this.currentValue += '.';
        }
        this.updateDisplay();
    }

    setOperation(op) {
        if (this.operation && !this.shouldResetDisplay) {
            this.calculate(true);
        }

        this.previousValue = this.currentValue;
        this.operation = op;
        this.shouldResetDisplay = true;
        this.expressionHistory = `${this.formatDisplay(parseFloat(this.previousValue))} ${op}`;
        
        this.updateOperatorButtons(op);
        this.updateDisplay();
    }

    setPowerOperation() {
        this.previousValue = this.currentValue;
        this.operation = '^';
        this.shouldResetDisplay = true;
        this.expressionHistory = `${this.formatDisplay(parseFloat(this.previousValue))}^`;
        this.updateDisplay();
    }

    setRootOperation() {
        this.previousValue = this.currentValue;
        this.operation = 'root';
        this.shouldResetDisplay = true;
        this.expressionHistory = `${this.formatDisplay(parseFloat(this.previousValue))}√`;
        this.updateDisplay();
    }

    updateOperatorButtons(activeOp) {
        document.querySelectorAll('.btn.operator').forEach(btn => {
            btn.classList.remove('active');
            const action = btn.dataset.action;
            const opMap = { 'add': '+', 'subtract': '-', 'multiply': '×', 'divide': '÷' };
            if (opMap[action] === activeOp) {
                btn.classList.add('active');
            }
        });
    }

    calculate(chain = false) {
        if (!this.operation || !this.previousValue) return;

        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result;

        switch (this.operation) {
            case '+': result = prev + current; break;
            case '-': result = prev - current; break;
            case '×': result = prev * current; break;
            case '÷':
                if (current === 0) {
                    this.showError('Error: ÷ by 0');
                    return;
                }
                result = prev / current;
                break;
            case '^': result = Math.pow(prev, current); break;
            case 'root': result = Math.pow(current, 1 / prev); break;
        }

        const fullExpression = `${this.formatDisplay(prev)} ${this.operation === '^' ? '^' : this.operation === 'root' ? '√' : this.operation} ${this.formatDisplay(current)}`;
        
        if (!chain) {
            this.expressionHistory = `${fullExpression} =`;
        }

        result = this.roundResult(result);

        if (!chain) {
            this.addToHistory(fullExpression, result);
        }

        this.currentValue = result.toString();
        this.previousValue = '';
        this.operation = null;
        this.shouldResetDisplay = true;

        this.updateOperatorButtons(null);
        this.updateDisplay();

        // 🎆 Check for 36 and celebrate!
        if (!chain && result === 36) {
            this.celebrate36();
        }
    }

    celebrate36() {
        // Launch fireworks!
        this.fireworks.launch();
        
        // Add celebration effects to calculator
        this.resultEl.classList.add('celebrate');
        this.calculator.classList.add('celebrating');
        
        // Remove classes after animation
        setTimeout(() => {
            this.resultEl.classList.remove('celebrate');
            this.calculator.classList.remove('celebrating');
        }, 2000);
    }

    roundResult(result) {
        if (!isFinite(result)) return result;
        return Math.round(result * 1000000000000) / 1000000000000;
    }

    toggleSecondFunction() {
        this.isSecondFunction = !this.isSecondFunction;
        const btn = document.querySelector('[data-action="second"]');
        btn.classList.toggle('active', this.isSecondFunction);
        
        this.updateSecondFunctionLabels();
    }

    updateSecondFunctionLabels() {
        const labels = {
            'sin': ['sin', 'sin⁻¹'],
            'cos': ['cos', 'cos⁻¹'],
            'tan': ['tan', 'tan⁻¹'],
            'ln': ['ln', 'eˣ'],
            'log': ['log', '10ˣ'],
            'sqrt': ['√', 'x²']
        };

        for (const [action, [normal, second]] of Object.entries(labels)) {
            const btn = document.querySelector(`[data-action="${action}"]`);
            if (btn) {
                btn.textContent = this.isSecondFunction ? second : normal;
            }
        }
    }

    insertConstant(value, symbol) {
        this.currentValue = value.toString();
        this.expressionHistory = symbol;
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    applyFunction(fn, name) {
        const value = parseFloat(this.currentValue);
        const result = fn(value);
        
        if (!isFinite(result) || isNaN(result)) {
            this.showError('Math Error');
            return;
        }

        const expression = name === '!' ? `${this.formatDisplay(value)}!` : 
                          name === '|' ? `|${this.formatDisplay(value)}|` :
                          `${name}(${this.formatDisplay(value)})`;
        
        this.expressionHistory = expression;
        const roundedResult = this.roundResult(result);
        this.currentValue = roundedResult.toString();
        this.shouldResetDisplay = true;
        this.updateDisplay();

        // 🎆 Check for 36!
        if (roundedResult === 36) {
            this.celebrate36();
        }
    }

    applyTrigFunction(fn, name) {
        let value = parseFloat(this.currentValue);
        
        if (this.angleMode === 'deg') {
            value = value * (Math.PI / 180);
        }
        
        const result = fn(value);
        
        if (!isFinite(result) || isNaN(result)) {
            this.showError('Math Error');
            return;
        }

        this.expressionHistory = `${name}(${this.formatDisplay(parseFloat(this.currentValue))})`;
        const roundedResult = this.roundResult(result);
        this.currentValue = roundedResult.toString();
        this.shouldResetDisplay = true;
        this.updateDisplay();

        // 🎆 Check for 36!
        if (roundedResult === 36) {
            this.celebrate36();
        }
    }

    applyInverseTrigFunction(fn, name) {
        const value = parseFloat(this.currentValue);
        let result = fn(value);
        
        if (!isFinite(result) || isNaN(result)) {
            this.showError('Math Error');
            return;
        }

        if (this.angleMode === 'deg') {
            result = result * (180 / Math.PI);
        }

        this.expressionHistory = `${name}(${this.formatDisplay(value)})`;
        const roundedResult = this.roundResult(result);
        this.currentValue = roundedResult.toString();
        this.shouldResetDisplay = true;
        this.updateDisplay();

        // 🎆 Check for 36!
        if (roundedResult === 36) {
            this.celebrate36();
        }
    }

    factorial(n) {
        n = Math.round(n);
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        if (n > 170) return Infinity;
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    openParen() {
        if (this.shouldResetDisplay || this.currentValue === '0') {
            this.currentValue = '(';
        } else {
            this.currentValue += '(';
        }
        this.openParenCount++;
        this.shouldResetDisplay = false;
        this.updateDisplay();
    }

    closeParen() {
        if (this.openParenCount > 0) {
            this.currentValue += ')';
            this.openParenCount--;
            this.updateDisplay();
        }
    }

    setAngleMode(mode) {
        this.angleMode = mode;
        this.degModeEl.classList.toggle('active', mode === 'deg');
        this.radModeEl.classList.toggle('active', mode === 'rad');
    }

    memoryClear() {
        this.memory = 0;
        this.hasMemory = false;
        this.updateMemoryIndicator();
    }

    memoryRecall() {
        if (this.hasMemory) {
            this.currentValue = this.memory.toString();
            this.shouldResetDisplay = true;
            this.updateDisplay();
        }
    }

    memoryAdd() {
        this.memory += parseFloat(this.currentValue);
        this.hasMemory = true;
        this.updateMemoryIndicator();
    }

    memorySubtract() {
        this.memory -= parseFloat(this.currentValue);
        this.hasMemory = true;
        this.updateMemoryIndicator();
    }

    updateMemoryIndicator() {
        this.memoryIndicator.classList.toggle('has-memory', this.hasMemory);
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operation = null;
        this.shouldResetDisplay = false;
        this.expressionHistory = '';
        this.openParenCount = 0;
        
        this.updateOperatorButtons(null);
        this.resultEl.classList.remove('error');
        this.updateDisplay();
    }

    backspace() {
        if (this.currentValue.length > 1) {
            const removed = this.currentValue.slice(-1);
            if (removed === '(') this.openParenCount--;
            if (removed === ')') this.openParenCount++;
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        this.updateDisplay();
    }

    percentage() {
        const value = parseFloat(this.currentValue);
        this.currentValue = (value / 100).toString();
        this.updateDisplay();
    }

    showError(message) {
        this.currentValue = message;
        this.previousValue = '';
        this.operation = null;
        this.shouldResetDisplay = true;
        this.expressionHistory = '';
        
        this.resultEl.classList.add('error');
        this.updateOperatorButtons(null);
        this.updateDisplay();
    }

    formatDisplay(num) {
        if (!isFinite(num) || isNaN(num)) return num.toString();
        
        const str = num.toString();
        if (str.includes('e')) return str;
        
        const parts = str.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    }

    updateDisplay() {
        this.expressionEl.textContent = this.expressionHistory;
        
        if (this.currentValue.includes('Error')) {
            this.resultEl.textContent = this.currentValue;
            return;
        }

        const displayValue = parseFloat(this.currentValue);
        
        if (this.currentValue.includes('(') || this.currentValue.includes(')')) {
            this.resultEl.textContent = this.currentValue;
        } else if (isNaN(displayValue)) {
            this.resultEl.textContent = this.currentValue;
        } else {
            if (this.currentValue.endsWith('.') || 
                (this.currentValue.includes('.') && this.currentValue.endsWith('0') && !this.shouldResetDisplay)) {
                const parts = this.currentValue.split('.');
                parts[0] = parseInt(parts[0]).toLocaleString('en-US');
                this.resultEl.textContent = parts.join('.');
            } else {
                this.resultEl.textContent = this.formatDisplay(displayValue);
            }
        }

        const length = this.resultEl.textContent.length;
        if (length > 14) {
            this.resultEl.style.fontSize = '22px';
        } else if (length > 11) {
            this.resultEl.style.fontSize = '28px';
        } else if (length > 8) {
            this.resultEl.style.fontSize = '32px';
        } else {
            this.resultEl.style.fontSize = '38px';
        }
    }

    animateResult() {
        this.resultEl.classList.add('calculating');
        setTimeout(() => {
            this.resultEl.classList.remove('calculating');
        }, 100);
    }

    toggleHistory() {
        this.historyPanel.classList.toggle('active');
        this.historyToggle.classList.toggle('active');
    }

    addToHistory(expression, result) {
        const item = {
            expression: expression,
            result: this.formatDisplay(result),
            rawResult: result,
            timestamp: Date.now()
        };
        
        this.history.unshift(item);
        
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
        
        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="history-empty">계산 기록이 없습니다</div>';
            return;
        }

        this.historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item" data-index="${index}">
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">= ${item.result}</div>
            </div>
        `).join('');

        this.historyList.querySelectorAll('.history-item').forEach(el => {
            el.addEventListener('click', () => {
                const index = parseInt(el.dataset.index);
                this.loadFromHistory(index);
            });
        });
    }

    loadFromHistory(index) {
        const item = this.history[index];
        this.currentValue = item.rawResult.toString();
        this.shouldResetDisplay = true;
        this.updateDisplay();
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
    }

    saveHistory() {
        try {
            localStorage.setItem('calculator-history', JSON.stringify(this.history));
        } catch (e) {
            console.warn('Could not save history to localStorage');
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('calculator-history');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            return [];
        }
    }
}

// Initialize calculator when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ScientificCalculator();
});
