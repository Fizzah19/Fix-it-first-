let currentCategory = "";
let currentStepId = "";

// Stores previously visited questions and solutions
let history = [];


// Start a troubleshooting session
async function startDiagnosis(category) {
    currentCategory = category;

    try {
        const response = await fetch(`/api/start/${category}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not start diagnosis.");
        }

        // Clear history when starting a new session
        history = [];

        // Hide homepage and category cards
        document.querySelector(".hero").hidden = true;
        document.querySelector("#categories").hidden = true;

        // Show troubleshooting controls
        document.querySelector("#diagnosis-controls").hidden = false;

        document.querySelector("#solution").hidden = true;
        document.querySelector("#diagnosis").hidden = false;

        currentStepId = data.step_id;

        // Save the first step
        history.push({
            stepId: currentStepId,
            node: data.node
        });

        displayNode(data.node);
        updateBackButton();

    } catch (error) {
        alert(error.message);
    }
}


// Display a question or solution
function displayNode(node) {

    const diagnosis = document.getElementById("diagnosis");
    const solution = document.getElementById("solution");

    const continueButton = document.getElementById("continue-button");

    if (node.type === "question") {

        solution.hidden = true;
        diagnosis.hidden = false;

        document.getElementById("question").textContent =
            node.question;

        const options = document.getElementById("options");
        options.innerHTML = "";

        node.options.forEach(option => {

            const button = document.createElement("button");

            button.textContent = option.label;

            button.onclick = () => submitAnswer(option.value);

            options.appendChild(button);
        });

    } else if (node.type === "solution") {

        diagnosis.hidden = true;
        solution.hidden = false;

        document.getElementById("solution-title").textContent =
            node.title;

        const instructions = document.getElementById("instructions");
        instructions.innerHTML = "";

        if (node.cause) {
            const cause = document.createElement("p");
            cause.textContent = node.cause;
            instructions.appendChild(cause);
        }

        node.instructions.forEach(instruction => {

            const item = document.createElement("li");
            item.textContent = instruction;

            instructions.appendChild(item);
        });

        if (node.message) {
            const message = document.createElement("p");
            message.textContent = node.message;
            instructions.appendChild(message);
        }

        // Intermediate solutions lead to a verification question.
        // Final solutions have a status and do not need Continue.
        if (continueButton) {
            continueButton.hidden = Boolean(node.status);
        }
    }
}


// Update whether the Back button is enabled
function updateBackButton() {
    const backButton = document.getElementById("back-button");

    backButton.disabled = history.length <= 1;
}


// Submit the user's answer
async function submitAnswer(answer) {

    try {
        const response = await fetch("/api/next", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                category: currentCategory,
                step_id: currentStepId,
                answer: answer
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not load the next step.");
        }

        currentStepId = data.step_id;

        // Save the new question or solution in history
        history.push({
            stepId: currentStepId,
            node: data.node
        });

        displayNode(data.node);
        updateBackButton();

    } catch (error) {
        alert(error.message);
    }
}


// Go back to the previous question or solution
function goBack() {

    // Do nothing if already at the first step
    if (history.length <= 1) {
        return;
    }

    // Remove the current step
    history.pop();

    // Get the previous step
    const previousStep = history[history.length - 1];

    currentStepId = previousStep.stepId;

    // Display the previous step without calling the API
    displayNode(previousStep.node);

    updateBackButton();
}


// Restart the current troubleshooting category
async function restartDiagnosis() {

    if (!currentCategory) {
        return;
    }

    // Start the same category again
    await startDiagnosis(currentCategory);
}


// Continue after viewing a suggested solution
async function continueDiagnosis() {
    await submitAnswer("continue");
}

// Return to the homepage
function showHome() {

    // Show homepage and categories
    document.querySelector(".hero").hidden = false;
    document.querySelector("#categories").hidden = false;

    // Hide troubleshooting sections
    document.querySelector("#diagnosis").hidden = true;
    document.querySelector("#solution").hidden = true;
    document.querySelector("#diagnosis-controls").hidden = true;

    // Clear the current troubleshooting session
    history = [];
    currentCategory = "";
    currentStepId = "";

    // Scroll to the top
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Go directly to problem categories
function showProblems() {

    const hero = document.querySelector(".hero");
    const categories = document.getElementById("categories");
    const diagnosis = document.getElementById("diagnosis");
    const solution = document.getElementById("solution");
    const controls = document.getElementById("diagnosis-controls");

    // Check that the categories section exists
    if (!categories) {
        console.error("Categories section was not found!");
        return;
    }

    // Hide homepage
    hero.hidden = true;

    // Show categories
    categories.hidden = false;
    categories.style.display = "block";

    // Hide troubleshooting screens
    diagnosis.hidden = true;
    solution.hidden = true;
    controls.hidden = true;

    // Clear the previous troubleshooting session
    history = [];
    currentCategory = "";
    currentStepId = "";

    // Scroll to the categories after they become visible
    setTimeout(() => {
        categories.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }, 100);
}
