// ===================== Select Elements =====================

// Get elements from the DOM
let countSpan = document.querySelector(".count span"); // Questions count
let bulletsSpanContainer = document.querySelector(".bullets .spans"); // Bullets container
let quizArea = document.querySelector(".quiz-area"); // Question area
let answersArea = document.querySelector(".answers-area"); // Answers area
let submitButton = document.querySelector(".submit-button"); // Submit button
let bullets = document.querySelector(".bullets"); // Bullets wrapper
let resultsContainer = document.querySelector(".result"); // Result container
let countdownElement = document.querySelector(".countdown"); // Timer
let backButton = document.querySelector(".back-button"); // Back button

// ===================== Variables =====================

let currentIndex = 0; // Current question index
let rightAnswer = 0; // Number of correct answers
let countDowninterval; // Timer variable
let reviewResults = []; // Store user answers for review

// ===================== Get Questions =====================

function getQuestions() {

    // Create AJAX request
    myRequest = new XMLHttpRequest();

    myRequest.onreadystatechange = function () {

        // When request is successful
        if (this.readyState == 4 && this.status == 200) {

            let questionObject = JSON.parse(this.responseText); // Convert JSON to object
            let questionsCount = questionObject.length; // Number of questions

            // Reset everything (start clean)
            currentIndex = 0;
            rightAnswer = 0;
            reviewResults = [];
            bulletsSpanContainer.innerHTML = ""; // Clear old bullets

            // Initialize quiz
            createBullets(questionsCount);
            addQuestionData(questionObject[currentIndex], questionsCount);
            countdown(10, questionsCount);

            // Submit button logic
            submitButton.onclick = () => {

                if (currentIndex < questionsCount) {

                    let currentQ = questionObject[currentIndex];
                    let answers = document.getElementsByName("question");
                    let chosen = "No Answer Selected";

                    // Get selected answer
                    answers.forEach(radio => {
                        if (radio.checked) chosen = radio.dataset.answer;
                    });

                    // Store result for review
                    reviewResults[currentIndex] = {
                        title: currentQ.title,
                        right: currentQ.right_answer,
                        chosen: chosen,
                        isCorrect: chosen === currentQ.right_answer
                    };

                    // Increase correct answers count
                    if (chosen === currentQ.right_answer) {
                        rightAnswer++;
                    }

                    // Stop timer and move to next question
                    clearInterval(countDowninterval);
                    currentIndex++;

                    // Clear previous question
                    quizArea.innerHTML = "";
                    answersArea.innerHTML = "";

                    // Load next question or show results
                    if (currentIndex < questionsCount) {
                        addQuestionData(questionObject[currentIndex], questionsCount);
                        handleBullets();
                        countdown(10, questionsCount);
                    } else {
                        showResults(questionsCount);
                    }
                }
            };
        }
    };

    // ===================== Select JSON file based on category =====================

    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");

    let file = "";

    if (type === "html") {
        file = "html_question.json";
    } 
    else if (type === "css") {
        file = "css_question.json";
    } 
    else if (type === "js") {
        file = "js_question.json";
    } 
    else if (type === "react") {
        file = "react_question.json";
    } 
    else {
        file = "html_question.json"; // default
    }

    // Open and send request
    myRequest.open("GET", file, true);
    myRequest.send();
}

// Start quiz
getQuestions();

// ===================== Create Bullets =====================

function createBullets(num) {

    countSpan.innerHTML = num; // Set questions count

    for (let i = 0; i < num; i++) {

        let theBullet = document.createElement("span");

        // First bullet is active
        if (i === 0) {
            theBullet.className = "onclick";
        }

        bulletsSpanContainer.appendChild(theBullet);
    }
}

// ===================== Add Question Data =====================

function addQuestionData(obj, count) {

    if (currentIndex < count) {

        // Create question title
        let questionTitle = document.createElement("h2");
        questionTitle.appendChild(document.createTextNode(obj['title']));
        quizArea.appendChild(questionTitle);

        // Create answers
        for (let i = 1; i <= 4; i++) {

            let mainDiv = document.createElement("div");
            mainDiv.className = "answer";

            let radioInput = document.createElement("input");
            radioInput.name = 'question';
            radioInput.type = 'radio';
            radioInput.id = `answer_${i}`;
            radioInput.dataset.answer = obj[`answer_${i}`];

            // Select first answer by default
            if (i === 1) {
                radioInput.checked = true;
            }

            let theLabel = document.createElement("label");
            theLabel.htmlFor = `answer_${i}`;
            theLabel.appendChild(document.createTextNode(obj[`answer_${i}`]));

            mainDiv.appendChild(radioInput);
            mainDiv.appendChild(theLabel);

            answersArea.appendChild(mainDiv);
        }
    }
}

// ===================== Handle Bullets =====================

function handleBullets() {

    let bulletsSpans = document.querySelectorAll(".bullets .spans span");

    bulletsSpans.forEach((span, index) => {
        if (currentIndex === index) {
            span.className = "onclick"; // Highlight current question
        }
    });
}

// ===================== Show Results =====================

function showResults(count) {

    if (currentIndex === count) {

        // Remove quiz elements
        quizArea.remove();
        answersArea.remove();
        submitButton.remove();
        bullets.remove();

        // Show back button
        backButton.style.display = "block";

        let resultText = "";

        // Determine result message
        if (rightAnswer > count / 2 && rightAnswer < count) {
            resultText = `<span class="good">Good</span>, ${rightAnswer} From ${count}`;
        } else if (rightAnswer === count) {
            resultText = `<span class="perfect">Perfect</span>, All Answers Correct!`;
        } else {
            resultText = `<span class="bad">Bad</span>, ${rightAnswer} From ${count}`;
        }

        // Show result + review button
        resultsContainer.innerHTML = `
            <div class="result-message">${resultText}</div>
            <button id="review-btn" class="review-btn">Review Your Answers</button>
            <div id="review-details" class="review-details"></div>
        `;

        // Review button logic
        document.getElementById("review-btn").onclick = function () {

            let reviewDetails = document.getElementById("review-details");
            reviewDetails.style.display = "block";
            this.style.display = "none";

            reviewDetails.innerHTML = '<h3>Detailed Review</h3>';

            reviewResults.forEach((res, index) => {

                let questionDiv = document.createElement("div");

                questionDiv.style.borderLeft = res.isCorrect ? "5px solid green" : "5px solid red";

                questionDiv.innerHTML = `
                    <div><strong>Q${index + 1}:</strong> ${res.title}</div>
                    <div>
                        <strong>Your Answer:</strong> 
                        <span style="color:${res.isCorrect ? 'green' : 'red'}">${res.chosen}</span>
                    </div>
                    ${!res.isCorrect ? `
                    <div>
                        <strong>Right Answer:</strong> 
                        <span style="color:green">${res.right}</span>
                    </div>` : ""}
                `;

                reviewDetails.appendChild(questionDiv);
            });
        };
    }
}

// ===================== Countdown Timer =====================

function countdown(duration, count) {

    if (currentIndex < count) {

        clearInterval(countDowninterval); // Clear old timer

        countDowninterval = setInterval(function () {

            let minutes = Math.floor(duration / 60);
            let seconds = duration % 60;

            // Format time (00:00)
            countdownElement.innerHTML = 
                `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

            // When time ends
            if (--duration < 0) {
                clearInterval(countDowninterval);
                submitButton.click(); // Auto submit
            }

        }, 1000);
    }
}

// ===================== Back Button =====================

backButton.onclick = function () {
    window.location.href = "index.html"; // Go back to home page
};