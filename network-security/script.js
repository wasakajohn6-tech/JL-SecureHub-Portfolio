
// JL SecureHub Network Security Assessment

document.addEventListener("DOMContentLoaded", function () {

    const questions = [
        "Does your network use a firewall?",
        "Are router administrator passwords changed from defaults?",
        "Is your Wi-Fi protected with WPA2-AES or WPA3?",
        "Is guest Wi-Fi separated from the business network?",
        "Are network devices updated regularly?",
        "Is access restricted to authorized users?",
        "Is remote administration disabled or securely restricted?",
        "Are important network configurations backed up?",
        "Is network activity monitored for suspicious behavior?",
        "Are staff trained to recognize network security threats?"
    ];

    const questionsContainer = document.getElementById("questions");
    const form = document.getElementById("securityForm");
    const results = document.getElementById("results");

    // Display checklist questions
    questions.forEach(function (question, index) {

        const number = index + 1;

        const item = document.createElement("div");
        item.className = "question";

        item.innerHTML = `
            <p>${number}. ${question}</p>
            <label>
                <input type="radio" name="q${number}" value="yes" required>
                Yes
            </label>
            <label>
                <input type="radio" name="q${number}" value="no">
                No
            </label>
        `;

        questionsContainer.appendChild(item);

    });

    // Evaluate security checklist
    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const answers = new FormData(form);
        let yesCount = 0;
        let noCount = 0;
        const recommendations = [];

        questions.forEach(function (question, index) {

            const answer = answers.get("q" + (index + 1));

            if (answer === "yes") {
                yesCount++;
            } else if (answer === "no") {
                noCount++;

                recommendations.push(
                    "Review and improve: " + question
                );
            }

        });

        const total = questions.length;
        const riskPercentage = Math.round((noCount / total) * 100);

        let riskLevel;

        if (riskPercentage <= 20) {
            riskLevel = "Low";
        } else if (riskPercentage <= 40) {
            riskLevel = "Medium";
        } else if (riskPercentage <= 70) {
            riskLevel = "High";
        } else {
            riskLevel = "Critical";
        }

        results.style.display = "block";

        results.innerHTML = `
            <h3>Network Security Assessment Result</h3>
            <p><strong>Security Controls Passed:</strong> ${yesCount} / ${total}</p>
            <p><strong>Security Gaps Identified:</strong> ${noCount} / ${total}</p>
            <p><strong>Risk Score:</strong> ${riskPercentage}%</p>
            <p><strong>Risk Level:</strong> ${riskLevel}</p>

            <h3>Recommended Actions</h3>

            ${
                recommendations.length > 0
                ? "<ul>" + recommendations.map(function (item) {
                    return "<li>" + item + "</li>";
                }).join("") + "</ul>"
                : "<p>No gaps identified in this checklist. Continue regular security reviews.</p>"
            }

            <p><em>This is a preliminary checklist, not a technical network scan or professional audit.</em></p>

            <button type="button" class="btn" id="printReport">
                Print Assessment Report
            </button>
        `;

        document.getElementById("printReport").addEventListener("click", function () {
            window.print();
        });

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    // Automatic copyright year
    document.getElementById("year").textContent =
        new Date().getFullYear();

});
