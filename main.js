const modeSwitch = document.getElementById("modeSwitch");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");

modeSwitch.addEventListener("change", () => {
  const isDark = modeSwitch.checked;

  document.documentElement.classList.toggle("dark-mode", isDark);

  modeSwitch.setAttribute("aria-checked", isDark);

  sunIcon.src = isDark
    ? "./images/icon-sun-light.svg"
    : "./images/icon-sun-dark.svg";
  moonIcon.src = isDark
    ? "./images/icon-moon-light.svg"
    : "./images/icon-moon-dark.svg";
});

fetch("./data.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    return response.json();
  })
  .then((data) => {
    function renderQuizSelection(data) {
      const quizBtnsContainer = document.getElementById("quiz-options");
      quizBtnsContainer.innerHTML = "";

      const quizList = document.createElement("ul");
      quizList.className = "quiz-list";

      data.quizzes.forEach((quiz, index) => {
        const listItem = document.createElement("li");

        const quizBtn = document.createElement("button");
        quizBtn.type = "button";

        quizBtn.innerHTML = `
          <div class="quiz-${index} icon-wrapper">
            <img src="${quiz.icon}" alt="" aria-hidden="true"/>
          </div>
          ${quiz.title}
        `;

        quizBtn.setAttribute("data-quiz-index", index);
        quizBtn.addEventListener("click", () => startQuiz(quiz, index));

        listItem.appendChild(quizBtn);
        quizList.appendChild(listItem);
      });

      quizBtnsContainer.appendChild(quizList);
    }

    // START QUIZ
    function startQuiz(quiz, index) {
      let score = 0;
      let currentQuestionIndex = 0;

      const quizHeading = document.getElementById("heading");
      quizHeading.innerHTML = `
        <h1>
          <div class="quiz-${index} icon-wrapper">
            <img src="${quiz.icon}" alt="" aria-hidden="true"/>
          </div>
          ${quiz.title}
        </h1>
      `;
      quizHeading.removeAttribute("aria-hidden");

      function handleAnswerSubmission(isCorrect, form, q) {
        if (isCorrect) score++;

        const allOptions = form.querySelectorAll("input[name='answer']");
        allOptions.forEach((input) => {
          input.disabled = true;

          const label = form.querySelector(`label[for="${input.id}"]`);
          const correctIcon = label.querySelector(".icon-correct");
          const wrongIcon = label.querySelector(".icon-wrong");
          const letterSpan = label.querySelector(".option-letter");

          correctIcon.style.display = "none";
          wrongIcon.style.display = "none";
          label.classList.remove("correct", "wrong");
          letterSpan.classList.remove(
            "selected-option",
            "correct-option",
            "wrong-option"
          );

          if (input.value === q.answer) {
            correctIcon.style.display = "inline-flex";
            label.classList.add("correct");
            if (input.checked) letterSpan.classList.add("correct-option");
          }

          if (input.checked && input.value !== q.answer) {
            wrongIcon.style.display = "inline-flex";
            label.classList.add("wrong");
            letterSpan.classList.add("wrong-option");
          }
        });

        const quizContentEl = document.getElementById("quiz-content");
        const progressFill = quizContentEl.querySelector(".progress-fill");
        if (progressFill) {
          const progressPercent =
            ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
          progressFill.style.width = `${progressPercent}%`;
        }

        setTimeout(() => {
          currentQuestionIndex++;
          if (currentQuestionIndex < quiz.questions.length) {
            renderQuestion(currentQuestionIndex);
          } else {
            if (progressFill) progressFill.style.width = "100%";
            showResults();
          }
        }, 1000);
      }

      function renderQuestion(index) {
        const q = quiz.questions[index];

        const quizContent = document.getElementById("quiz-content");
        const quizOptions = document.getElementById("quiz-options");

        quizContent.innerHTML = "";

        const progressText = document.createElement("p");
        progressText.className = "question-progress";
        progressText.textContent = `Question ${index + 1} of ${
          quiz.questions.length
        }`;
        quizContent.appendChild(progressText);

        const questionEl = document.createElement("p");
        questionEl.className = "question-text";
        questionEl.textContent = q.question;
        quizContent.appendChild(questionEl);

        let progressBarContainer = quizContent.querySelector(
          ".progress-bar-container"
        );
        if (!progressBarContainer) {
          progressBarContainer = document.createElement("div");
          progressBarContainer.className = "progress-bar-container";

          const progressFill = document.createElement("div");
          progressFill.className = "progress-fill";

          progressBarContainer.appendChild(progressFill);
        }

        quizContent.appendChild(progressBarContainer);

        const progressFill =
          progressBarContainer.querySelector(".progress-fill");
        const progressPercent = (index / quiz.questions.length) * 100;
        progressFill.style.width = `${progressPercent}%`;

        quizOptions.innerHTML = "";

        renderAnswers(q);
      }

      function renderAnswers(q) {
        const quizOptions = document.getElementById("quiz-options");
        const form = document.createElement("form");
        const fieldset = document.createElement("fieldset");

        const legend = document.createElement("legend");
        legend.textContent = "Choose the correct answer";
        legend.className = "visually-hidden";
        fieldset.appendChild(legend);

        const optionsList = document.createElement("ul");
        optionsList.className = "answers-list";

        const letters = ["A", "B", "C", "D"];
        q.options.forEach((option, i) => {
          const li = document.createElement("li");

          const letter = letters[i];
          const inputId = `option-${letter}`;

          const input = document.createElement("input");
          input.id = inputId;
          input.tabIndex = -1;
          input.className = "visually-hidden";
          input.type = "radio";
          input.name = "answer";
          input.value = option;

          const label = document.createElement("label");
          label.setAttribute("tabindex", "0");
          label.setAttribute("for", inputId);

          const letterSpan = document.createElement("span");
          letterSpan.className = "option-letter";
          letterSpan.textContent = letter;

          const textSpan = document.createElement("span");
          textSpan.className = "option-text";
          textSpan.textContent = option;

          label.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              input.checked = true;
              input.dispatchEvent(new Event("change"));
            }
          });

          const correctIcon = document.createElement("img");
          correctIcon.src = "./images/icon-correct.svg";
          correctIcon.alt = "";
          correctIcon.className = "icon-correct";
          correctIcon.style.display = "none";

          const wrongIcon = document.createElement("img");
          wrongIcon.src = "./images/icon-error.svg";
          wrongIcon.alt = "";
          wrongIcon.className = "icon-wrong";
          wrongIcon.style.display = "none";

          const textWrapper = document.createElement("span");
          textWrapper.className = "option-text-wrapper";

          textWrapper.appendChild(letterSpan);
          textWrapper.appendChild(textSpan);

          label.appendChild(textWrapper);
          label.appendChild(correctIcon);
          label.appendChild(wrongIcon);

          li.appendChild(input);
          li.appendChild(label);

          optionsList.appendChild(li);
        });

        fieldset.appendChild(optionsList);

        const submitBtn = document.createElement("button");
        submitBtn.type = "submit";
        submitBtn.textContent = "Submit Answer";
        fieldset.appendChild(submitBtn);

        const noAnswerError = document.createElement("span");
        noAnswerError.className = "no-answer-error";
        noAnswerError.setAttribute("aria-live", "polite");
        noAnswerError.style.display = "none";
        fieldset.appendChild(noAnswerError);

        form.appendChild(fieldset);
        quizOptions.appendChild(form);

        const allOptions = form.querySelectorAll("input[name='answer']");
        allOptions.forEach((input) => {
          input.addEventListener("change", () => {
            noAnswerError.style.display = "none";
            noAnswerError.innerHTML = "";

            allOptions.forEach((i) => {
              const label = form.querySelector(`label[for="${i.id}"]`);
              const letterSpan = label.querySelector(".option-letter");
              letterSpan.classList.remove("selected-option");
            });

            const label = form.querySelector(`label[for="${input.id}"]`);
            const letterSpan = label.querySelector(".option-letter");
            letterSpan.classList.add("selected-option");
          });
        });

        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const selected = form.querySelector("input[name='answer']:checked");
          if (!selected) {
            noAnswerError.innerHTML = `<img src="./images/icon-error.svg" class="no-answer-icon" alt="" /> <p>Please select an answer</p>`;
            noAnswerError.style.display = "flex";
            return;
          }

          handleAnswerSubmission(selected.value === q.answer, form, q);
          noAnswerError.style.display = "none";
          noAnswerError.innerHTML = "";
        });
      }

      function showResults() {
        const quizSection = document.getElementById("quiz");
        const resultsSection = document.getElementById("quiz-completed");
        quizSection.style.display = "none";
        resultsSection.style.display = "grid";

        const resultsIcon = document.getElementById("results-icon");
        const resultsHeading = document.getElementById("results-heading");
        const quizResult = document.getElementById("result");
        const numberOfQuestions = document.getElementById(
          "number-of-questions"
        );
        const resultsWrapper = document.getElementById("results-icon-wrapper");

        resultsIcon.src = quiz.icon;
        resultsHeading.textContent = quiz.title;
        quizResult.textContent = score;
        numberOfQuestions.textContent = `out of ${quiz.questions.length}`;
        resultsWrapper.className = `quiz-icon-wrapper quiz-${index}`;
      }

      renderQuestion(currentQuestionIndex);
    }

    const restartBtn = document.getElementById("restart");
    restartBtn.addEventListener("click", () => {
      document.getElementById("quiz-completed").style.display = "none";

      document.getElementById("quiz").style.display = "grid";

      document.getElementById("heading").innerHTML = "";

      document.getElementById("quiz-content").innerHTML = `
    <h1 id="quiz-heading">
      Welcome to the <span>Frontend Quiz!</span>
    </h1>
    <p class="welcome-message">Pick a subject to get started.</p>
  `;

      document.getElementById("quiz-options").innerHTML = "";
      document.getElementById("results-heading").innerHTML = "";
      document.getElementById("result").textContent = "";
      document.getElementById("number-of-questions").textContent = "";

      renderQuizSelection(data);
    });

    renderQuizSelection(data);
  })
  .catch((error) => {
    console.error("There was a problem fetching the data:", error);
  });
