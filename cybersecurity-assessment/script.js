
const securityQuestions = [
    {
        question: "Does your business use strong passwords?",
        recommendation: "Introduce strong passwords and a password policy."
    },
    {
        question: "Is two-factor authentication (2FA) enabled?",
        recommendation: "Enable two-factor authentication on important accounts."
    },
    {
        question: "Is antivirus or endpoint protection installed?",
        recommendation: "Install and maintain trusted endpoint protection."
    },
    {
        question: "Are operating systems and software updated regularly?",
        recommendation: "Enable automatic updates and patch systems regularly."
    },
    {
        question: "Is your Wi-Fi network protected with strong encryption?",
        recommendation: "Secure Wi-Fi using WPA2 or WPA3 and a strong password."
    },
    {
        question: "Are business data backups performed regularly?",
        recommendation: "Create regular backups and test data restoration."
    },
    {
        question: "Do employees receive cybersecurity awareness training?",
        recommendation: "Provide regular cybersecurity awareness training."
    },
    {
        question: "Is access to sensitive information restricted?",
        recommendation: "Apply role-based access and least-privilege permissions."
    },
    {
        question: "Is a firewall configured on your network?",
        recommendation: "Configure and maintain an appropriate firewall."
    },
    {
        question: "Is there an incident response plan?",
        recommendation: "Develop and test a cybersecurity incident response plan."
    }
];

const checklist = document.getElementById("checklist");

securityQuestions.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "check-item";

    const question = document.createElement("p");
    question.textContent = `${index + 1}. ${item.question}`;

    const select = document.createElement("select");
    select.id = `question${index}`;
    select.required = true;

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose";
    placeholder.disabled = true;
    placeholder.selected = true;

    const yes = document.createElement("option");
    yes.value = "yes";
    yes.textContent = "Yes";

    const no = document.createElement("option");
    no.value = "no";
    no.textContent = "No";

    select.append(placeholder, yes, no);
    div.append(question, select);
    checklist.appendChild(div);
});

document.getElementById("assessmentDate").value =
    new Date().toISOString().split("T")[0];

document.getElementById("assessmentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const businessName = document.getElementById("businessName").value.trim();
    const industry = document.getElementById("industry").value;
    const assessor = document.getElementById("assessor").value.trim();
    const date = document.getElementById("assessmentDate").value;

    const answers = securityQuestions.map((item, index) => {
        return document.getElementById(`question${index}`).value;
    });

    if (answers.some(answer => answer === "")) {
        alert("Please answer every security checklist question.");
        return;
    }

    const failed = answers.filter(answer => answer === "no").length;
    const score = Math.round((failed / securityQuestions.length) * 100);

    let riskLevel;

    if (score <= 20) {
        riskLevel = "Low";
    } else if (score <= 40) {
        riskLevel = "Medium";
    } else if (score <= 70) {
        riskLevel = "High";
    } else {
        riskLevel = "Critical";
    }

    const recommendations = securityQuestions
        .filter((item, index) => answers[index] === "no")
        .map(item => item.recommendation);

    const report = document.getElementById("reportContent");

    report.innerHTML = `
        <div class="report-header">
            <h3>${escapeHTML(businessName)}</h3>
            <p><strong>Industry:</strong> ${escapeHTML(industry)}</p>
            <p><strong>Assessed by:</strong> ${escapeHTML(assessor)}</p>
            <p><strong>Date:</strong> ${escapeHTML(date)}</p>
        </div>

        <div class="risk-summary">
            <h3>Risk Score: ${score}%</h3>
            <h3>Risk Level: ${riskLevel}</h3>

            <div class="risk-bar" role="progressbar"
                 aria-valuenow="${score}" aria-valuemin="0"
                 aria-valuemax="100" aria-label="Risk score">
                <div class="risk-fill" style="width: ${score}%"></div>
            </div>

            <div class="report-stats">
                <div class="report-stat">
                    <strong>${securityQuestions.length - failed}</strong>
                    <span>Controls passed</span>
                </div>
                <div class="report-stat">
                    <strong>${failed}</strong>
                    <span>Controls needing attention</span>
                </div>
            </div>
        </div>

        <h3>Security Recommendations</h3>
        ${
            recommendations.length
            ? `<ul>${recommendations.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`
            : "<p>No gaps were identified in this basic checklist. Continue reviewing your security controls regularly.</p>"
        }

        <h3>Assessment Conclusion</h3>
        <p>This preliminary assessment identified a ${riskLevel.toLowerCase()} level of potential security risk based on the checklist responses. Address the identified gaps and conduct further technical reviews where necessary.</p>

        <p class="disclaimer">Disclaimer: This is a preliminary self-assessment based on user-provided answers. It does not verify actual security configurations or replace a professional cybersecurity audit or penetration test.</p>
    `;

    document.getElementById("results").classList.remove("hidden");
    document.getElementById("results").scrollIntoView({ behavior: "smooth" });
});

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

document.getElementById("printBtn").addEventListener("click", function() {
    window.print();
});
