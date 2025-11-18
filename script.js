// === Variabel Global untuk Logika Kuis ===
let currentQuizData = null; 
let currentQuestionIndex = 0;
let userScore = 0;
let hasAnswered = false; 

// === DATA SIMULASI (Mockup dari Backend) ===
const mockBookData = {
    "book_id": 123,
    "title": "Matematika Wajib Kelas 10",
    "description": "Buku ini mencakup materi esensial matematika wajib untuk siswa kelas 10, disajikan secara mendalam dan terstruktur.",
    "class_name": "10-A IPA",
    "book_file_url": "/books/matematika_wajib_10.epub",
    "chapters": [
        { "chapter_id": 1, "chapter_title": "Bab 1: Aljabar dan Persamaan Linear", "quiz_id": 10, "class_average_score": 78.5 },
        { "chapter_id": 2, "chapter_title": "Bab 2: Trigonometri Dasar", "quiz_id": 11, "class_average_score": 84.0 },
        { "chapter_id": 3, "chapter_title": "Bab 3: Logika Matematika", "quiz_id": 12, "class_average_score": 65.0 }
    ]
};

const mockQuizQuestions = [
    {
        question_id: 1,
        text: "Senyawa kimia dengan rumus H₂O dikenal sebagai?",
        options: ["Metana", "Asam Sulfat", "Air", "Garam"],
        correct_answer: "Air"
    },
    {
        question_id: 2,
        text: "Berapakah hasil dari 2x + 5 = 11?",
        options: ["2", "3", "4", "6"],
        correct_answer: "3"
    },
    {
        question_id: 3,
        text: "Siapakah penemu bola lampu pijar?",
        options: ["Nikola Tesla", "Thomas Alva Edison", "Isaac Newton", "Galileo Galilei"],
        correct_answer: "Thomas Alva Edison"
    }
];

// === FUNGSI INTI (DOM LOADED) ===
document.addEventListener("DOMContentLoaded", function() {
    renderBookDetails(mockBookData);
    setupReaderModal(mockBookData); 
    setupQuizButtons();
    addQuizButtonListeners();
});

// === 1. FUNGSI SCORECARD & TOMBOL AKSI ===
function renderBookDetails(bookData) {
    document.getElementById('book-title').textContent = bookData.title;
    document.getElementById('book-description').textContent = bookData.description;

    // Tambahkan Tombol Baca Buku
    const actionsContainer = document.getElementById('book-actions');
    const readButton = document.createElement('button');
    readButton.id = 'read-book-btn';
    readButton.className = 'read-book-button';
    readButton.textContent = '📖 Baca Buku Digital';
    readButton.setAttribute('data-book-url', bookData.book_file_url); 
    actionsContainer.appendChild(readButton);

    // Tampilkan Scorecard
    const scorecardContainer = document.getElementById('scorecard-container');
    scorecardContainer.innerHTML = ''; 

    bookData.chapters.forEach(chapter => {
        const card = document.createElement('div');
        card.className = 'scorecard'; 
        const roundedScore = chapter.class_average_score.toFixed(1);
        
        card.innerHTML = `
            <div class="scorecard-info">
                <h3>${chapter.chapter_title}</h3>
                <span>Skor Rata-rata Kelas ${bookData.class_name}</span>
            </div>
            <div class="scorecard-score">${roundedScore}</div>
            <button class="quiz-button" data-quiz-id="${chapter.quiz_id}">
                Kerjakan Kuis
            </button>
        `;
        scorecardContainer.appendChild(card);
    });
}

function addQuizButtonListeners() {
    const buttons = document.querySelectorAll('.quiz-button');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const quizId = this.dataset.quizId;
            openQuizModal(quizId); // Panggil pembuka modal kuis
        });
    });
}


// === 2. FUNGSI READER MODAL ===

function setupReaderModal(bookData) {
    const modal = document.getElementById('reader-modal');
    const readBtn = document.getElementById('read-book-btn');
    const closeBtn = document.querySelector('.close-button');
    const readerContent = document.getElementById('reader-content');

    function openReader() {
        readerContent.innerHTML = `<h3>${bookData.title}</h3>
            <p>Di aplikasi nyata, ini akan memuat konten dari ${readBtn.dataset.bookUrl}.</p>`;
        modal.style.display = 'block';
    }

    function closeReader() {
        modal.style.display = 'none';
    }

    readBtn.addEventListener('click', openReader);
    closeBtn.addEventListener('click', closeReader);
    window.addEventListener('click', function(event) {
        if (event.target == modal) {
            closeReader();
        }
    });
}


// === 3. FUNGSI KUIS MODAL (Quizizz-like) ===

function setupQuizButtons() {
    document.querySelector('.close-quiz-button').addEventListener('click', closeQuizModal);
    document.getElementById('next-question-btn').addEventListener('click', handleNextQuestion);
}

function openQuizModal(quizId) {
    const modal = document.getElementById('quiz-modal');
    modal.style.display = 'block';

    currentQuestionIndex = 0;
    userScore = 0;
    currentQuizData = mockQuizQuestions; // Asumsi kuis ID 10, 11, 12 menggunakan data ini
    
    document.getElementById('results-container').style.display = 'none';
    document.getElementById('quiz-area').style.display = 'block';
    
    loadQuestion(currentQuestionIndex);
}

function closeQuizModal() {
    document.getElementById('quiz-modal').style.display = 'none';
}

function loadQuestion(index) {
    if (index >= currentQuizData.length) {
        finishQuiz();
        return;
    }

    const question = currentQuizData[index];
    const header = document.getElementById('quiz-header');
    const optionsContainer = document.getElementById('options-container');
    const nextButton = document.getElementById('next-question-btn');
    
    hasAnswered = false;
    nextButton.disabled = true;
    optionsContainer.innerHTML = ''; 
    
    header.innerHTML = `<h3>Kuis Bab (${index + 1}/${currentQuizData.length})</h3>`;
    document.getElementById('question-text').textContent = question.text;

    // Buat Tombol Pilihan Jawaban
    question.options.forEach((option) => {
        const button = document.createElement('button');
        button.className = 'option-button';
        button.textContent = option;
        button.setAttribute('data-answer', option);
        button.addEventListener('click', handleAnswerSelect);
        optionsContainer.appendChild(button);
    });
}

function handleAnswerSelect(event) {
    if (hasAnswered) return;

    hasAnswered = true;
    const selectedButton = event.target;
    const selectedAnswer = selectedButton.dataset.answer;
    const currentQuestion = currentQuizData[currentQuestionIndex];
    const nextButton = document.getElementById('next-question-btn');
    
    // Nonaktifkan semua tombol
    document.querySelectorAll('.option-button').forEach(btn => {
        btn.disabled = true;
    });

    // Cek Jawaban
    if (selectedAnswer === currentQuestion.correct_answer) {
        userScore++;
        selectedButton.classList.add('correct');
    } else {
        selectedButton.classList.add('incorrect');
        // Tunjukkan jawaban yang benar
        document.querySelector(`[data-answer="${currentQuestion.correct_answer}"]`).classList.add('correct');
    }

    nextButton.disabled = false;
}

function handleNextQuestion() {
    if (!hasAnswered) return;
    
    currentQuestionIndex++;
    loadQuestion(currentQuestionIndex);
}

function finishQuiz() {
    const totalQuestions = currentQuizData.length;
    const finalPercentage = Math.round((userScore / totalQuestions) * 100);

    // Kirim skor ke backend (Simulasi)
    console.log(`Kuis selesai! Mengirim skor ${finalPercentage} ke server...`);
    
    // Tampilkan tampilan hasil
    document.getElementById('quiz-area').style.display = 'none';
    document.getElementById('final-score').textContent = `${finalPercentage} / 100 (${userScore} dari ${totalQuestions} soal benar)`;
    document.getElementById('results-container').style.display = 'block';
}
