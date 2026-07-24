// Default initial pool if none exists in LocalStorage
const defaultQuestions = [
    { id: 1, q: "Which keyword is used to define a function in Python?", options: ["function", "def", "fun", "define"], correct: 1 },
    { id: 2, q: "Which of the following is an immutable data type in Python?", options: ["List", "Dictionary", "Tuple", "Set"], correct: 2 },
    { id: 3, q: "What operator is used for integer (floor) division in Python?", options: ["/", "//", "%", "^"], correct: 1 }
];

// Load questions from LocalStorage or fall back to defaults
function getQuestions() {
    const stored = localStorage.getItem('bunny_quiz_questions');
    if (!stored) {
        localStorage.setItem('bunny_quiz_questions', JSON.stringify(defaultQuestions));
        return defaultQuestions;
    }
    return JSON.parse(stored);
}

// Save questions array
function saveQuestions(questions) {
    localStorage.setItem('bunny_quiz_questions', JSON.stringify(questions));
}

// Save active player profile
function setActivePlayer(playerName) {
    localStorage.setItem('bunny_active_player', playerName);
}

// Get current player profile
function getActivePlayer() {
    return localStorage.getItem('bunny_active_player') || "Guest";
}