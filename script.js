// Global variables
let currentTile = 0; // 0 means not on any tile yet, 1 to 6 are tiles
let usedQuestionIndices = [];
let questionsPool = [];

// DOM element references
let bunny, tiles, questionText, optionsContainer, statusMessage, restartButton, headerEl;

// Wait for the HTML elements to load before initializing
document.addEventListener("DOMContentLoaded", () => {
    // 1. Fetch player name and questions pool safely from storage
    const activePlayer = typeof getActivePlayer === "function" ? getActivePlayer() : "Player";
    questionsPool = typeof getQuestions === "function" ? getQuestions() : [];

    // Fallback: If localStorage is empty, use default 30 questions
    if (!questionsPool || questionsPool.length === 0) {
        questionsPool = defaultQuestionsPool;
    }

    // 2. Bind DOM elements
    bunny = document.getElementById('bunny');
    tiles = document.querySelectorAll('.tile');
    questionText = document.getElementById('question-text');
    optionsContainer = document.getElementById('options-container');
    statusMessage = document.getElementById('status-message');
    restartButton = document.getElementById('restart-button');
    headerEl = document.querySelector('p');

    // 3. Set personalized welcome message
    if (headerEl) {
        headerEl.innerText = `Welcome, ${activePlayer}! Answer correctly to get the bunny to Tile 6.`;
    }

    // 4. Attach resize handler & start game
    window.addEventListener('resize', updateBunnyPosition);
    updateBunnyPosition();
    loadQuestion();
});

// Default pool used as fallback if storage is empty
const defaultQuestionsPool = [
    { q: "Which keyword is used to define a function in Python?", options: ["function", "def", "fun", "define"], correct: 1 },
    { q: "Which of the following is an immutable data type in Python?", options: ["List", "Dictionary", "Tuple", "Set"], correct: 2 },
    { q: "What is the correct output of 3 * 'abc'?", options: ["abcabcabc", "abc3", "Error", "['abc', 'abc', 'abc']"], correct: 0 },
    { q: "Which function is used to take user input from the console?", options: ["scan()", "read()", "input()", "get()"], correct: 2 },
    { q: "What operator is used for integer (floor) division in Python?", options: ["/", "//", "%", "^"], correct: 1 },
    { q: "How do you start a single-line comment in Python?", options: ["//", "/*", "--", "#"], correct: 3 },
    { q: "Which method adds an element to the end of a list?", options: ["add()", "push()", "append()", "insert()"], correct: 2 },
    { q: "What is the output of len(['apple', 'banana', 'cherry'])?", options: ["3", "2", "21", "Error"], correct: 0 },
    { q: "Which keyword is used to create a loop that iterates over a sequence?", options: ["foreach", "for", "loop", "repeat"], correct: 1 },
    { q: "What data structure uses key-value pairs in Python?", options: ["List", "Set", "Tuple", "Dictionary"], correct: 3 },
    { q: "What is the index of the last element in a Python list lst?", options: ["len(lst)", "lst[-1]", "lst.last()", "lst[end]"], correct: 1 },
    { q: "Which symbol is used to unpack iterable items or pass variable positional arguments?", options: ["&", "$", "*", "@"], correct: 2 },
    { q: "What is the output of type(3.14)?", options: ["<class 'int'>", "<class 'float'>", "<class 'double'>", "<class 'number'>"], correct: 1 },
    { q: "Which statement is used to exit a loop prematurely?", options: ["stop", "exit", "break", "return"], correct: 2 },
    { q: "How do you convert a string '123' into an integer?", options: ["int('123')", "Integer('123')", "to_int('123')", "parse('123')"], correct: 0 },
    { q: "Which module in Python is built-in for generating random numbers?", options: ["math", "random", "rand", "system"], correct: 1 },
    { q: "What will bool([]) evaluate to?", options: ["True", "False", "None", "Error"], correct: 1 },
    { q: "Which keyword is used for exception handling in Python alongside 'try'?", options: ["catch", "except", "error", "handle"], correct: 1 },
    { q: "What does the range(3) function generate?", options: ["1, 2, 3", "0, 1, 2", "0, 1, 2, 3", "1, 2"], correct: 1 },
    { q: "Which built-in method converts all characters in a string to lowercase?", options: ["toLower()", "lowercase()", "lower()", "down()"], correct: 2 },
    { q: "How do you create an empty set in Python?", options: ["{}", "set()", "[]", "empty_set()"], correct: 1 },
    { q: "What is the result of 2 ** 3 in Python?", options: ["6", "8", "9", "5"], correct: 1 },
    { q: "Which keyword is used to import a library in Python?", options: ["using", "include", "import", "require"], correct: 2 },
    { q: "What does the statement 'pass' do in Python?", options: ["Skips the loop", "Terminates the program", "Does nothing (placeholder)", "Returns True"], correct: 2 },
    { q: "How do you check if a key 'a' exists in a dictionary 'd'?", options: ["d.contains('a')", "'a' in d", "d.has_key('a')", "exists('a', d)"], correct: 1 },
    { q: "What is the output of 'Hello'[1:4]?", options: ["Hel", "ell", "ello", "Hell"], correct: 1 },
    { q: "Which method is used to remove a key-value pair from a dictionary and return its value?", options: ["remove()", "delete()", "pop()", "discard()"], correct: 2 },
    { q: "What is the correct syntax to inherit a parent class 'Parent' into 'Child'?", options: ["class Child extends Parent:", "class Child(Parent):", "class Child : Parent:", "class Child -> Parent:"], correct: 1 },
    { q: "Which of the following is NOT a valid Python variable name?", options: ["my_var", "_var", "2var", "var2"], correct: 2 },
    { q: "What is the output of print(abs(-5))?", options: ["-5", "5", "0", "Error"], correct: 1 }
];

function getRandomQuestion() {
    if (usedQuestionIndices.length === questionsPool.length) {
        usedQuestionIndices = [];
    }

    let randomIndex;
    do {
        randomIndex = Math.floor(Math.random() * questionsPool.length);
    } while (usedQuestionIndices.includes(randomIndex));

    usedQuestionIndices.push(randomIndex);
    return questionsPool[randomIndex];
}

function loadQuestion() {
    if (currentTile === 6) {
        endGame();
        return;
    }

    statusMessage.innerText = "";
    const currentQuestion = getRandomQuestion();
    questionText.innerText = currentQuestion.q;
    optionsContainer.innerHTML = "";

    currentQuestion.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.innerText = option;
        btn.onclick = () => checkAnswer(index, currentQuestion.correct);
        optionsContainer.appendChild(btn);
    });
}

function checkAnswer(selectedIndex, correctIndex) {
    if (selectedIndex === correctIndex) {
        currentTile++;
        statusMessage.style.color = "#6b8e23";
        statusMessage.innerText = "Correct! Hopping forward.";
    } else {
        statusMessage.style.color = "#cd5c5c";
        if (currentTile > 1) {
            currentTile--;
            statusMessage.innerText = "Wrong! Hopping backward.";
        } else {
            currentTile = 0; 
            statusMessage.innerText = "Wrong! Try another question to get on the board.";
        }
    }

    updateBunnyPosition();

    // Short delay before loading next question so movement is visible
    setTimeout(loadQuestion, 400);
}

function updateBunnyPosition() {
    tiles.forEach((tile, index) => {
        if (index + 1 === currentTile) {
            tile.classList.add('active');
        } else {
            tile.classList.remove('active');
        }
    });

    if (currentTile === 0) {
        bunny.style.left = "0px";
    } else {
        const targetTile = tiles[currentTile - 1];
        const boardLeft = document.getElementById('board').getBoundingClientRect().left;
        const tileRect = targetTile.getBoundingClientRect();
        
        const relativeLeft = tileRect.left - boardLeft + (tileRect.width / 2) - 20; 
        
        bunny.style.bottom = "80px"; 
        setTimeout(() => {
            bunny.style.bottom = "35px";
        }, 200);

        bunny.style.left = `${relativeLeft}px`;
    }
}

function endGame() {
    questionText.innerText = "🎉 Congratulations! You reached Tile 6 and completed the game!";
    optionsContainer.innerHTML = "";
    statusMessage.innerText = "";
    restartButton.style.display = "block";
}

function resetGame() {
    currentTile = 0;
    usedQuestionIndices = [];
    restartButton.style.display = "none";
    updateBunnyPosition();
    loadQuestion();
}