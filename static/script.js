let currentCategory = "";
let currentStepId = "";

// Start a troubleshooting session
async function startDiagnosis(category) {
    currentCategory = category;

    try {
        const response = await fetch(`/api/start/${category}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Could not start diagnosis.");
        }

        // Hide the homepage and category cards
        document.querySelector(".hero").hidden = true;
        document.querySelector("#categories").hidden = true;

        document.querySelector("#solution").hidden = true;
        document.querySelector("#diagnosis").hidden = false;
        document.querySelector("#restart").hidden = false;

        currentStepId = data.step_id;

        displayNode(data.node);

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

        displayNode(data.node);

    } catch (error) {
        alert(error.message);
    }
}


// Continue after viewing a suggested solution
async function continueDiagnosis() {
    await submitAnswer("continue");
}
