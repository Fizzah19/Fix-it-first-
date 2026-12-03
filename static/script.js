"use strict";

// ==========================================
// FIX IT FIRST - FRONTEND JAVASCRIPT
// ==========================================

// Current troubleshooting data
let currentFlow = null;
let currentStep = null;

// Available problem categories
const categories = {
    laptop: "Laptop Running Slow",
    phone: "Phone Storage Full",
    wifi: "Wi-Fi Not Working",
    printer: "Printer Not Printing",
    files: "File Won't Open"
};


// ==========================================
// 1. GET HTML ELEMENTS
// ==========================================

const diagnosisSection = document.getElementById("diagnosis");
const solutionSection = document.getElementById("solution");

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");

const solutionTitle = document.getElementById("solution-title");
const instructionsElement = document.getElementById("instructions");


// Check that required HTML elements exist
if (
    !diagnosisSection ||
    !solutionSection ||
    !questionElement ||
    !optionsElement ||
    !solutionTitle ||
    !instructionsElement
) {
    console.error(
        "Fix It First: One or more required HTML elements are missing."
    );
}


// ==========================================
// 2. START DIAGNOSIS
// ==========================================

async function startDiagnosis(category) {

    // Check whether the category is valid
    if (!categories[category]) {
        alert("Invalid problem category selected.");
        return;
    }

    // Reset previous troubleshooting data
    currentFlow = null;
    currentStep = null;

    diagnosisSection.hidden = true;
    solutionSection.hidden = true;

    questionElement.textContent = "Loading questions...";
    optionsElement.innerHTML = "";

    try {

        // Request JSON data from Flask backend
        const response = await fetch(
            `/api/problems/${encodeURIComponent(category)}`
        );

        // Check for server errors
        if (!response.ok) {
            throw new Error(
                `Server error: ${response.status}`
            );
        }

        // Convert response into JavaScript data
        const data = await response.json();

        // Check the JSON structure
        if (!data.steps || !data.start) {
            throw new Error(
                "Invalid troubleshooting JSON structure."
            );
        }

        // Save troubleshooting data
        currentFlow = data;

        // Display the first question
        diagnosisSection.hidden = false;

        displayStep(currentFlow.start);

        // Move the user to the diagnosis section
        diagnosisSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error("Diagnosis error:", error);

        diagnosisSection.hidden = false;
        questionElement.textContent =
            "Unable to load troubleshooting questions.";

        optionsElement.innerHTML = "";

        const message = document.createElement("p");

        message.textContent =
            "Please check your internet connection or try again later.";

        optionsElement.appendChild(message);
    }
}


// ==========================================
// 3. FIND A STEP IN THE JSON DATA
// ==========================================

function getStep(stepId) {

    if (!currentFlow || !currentFlow.steps) {
        return null;
    }

    // Supports steps stored as an array
    if (Array.isArray(currentFlow.steps)) {
        return currentFlow.steps.find(
            step => step.id === stepId
        ) || null;
    }

    // Also supports steps stored as an object
    return currentFlow.steps[stepId] || null;
}


// ==========================================
// 4. DISPLAY A QUESTION OR SOLUTION
// ==========================================

function displayStep(stepId) {

    const step = getStep(stepId);

    if (!step) {
        showError("The requested troubleshooting step was not found.");
        return;
    }

    currentStep = step;

    // Clear previous options and generated content
    optionsElement.innerHTML = "";
    removeGeneratedContent();

    // Display a question
    if (step.type === "question") {

        displayQuestion(step);

    }

    // Display a solution
    else if (step.type === "solution") {

        displaySolution(step);

    }

    else {

        showError("Unknown troubleshooting step type.");

    }
}


// ==========================================
// 5. DISPLAY QUESTION AND YES/NO BUTTONS
// ==========================================

function displayQuestion(step) {

    diagnosisSection.hidden = false;
    solutionSection.hidden = true;

    questionElement.textContent = step.question;

    optionsElement.innerHTML = "";

    // Handle the yes/no format in the JSON files
    if (
        step.yes !== undefined &&
        step.no !== undefined
    ) {

        createOptionButton("Yes", step.yes);
        createOptionButton("No", step.no);

        return;
    }

    // Also support an options array if present
    if (Array.isArray(step.options)) {

        step.options.forEach(option => {

            const label =
                option.label ||
                option.text ||
                option.value ||
                "Select";

            createOptionButton(label, option.next);

        });

        return;
    }

    showError("This question has no valid answer options.");
}


// ==========================================
// 6. CREATE ANSWER BUTTONS
// ==========================================

function createOptionButton(label, nextStep) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    button.className = "diagnosis-option";

    button.addEventListener("click", function () {

        // Move to the next step
        const destination = typeof nextStep === "object"
            ? nextStep.next
            : nextStep;

        if (!destination) {
            showError("The next troubleshooting step is missing.");
            return;
        }

        displayStep(destination);

    });

    optionsElement.appendChild(button);
}


// ==========================================
// 7. DISPLAY SOLUTION
// ==========================================

function displaySolution(step) {

    diagnosisSection.hidden = true;
    solutionSection.hidden = false;

    // Display solution title
    solutionTitle.textContent =
        step.title || step.message || "Troubleshooting Result";

    // Clear previous instructions
    instructionsElement.innerHTML = "";

    // Display cause if available
    if (step.cause) {

        const cause = document.createElement("p");

        cause.className = "solution-cause";
        cause.textContent = "Possible cause: " + step.cause;

        solutionSection.insertBefore(
            cause,
            instructionsElement
        );

        cause.dataset.generated = "true";
    }

    // Display solution instructions
    if (Array.isArray(step.instructions)) {

        step.instructions.forEach(instruction => {

            const listItem = document.createElement("li");

            // Support text instructions and simple objects
            listItem.textContent =
                typeof instruction === "string"
                    ? instruction
                    : instruction.text || instruction.instruction || "";

            instructionsElement.appendChild(listItem);

        });

    }

    else if (typeof step.instructions === "string") {

        const listItem = document.createElement("li");

        listItem.textContent = step.instructions;

        instructionsElement.appendChild(listItem);

    }

    // Display final status or message if available
    if (step.status || step.message) {

        const resultMessage = document.createElement("p");

        resultMessage.textContent =
            step.message || step.status;

        solutionSection.insertBefore(
            resultMessage,
            instructionsElement
        );

        resultMessage.dataset.generated = "true";
    }

    // If the solution has another step,
    // create a Continue button
    if (step.next) {

        const continueButton = document.createElement("button");

        continueButton.type = "button";
        continueButton.textContent = "Continue";

        continueButton.className = "restart-btn";

        continueButton.addEventListener("click", function () {

            displayStep(step.next);

        });

        solutionSection.appendChild(continueButton);

        continueButton.dataset.generated = "true";
    }

    else {

        // Final solution: show restart option
        const restartButton = document.createElement("button");

        restartButton.type = "button";
        restartButton.textContent = "Start Again";

        restartButton.className = "restart-btn";

        restartButton.addEventListener("click", function () {

            resetDiagnosis();

        });

        solutionSection.appendChild(restartButton);

        restartButton.dataset.generated = "true";
    }

    solutionSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// 8. REMOVE OLD GENERATED CONTENT
// ==========================================

function removeGeneratedContent() {

    const generatedElements = document.querySelectorAll(
        '[data-generated="true"]'
    );

    generatedElements.forEach(element => {
        element.remove();
    });

}


// ==========================================
// 9. RESET TROUBLESHOOTING
// ==========================================

function resetDiagnosis() {

    currentFlow = null;
    currentStep = null;

    diagnosisSection.hidden = true;
    solutionSection.hidden = true;

    questionElement.textContent = "";
    optionsElement.innerHTML = "";

    solutionTitle.textContent = "";
    instructionsElement.innerHTML = "";

    removeGeneratedContent();

    // Return to the homepage
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ==========================================
// 10. DISPLAY ERRORS
// ==========================================

function showError(message) {

    console.error("Fix It First:", message);

    diagnosisSection.hidden = false;
    solutionSection.hidden = true;

    questionElement.textContent = "Something went wrong.";

    optionsElement.innerHTML = "";

    const errorMessage = document.createElement("p");

    errorMessage.textContent = message;

    optionsElement.appendChild(errorMessage);

}

