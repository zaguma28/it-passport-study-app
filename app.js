// ITパスポート学習アプリ - メインロジック

// 状態管理
let currentMode = 'flashcard';
let currentCategory = 'all';
let currentTerms = [];
let currentIndex = 0;
let learnedTerms = new Set();
let quizState = {
    questions: [],
    currentQuestion: 0,
    score: 0,
    answered: false
};

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    loadLearnedTerms();
    initEventListeners();
    filterTerms();
    updateStats();
    showFlashcard();
});

// イベントリスナーの設定
function initEventListeners() {
    // モード切替
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = e.currentTarget.dataset.mode;
            switchMode(mode);
        });
    });

    // カテゴリフィルター
    document.getElementById('category-filter').addEventListener('change', (e) => {
        currentCategory = e.target.value;
        filterTerms();
    });

    // 検索
    document.getElementById('search-input').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterTerms(searchTerm);
    });

    // フラッシュカードコントロール
    document.getElementById('flashcard').addEventListener('click', flipCard);
    document.getElementById('prev-card').addEventListener('click', () => navigateCard(-1));
    document.getElementById('next-card').addEventListener('click', () => navigateCard(1));
    document.getElementById('mark-learned').addEventListener('click', markAsLearned);
    document.getElementById('shuffle-cards').addEventListener('click', shuffleCards);

    // クイズコントロール
    document.getElementById('quiz-start').addEventListener('click', startQuiz);
    document.getElementById('quiz-next').addEventListener('click', nextQuestion);
    document.getElementById('quiz-restart').addEventListener('click', startQuiz);

    // エクスポート
    document.getElementById('export-btn').addEventListener('click', exportTerms);
}

// モード切替
function switchMode(mode) {
    currentMode = mode;
    
    // ボタンのアクティブ状態更新
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    // コンテンツの表示切替
    document.querySelectorAll('.mode-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.getElementById(`${mode}-mode`).classList.add('active');
    
    // モードに応じた処理
    if (mode === 'flashcard') {
        showFlashcard();
    } else if (mode === 'quiz') {
        resetQuizUI();
    } else if (mode === 'list') {
        showTermList();
    }
}

// 用語のフィルタリング
function filterTerms(searchTerm = '') {
    currentTerms = termsData.filter(term => {
        const categoryMatch = currentCategory === 'all' || term.category === currentCategory;
        const searchMatch = searchTerm === '' || 
            term.term.toLowerCase().includes(searchTerm) ||
            term.description.toLowerCase().includes(searchTerm);
        return categoryMatch && searchMatch;
    });
    
    currentIndex = 0;
    updateStats();
    
    if (currentMode === 'flashcard') {
        showFlashcard();
    } else if (currentMode === 'list') {
        showTermList();
    }
}

// 統計情報の更新
function updateStats() {
    const learnedCount = Array.from(learnedTerms).filter(id => {
        const term = termsData.find(t => t.term === id);
        return term && (currentCategory === 'all' || term.category === currentCategory);
    }).length;
    
    const total = currentTerms.length;
    document.getElementById('progress-text').innerHTML = 
        `学習済み: <strong>${learnedCount}</strong> / <strong>${total}</strong>`;
}

// フラッシュカード表示
function showFlashcard() {
    if (currentTerms.length === 0) {
        document.querySelector('.card-content .term').textContent = '該当する用語がありません';
        document.querySelector('.hint').textContent = '';
        document.getElementById('current-card').textContent = '0';
        document.getElementById('total-cards').textContent = '0';
        return;
    }
    
    const term = currentTerms[currentIndex];
    const card = document.getElementById('flashcard');
    
    // カードを裏返っている場合は元に戻す
    card.classList.remove('flipped');
    
    // カテゴリバッジ
    const badges = card.querySelectorAll('.category-badge');
    badges.forEach(badge => {
        badge.textContent = categoryNames[term.category];
    });
    
    // 表面
    card.querySelector('.card-front .term').textContent = term.term;
    
    // 裏面
    card.querySelector('.card-back .term').textContent = term.term;
    card.querySelector('.description').textContent = term.description;
    
    // カウンター更新
    document.getElementById('current-card').textContent = currentIndex + 1;
    document.getElementById('total-cards').textContent = currentTerms.length;
    
    // 覚えたボタンの状態
    const learnedBtn = document.getElementById('mark-learned');
    if (learnedTerms.has(term.term)) {
        learnedBtn.textContent = '✓ 覚えた';
        learnedBtn.style.opacity = '0.6';
    } else {
        learnedBtn.textContent = '覚えた';
        learnedBtn.style.opacity = '1';
    }
}

// カードをめくる
function flipCard() {
    document.getElementById('flashcard').classList.toggle('flipped');
}

// カードナビゲーション
function navigateCard(direction) {
    currentIndex += direction;
    
    if (currentIndex < 0) {
        currentIndex = currentTerms.length - 1;
    } else if (currentIndex >= currentTerms.length) {
        currentIndex = 0;
    }
    
    showFlashcard();
}

// 覚えた印をつける
function markAsLearned() {
    if (currentTerms.length === 0) return;
    
    const term = currentTerms[currentIndex];
    
    if (learnedTerms.has(term.term)) {
        learnedTerms.delete(term.term);
    } else {
        learnedTerms.add(term.term);
    }
    
    saveLearnedTerms();
    updateStats();
    showFlashcard();
}

// シャッフル
function shuffleCards() {
    currentTerms = shuffleArray([...currentTerms]);
    currentIndex = 0;
    showFlashcard();
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// クイズモード
function startQuiz() {
    if (currentTerms.length < 4) {
        alert('クイズを開始するには少なくとも4つの用語が必要です。');
        return;
    }
    
    // クイズ問題を生成
    const numQuestions = Math.min(10, currentTerms.length);
    const shuffled = shuffleArray([...currentTerms]);
    quizState.questions = shuffled.slice(0, numQuestions).map(term => ({
        term: term.term,
        correct: term.description,
        options: generateOptions(term, currentTerms)
    }));
    
    quizState.currentQuestion = 0;
    quizState.score = 0;
    quizState.answered = false;
    
    document.getElementById('quiz-start').style.display = 'none';
    document.getElementById('quiz-next').style.display = 'none';
    document.getElementById('quiz-restart').style.display = 'none';
    document.getElementById('quiz-feedback').classList.remove('show');
    
    showQuestion();
}

function generateOptions(correctTerm, allTerms) {
    const options = [correctTerm.description];
    const otherTerms = allTerms.filter(t => t.term !== correctTerm.term);
    
    while (options.length < 4 && otherTerms.length > 0) {
        const randomIndex = Math.floor(Math.random() * otherTerms.length);
        const option = otherTerms[randomIndex].description;
        
        if (!options.includes(option)) {
            options.push(option);
        }
        otherTerms.splice(randomIndex, 1);
    }
    
    return shuffleArray(options);
}

function showQuestion() {
    const question = quizState.questions[quizState.currentQuestion];
    
    document.getElementById('quiz-term').textContent = question.term;
    document.getElementById('quiz-current').textContent = quizState.currentQuestion + 1;
    document.getElementById('quiz-total').textContent = quizState.questions.length;
    document.getElementById('quiz-score').textContent = quizState.score;
    
    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const optionBtn = document.createElement('div');
        optionBtn.className = 'quiz-option';
        optionBtn.textContent = option;
        optionBtn.addEventListener('click', () => selectOption(option, optionBtn));
        optionsContainer.appendChild(optionBtn);
    });
    
    quizState.answered = false;
    document.getElementById('quiz-feedback').classList.remove('show', 'correct', 'incorrect');
}

function selectOption(selected, optionElement) {
    if (quizState.answered) return;
    
    quizState.answered = true;
    const question = quizState.questions[quizState.currentQuestion];
    const isCorrect = selected === question.correct;
    
    // すべてのオプションを無効化
    document.querySelectorAll('.quiz-option').forEach(opt => {
        opt.classList.add('disabled');
        if (opt.textContent === question.correct) {
            opt.classList.add('correct');
        }
    });
    
    if (!isCorrect) {
        optionElement.classList.add('incorrect');
    } else {
        quizState.score++;
        document.getElementById('quiz-score').textContent = quizState.score;
    }
    
    // フィードバック表示
    const feedback = document.getElementById('quiz-feedback');
    feedback.className = 'quiz-feedback show ' + (isCorrect ? 'correct' : 'incorrect');
    feedback.innerHTML = isCorrect ? 
        '<strong>✓ 正解！</strong>' : 
        '<strong>✗ 不正解</strong><br>正解: ' + question.correct;
    
    // 次の問題ボタン表示
    if (quizState.currentQuestion < quizState.questions.length - 1) {
        document.getElementById('quiz-next').style.display = 'inline-block';
    } else {
        showQuizResult();
    }
}

function nextQuestion() {
    quizState.currentQuestion++;
    document.getElementById('quiz-next').style.display = 'none';
    showQuestion();
}

function showQuizResult() {
    const feedback = document.getElementById('quiz-feedback');
    const percentage = Math.round((quizState.score / quizState.questions.length) * 100);
    
    feedback.className = 'quiz-feedback show';
    feedback.innerHTML = `
        <h3>🎉 クイズ終了！</h3>
        <p style="font-size: 1.5em; margin: 10px 0;">
            ${quizState.score} / ${quizState.questions.length} 問正解 (${percentage}%)
        </p>
        <p>${getResultMessage(percentage)}</p>
    `;
    
    document.getElementById('quiz-restart').style.display = 'inline-block';
}

function getResultMessage(percentage) {
    if (percentage === 100) return '完璧です！🎊';
    if (percentage >= 80) return '素晴らしい！よく勉強していますね。👍';
    if (percentage >= 60) return 'いい調子です！もう少し頑張りましょう。💪';
    return 'もう一度復習してみましょう。📚';
}

function resetQuizUI() {
    document.getElementById('quiz-start').style.display = 'inline-block';
    document.getElementById('quiz-next').style.display = 'none';
    document.getElementById('quiz-restart').style.display = 'none';
    document.getElementById('quiz-options').innerHTML = '';
    document.getElementById('quiz-feedback').classList.remove('show');
    document.getElementById('quiz-term').textContent = '';
}

// 用語一覧表示
function showTermList() {
    const listContainer = document.getElementById('term-list');
    listContainer.innerHTML = '';
    
    if (currentTerms.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; padding: 40px;">該当する用語がありません</p>';
        return;
    }
    
    currentTerms.forEach(term => {
        const termItem = document.createElement('div');
        termItem.className = 'term-item';
        
        const learned = learnedTerms.has(term.term) ? ' ✓' : '';
        
        termItem.innerHTML = `
            <div class="term-item-header">
                <div class="term-name">${term.term}${learned}</div>
                <div class="term-category">${categoryNames[term.category]}</div>
            </div>
            <div class="term-description">${term.description}</div>
        `;
        
        listContainer.appendChild(termItem);
    });
}

// エクスポート機能
function exportTerms() {
    let content = 'ITパスポート用語集\n\n';
    
    const categories = ['strategy', 'management', 'technology', 'security', 'ai'];
    
    categories.forEach(cat => {
        const catTerms = termsData.filter(t => t.category === cat);
        if (catTerms.length > 0) {
            content += `\n【${categoryNames[cat]}】\n`;
            catTerms.forEach(term => {
                content += `${term.term}：${term.description}\n`;
            });
        }
    });
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ITパスポート用語集.txt';
    link.click();
    URL.revokeObjectURL(url);
}

// ローカルストレージ管理
function saveLearnedTerms() {
    localStorage.setItem('learnedTerms', JSON.stringify(Array.from(learnedTerms)));
}

function loadLearnedTerms() {
    const saved = localStorage.getItem('learnedTerms');
    if (saved) {
        learnedTerms = new Set(JSON.parse(saved));
    }
}
