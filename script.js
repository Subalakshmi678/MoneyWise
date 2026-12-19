import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";


// =====================================
// 1. FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
    apiKey:  "AIzaSyB1agvKzSosy5eniR-qQ50eCEbtwIgQ1YY",
    authDomain: "moneywise-de1bc.firebaseapp.com",
    projectId: "moneywise-de1bc",
    storageBucket: "moneywise-de1bc.firebasestorage.app",
    messagingSenderId: "176709498631",
    appId: "1:176709498631:web:3cea894eb1fbb9a8e2f7a2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log("MoneyWise Connected!");


// =====================================
// 2. HTML ELEMENTS
// =====================================

const nameInput = document.getElementById("userName");
const emailInput = document.getElementById("userEmail");
const passwordInput = document.getElementById("userPassword");

const signupBtn = document.getElementById("signupBtn");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const authMessage = document.getElementById("authMessage");
const userSection = document.getElementById("userSection");
const welcomeMessage = document.getElementById("welcomeMessage");

const dashboard = document.getElementById("dashboard");

const incomeDisplay = document.getElementById("totalIncome");
const expenseDisplay = document.getElementById("totalExpenses");
const balanceDisplay = document.getElementById("availableBalance");

const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const transactionAmount = document.getElementById("transactionAmount");
const transactionCategory = document.getElementById("transactionCategory");
const transactionDescription = document.getElementById("transactionDescription");
const transactionDate = document.getElementById("transactionDate");

const transactionList = document.getElementById("transactionList");
const dashboardTransactions = document.getElementById("dashboardTransactions");
const transactionMessage = document.getElementById("transactionMessage");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");
const navLoginBtn = document.getElementById("navLoginBtn");


// =====================================
// 3. PAGE NAVIGATION
// =====================================

function showPage(pageName) {

    const pages = document.querySelectorAll(".page");
    const navButtons = document.querySelectorAll(".nav-link");

    let targetPage = document.getElementById(pageName);

    if (!targetPage) {
        targetPage = document.getElementById("home");
        pageName = "home";
    }

    // Hide all pages
    pages.forEach(page => {
        page.classList.remove("active");
    });

    // Show selected page
    targetPage.classList.add("active");

    // Update navigation
    navButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    // Close mobile menu
    navLinks?.classList.remove("open");

    // Scroll to top
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Navbar buttons
document.querySelectorAll("[data-page]").forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.page;

        if (page === "dashboard" && !auth.currentUser) {
            showPage("account");
            showMessage("Please login to access your dashboard.");
            return;
        }

        if (page === "transactions" && !auth.currentUser) {
            showPage("account");
            showMessage("Please login to manage transactions.");
            return;
        }

        showPage(page);
    });

});


// Feature buttons and hero buttons
document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {

        const page = button.dataset.go;

        if (
            (page === "dashboard" || page === "transactions")
            && !auth.currentUser
        ) {
            showPage("account");
            showMessage("Please login first.");
            return;
        }

        showPage(page);
    });

});


// Get Started button
navLoginBtn?.addEventListener("click", () => {

    if (auth.currentUser) {
        showPage("dashboard");
    } else {
        showPage("account");
    }

});


// Mobile menu
menuToggle?.addEventListener("click", () => {

    navLinks?.classList.toggle("open");

});


// =====================================
// 4. MESSAGE FUNCTIONS
// =====================================

function showMessage(message, error = false) {

    if (!authMessage) return;

    authMessage.textContent = message;

    authMessage.style.color = error
        ? "#d93025"
        : "#5636b5";
}


function showTransactionMessage(message, error = false) {

    if (!transactionMessage) return;

    transactionMessage.textContent = message;

    transactionMessage.style.color = error
        ? "#d93025"
        : "#159b69";
}


// =====================================
// 5. CURRENCY FORMAT
// =====================================

function formatMoney(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);

}


// =====================================
// 6. SIGNUP
// =====================================

signupBtn?.addEventListener("click", async () => {

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!name || !email || !password) {

        showMessage("Please fill all the fields.", true);
        return;

    }

    if (password.length < 6) {

        showMessage("Password must contain at least 6 characters.", true);
        return;

    }

    signupBtn.disabled = true;

    showMessage("Creating your account...");

    try {

        const result = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await setDoc(doc(db, "users", result.user.uid), {
            name: name,
            createdAt: serverTimestamp()
        });

        showMessage("Account created successfully!");

        nameInput.value = "";
        emailInput.value = "";
        passwordInput.value = "";

        showPage("dashboard");

    } catch (error) {

        console.error("Signup error:", error);

        const errors = {
            "auth/email-already-in-use":
                "Email already registered. Please login.",

            "auth/invalid-email":
                "Enter a valid email address.",

            "auth/weak-password":
                "Choose a stronger password.",

            "auth/operation-not-allowed":
                "Enable Email/Password in Firebase."
        };

        showMessage(
            errors[error.code] || "Signup failed. Please try again.",
            true
        );

    } finally {

        signupBtn.disabled = false;

    }

});


// =====================================
// 7. LOGIN
// =====================================

loginBtn?.addEventListener("click", async () => {

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {

        showMessage("Enter your email and password.", true);
        return;

    }

    loginBtn.disabled = true;

    showMessage("Logging in...");

    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        passwordInput.value = "";

        showMessage("Login successful!");

        showPage("dashboard");

    } catch (error) {

        console.error("Login error:", error);

        showMessage(
            "Incorrect email or password. Please try again.",
            true
        );

    } finally {

        loginBtn.disabled = false;

    }

});


// =====================================
// 8. LOGOUT
// =====================================

logoutBtn?.addEventListener("click", async () => {

    try {

        await signOut(auth);

        showMessage("Logged out successfully!");

        showPage("home");

    } catch (error) {

        console.error(error);

        showMessage("Logout failed.", true);

    }

});


// =====================================
// 9. CURRENT USER
// =====================================

let currentUser = null;
let unsubscribeTransactions = null;


// =====================================
// 10. ADD TRANSACTION
// =====================================

transactionForm?.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentUser) {

        showTransactionMessage("Please login first.", true);
        return;

    }

    const type = transactionType.value;
    const amount = Number(transactionAmount.value);
    const category = transactionCategory.value.trim();
    const description = transactionDescription.value.trim();
    const date = transactionDate.value;

    if (!["income", "expense"].includes(type)) {

        showTransactionMessage("Choose a valid transaction type.", true);
        return;

    }

    if (!Number.isFinite(amount) || amount <= 0) {

        showTransactionMessage("Enter a valid amount.", true);
        return;

    }

    if (!category || !date) {

        showTransactionMessage("Complete all required fields.", true);
        return;

    }

    const addButton = document.getElementById("addTransactionBtn");

    if (addButton) addButton.disabled = true;

    showTransactionMessage("Saving transaction...");

    try {

        const transactionsRef = collection(
            db,
            "users",
            currentUser.uid,
            "transactions"
        );

        await addDoc(transactionsRef, {

            type: type,
            amount: amount,
            category: category,
            description: description,
            date: date,
            createdAt: serverTimestamp()

        });

        transactionForm.reset();

        showTransactionMessage("Transaction saved successfully!");

    } catch (error) {

        console.error("Transaction error:", error);

        showTransactionMessage(
            "Could not save. Check Firestore security rules.",
            true
        );

    } finally {

        if (addButton) addButton.disabled = false;

    }

});


// =====================================
// 11. UPDATE DASHBOARD
// =====================================

function updateDashboard(transactions) {

    let income = 0;
    let expenses = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {

            income += Number(transaction.amount);

        } else if (transaction.type === "expense") {

            expenses += Number(transaction.amount);

        }

    });

    const balance = income - expenses;

    if (incomeDisplay) {
        incomeDisplay.textContent = formatMoney(income);
    }

    if (expenseDisplay) {
        expenseDisplay.textContent = formatMoney(expenses);
    }

    if (balanceDisplay) {
        balanceDisplay.textContent = formatMoney(balance);
    }

}


// =====================================
// 12. DISPLAY TRANSACTIONS
// =====================================

function createTransactionItem(transaction) {

    const item = document.createElement("div");

    item.className = "transaction-item";

    const details = document.createElement("div");

    const title = document.createElement("h4");

    title.textContent = transaction.category;

    const description = document.createElement("p");

    description.textContent =
        `${transaction.description || "No description"} • ${transaction.date}`;

    details.append(title, description);

    const amount = document.createElement("strong");

    amount.textContent =
        `${transaction.type === "income" ? "+" : "-"}${formatMoney(transaction.amount)}`;

    amount.style.color =
        transaction.type === "income" ? "#159b69" : "#e05265";

    const actions = document.createElement("div");

    const editButton = document.createElement("button");

    editButton.textContent = "Edit";
    editButton.type = "button";

    editButton.addEventListener("click", () => {

        editTransaction(transaction.id, transaction);

    });

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {

        deleteTransaction(transaction.id);

    });

    actions.append(editButton, deleteButton);

    item.append(details, amount, actions);

    return item;

}


function displayTransactions(transactions) {

    if (!transactionList) return;

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-state";

        empty.textContent = "No transactions yet. Add your first transaction!";

        transactionList.appendChild(empty);

        return;

    }

    transactions.forEach(transaction => {

        transactionList.appendChild(
            createTransactionItem(transaction)
        );

    });

}


// Dashboard recent transactions
function displayDashboardTransactions(transactions) {

    if (!dashboardTransactions) return;

    dashboardTransactions.innerHTML = "";

    if (transactions.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-state";

        empty.textContent = "No recent transactions yet.";

        dashboardTransactions.appendChild(empty);

        return;

    }

    transactions.slice(0, 5).forEach(transaction => {

        dashboardTransactions.appendChild(
            createTransactionItem(transaction)
        );

    });

}


// =====================================
// 13. EDIT TRANSACTION
// =====================================

async function editTransaction(id, transaction) {

    if (!currentUser) return;

    const newAmount = prompt(
        "Enter new amount:",
        transaction.amount
    );

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!Number.isFinite(amount) || amount <= 0) {

        alert("Enter a valid positive amount.");
        return;

    }

    const newCategory = prompt(
        "Enter category:",
        transaction.category
    );

    if (newCategory === null) return;

    if (!newCategory.trim()) {

        alert("Category cannot be empty.");
        return;

    }

    try {

        await updateDoc(
            doc(db, "users", currentUser.uid, "transactions", id),
            {
                amount: amount,
                category: newCategory.trim()
            }
        );

        showTransactionMessage("Transaction updated successfully!");

    } catch (error) {

        console.error(error);

        showTransactionMessage("Unable to update transaction.", true);

    }

}


// =====================================
// 14. DELETE TRANSACTION
// =====================================

async function deleteTransaction(id) {

    if (!currentUser) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    try {

        await deleteDoc(
            doc(db, "users", currentUser.uid, "transactions", id)
        );

        showTransactionMessage("Transaction deleted successfully!");

    } catch (error) {

        console.error(error);

        showTransactionMessage("Unable to delete transaction.", true);

    }

}


// =====================================
// 15. LOAD FIREBASE TRANSACTIONS
// =====================================

function loadTransactions(user) {

    if (unsubscribeTransactions) {

        unsubscribeTransactions();

        unsubscribeTransactions = null;

    }

    const transactionsRef = collection(
        db,
        "users",
        user.uid,
        "transactions"
    );

    const transactionsQuery = query(
        transactionsRef,
        orderBy("createdAt", "desc")
    );

    unsubscribeTransactions = onSnapshot(

        transactionsQuery,

        (snapshot) => {

            const transactions = snapshot.docs.map(item => ({

                id: item.id,
                ...item.data()

            }));

            updateDashboard(transactions);

            displayTransactions(transactions);

            displayDashboardTransactions(transactions);

            updateMoneyWiseCharts(transactions);

            updateRewards(transactions);

        },

        (error) => {

            console.error("Transaction loading error:", error);

            showTransactionMessage(
                "Unable to load transactions. Check Firestore rules.",
                true
            );

        }

    );

}


// =====================================
// 16. SIMULATOR CHOICES
// =====================================

const simulatorScenarios = [

    {
        title: "Your Monthly Pocket Money",
        description: "Imagine you receive ₹2,000 as monthly pocket money. You want to buy something you like, but you also have other expenses to consider.",
        budget: "₹2,000",

        choices: [
            {
                id: "save",
                title: "Save a portion",
                description: "Keep some money for future needs.",
                score: 15,
                result: "Good thinking!",
                message: "Saving a portion of your pocket money can help you prepare for future needs."
            },
            {
                id: "spend",
                title: "Buy something now",
                description: "Spend on something you want.",
                score: 10,
                result: "Think before spending!",
                message: "Buying something you like can be enjoyable. Remember to consider your other expenses."
            },
            {
                id: "budget",
                title: "Create a budget",
                description: "Divide money between needs and wants.",
                score: 20,
                result: "Smart planning!",
                message: "Creating a budget helps you divide money between needs, wants and savings."
            }
        ]
    },

    {
        title: "A Shopping Decision",
        description: "You have ₹1,000. You need a school notebook, but you also want to buy a game. What will you do?",
        budget: "₹1,000",

        choices: [
            {
                id: "need",
                title: "Buy the notebook first",
                description: "Take care of your important need.",
                score: 20,
                result: "Excellent decision!",
                message: "Taking care of important needs before wants is a smart money habit."
            },
            {
                id: "game",
                title: "Buy the game first",
                description: "Choose something you enjoy.",
                score: 10,
                result: "Think about priorities!",
                message: "Enjoying your money is okay, but remember to take care of important needs first."
            },
            {
                id: "wait",
                title: "Wait and plan",
                description: "Compare prices and plan your spending.",
                score: 15,
                result: "Good planning!",
                message: "Taking time to compare options can help you make a better spending decision."
            }
        ]
    },

    {
        title: "An Unexpected Expense",
        description: "You planned to spend ₹500 this week. Suddenly, you need ₹300 for an important school expense. What will you do?",
        budget: "₹500",

        choices: [
            {
                id: "emergency",
                title: "Use money kept aside",
                description: "Use your planned emergency savings.",
                score: 20,
                result: "Very smart!",
                message: "Keeping some money aside can help you handle unexpected expenses."
            },
            {
                id: "ignore",
                title: "Ignore the expense",
                description: "Continue with your original spending plan.",
                score: 10,
                result: "Reconsider your plan!",
                message: "Important expenses should be included in your budget. Adjusting your plan can help."
            },
            {
                id: "adjust",
                title: "Adjust your budget",
                description: "Reduce optional spending to cover the expense.",
                score: 20,
                result: "Great decision!",
                message: "Adjusting optional spending to cover important expenses is a responsible choice."
            }
        ]
    }

];

let currentScenarioIndex = 0;
let simulatorTotalScore = 0;
let simulatorAnswered = false;

function loadSimulatorScenario() {

    const scenario = simulatorScenarios[currentScenarioIndex];

    simulatorAnswered = false;

    document.getElementById("scenarioNumber").textContent =
        `SCENARIO 0${currentScenarioIndex + 1} OF 03`;

    document.getElementById("scenarioTitle").textContent =
        scenario.title;

    document.getElementById("scenarioDescription").textContent =
        scenario.description;

    document.getElementById("scenarioBudget").textContent =
        scenario.budget;

    const choicesContainer =
        document.getElementById("scenarioChoices");

    choicesContainer.innerHTML = "";

    scenario.choices.forEach((choice, index) => {

        const button = document.createElement("button");

        button.className = "choice-card";
        button.dataset.choice = choice.id;

        const number = document.createElement("span");
        number.textContent = `0${index + 1}`;

        const title = document.createElement("strong");
        title.textContent = choice.title;

        const description = document.createElement("small");
        description.textContent = choice.description;

        button.append(number, title, description);

        button.addEventListener("click", () => {
            showSimulatorResult(choice);
        });

        choicesContainer.appendChild(button);

    });

    document.getElementById("simulatorResult").hidden = true;

    document.getElementById("simulatorNavigation").hidden = true;

}

function showSimulatorResult(choice) {

    if (simulatorAnswered) return;

    simulatorAnswered = true;

    simulatorTotalScore += choice.score;

    const resultBox = document.getElementById("simulatorResult");

    resultBox.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = choice.result;

    const message = document.createElement("p");
    message.textContent = choice.message;

    const score = document.createElement("h3");
    score.textContent = `You earned ${choice.score} points ⭐`;

    resultBox.append(heading, message, score);

    resultBox.hidden = false;

    document.querySelectorAll("#scenarioChoices button").forEach(button => {
        button.disabled = true;
    });

    const navigation =
        document.getElementById("simulatorNavigation");

    navigation.hidden = false;

    const nextButton =
        document.getElementById("nextScenarioBtn");

    if (currentScenarioIndex === simulatorScenarios.length - 1) {

        nextButton.textContent = "View Final Score 🏆";

    } else {

        nextButton.textContent = "Next Scenario →";

    }

}

document.getElementById("nextScenarioBtn").addEventListener("click", () => {

    if (currentScenarioIndex < simulatorScenarios.length - 1) {

        currentScenarioIndex++;

        loadSimulatorScenario();

    } else {

        showFinalSimulatorScore();

    }

});

function showFinalSimulatorScore() {

    const card = document.querySelector("#simulator .simulator-card");

    card.innerHTML = `
        <div class="scenario-label">SIMULATOR COMPLETED</div>

        <h2>Great Job! 🎉</h2>

        <p>You completed all three money-choice scenarios.</p>

        <div class="scenario-budget">
            <span>Your Total Score</span>
            <strong>${simulatorTotalScore} / 60 ⭐</strong>
        </div>

        <p>
            Every money decision is a learning opportunity.
            Keep practising to improve your financial knowledge!
        </p>

        <button id="restartSimulator" class="primary-btn">
            Try Again
        </button>
    `;

    document.getElementById("restartSimulator").addEventListener("click", () => {

        currentScenarioIndex = 0;
        simulatorTotalScore = 0;

        card.innerHTML = `
            <div class="scenario-label" id="scenarioNumber"></div>

            <h2 id="scenarioTitle"></h2>

            <p id="scenarioDescription"></p>

            <div class="scenario-budget">
                <span>Available fictional budget</span>
                <strong id="scenarioBudget"></strong>
            </div>

            <h3>What would you choose?</h3>

            <div class="choice-grid" id="scenarioChoices"></div>

            <div id="simulatorResult" class="simulator-result" hidden></div>

            <div id="simulatorNavigation" hidden>
                <button id="nextScenarioBtn" class="primary-btn">
                    Next Scenario →
                </button>
            </div>
        `;

        loadSimulatorScenario();

        document.getElementById("nextScenarioBtn").addEventListener("click", nextSimulatorScenario);

    });

}

function nextSimulatorScenario() {

    if (currentScenarioIndex < simulatorScenarios.length - 1) {
        currentScenarioIndex++;
        loadSimulatorScenario();
    } else {
        showFinalSimulatorScore();
    }

}

loadSimulatorScenario();

document.getElementById("nextScenarioBtn").addEventListener("click", nextSimulatorScenario);
       

// =====================================
// 17. AUTHENTICATION STATE
// =====================================

onAuthStateChanged(auth, async (user) => {

    currentUser = user;

    if (user) {

        if (userSection) userSection.hidden = false;

        if (dashboard) dashboard.hidden = false;

        try {

            const userDoc = await getDoc(
                doc(db, "users", user.uid)
            );

            if (welcomeMessage) {

                welcomeMessage.textContent = userDoc.exists()
                    ? `Welcome, ${userDoc.data().name}!`
                    : `Welcome, ${user.email}!`;

            }

        } catch (error) {

            console.error("Profile error:", error);

            if (welcomeMessage) {
                welcomeMessage.textContent = `Welcome, ${user.email}!`;
            }

        }

        if (navLoginBtn) {
            navLoginBtn.textContent = "Dashboard";
        }

        loadTransactions(user);

    } else {

        if (unsubscribeTransactions) {

            unsubscribeTransactions();

            unsubscribeTransactions = null;

        }

        if (userSection) userSection.hidden = true;

        if (dashboard) dashboard.hidden = true;

        if (welcomeMessage) welcomeMessage.textContent = "";

        if (navLoginBtn) {
            navLoginBtn.textContent = "Get Started";
        }

        if (transactionList) transactionList.innerHTML = "";

        if (dashboardTransactions) dashboardTransactions.innerHTML = "";

        updateDashboard([]);

    }

});
// ==================================
// MONEYWISE DASHBOARD CHARTS
// ==================================

let incomeExpenseChart = null;
let expenseCategoryChart = null;

function updateMoneyWiseCharts(transactions) {

    if (!Array.isArray(transactions)) return;

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const savings = income - expenses;

    const savingsRate = income > 0
        ? Math.max(0, (savings / income) * 100)
        : 0;

    const savingsAmount = document.getElementById("savingsAmount");
    const savingsRateElement = document.getElementById("savingsRate");
    const savingsProgress = document.getElementById("savingsProgress");

    if (savingsAmount) {
        savingsAmount.textContent =
            "₹" + savings.toLocaleString("en-IN");
    }

    if (savingsRateElement) {
        savingsRateElement.textContent =
            savingsRate.toFixed(1) + "%";
    }

    if (savingsProgress) {
        savingsProgress.style.width =
            Math.min(100, savingsRate) + "%";
    }

    // INCOME VS EXPENSE CHART

    const incomeCanvas =
        document.getElementById("incomeExpenseChart");

    if (incomeCanvas && window.Chart) {

        if (incomeExpenseChart) {
            incomeExpenseChart.destroy();
        }

        incomeExpenseChart = new Chart(incomeCanvas, {
            type: "bar",

            data: {
                labels: ["Income", "Expenses"],

                datasets: [{
                    label: "Amount (₹)",
                    data: [income, expenses],
                    backgroundColor: [
                        "#7452D1",
                        "#F08A9D"
                    ],
                    borderRadius: 10
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // EXPENSE CATEGORY CHART

    const categoryCanvas =
        document.getElementById("expenseCategoryChart");

    if (categoryCanvas && window.Chart) {

        const categoryTotals = {};

        transactions
            .filter(t => t.type === "expense")
            .forEach(t => {

                const category = t.category || "Other";

                categoryTotals[category] =
                    (categoryTotals[category] || 0) +
                    Number(t.amount || 0);

            });

        if (expenseCategoryChart) {
            expenseCategoryChart.destroy();
        }

        expenseCategoryChart = new Chart(categoryCanvas, {

            type: "doughnut",

            data: {
                labels: Object.keys(categoryTotals),

                datasets: [{
                    data: Object.values(categoryTotals),

                    backgroundColor: [
                        "#7452D1",
                        "#A58BEA",
                        "#F08A9D",
                        "#F5C46B",
                        "#65BFA5",
                        "#6AA9E9"
                    ]
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false
            }

        });
    }
}
// ==================================
// MONEYWISE REWARDS SYSTEM
// ==================================

function updateRewards(transactions) {

    if (!Array.isArray(transactions)) return;

    // Earn 10 points for each saved transaction
    const points = transactions.length * 10;

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const savings = income - expenses;

    // Badge conditions
    const smartSaver = savings > 0;
    const budgetMaster = transactions.length >= 5;
    const financialChampion = points >= 100;

    const rewardPoints = document.getElementById("rewardPoints");
    const badgesEarned = document.getElementById("badgesEarned");

    if (rewardPoints) {
        rewardPoints.textContent = points + " ⭐";
    }

    const badges = [
        smartSaver,
        budgetMaster,
        financialChampion
    ];

    if (badgesEarned) {
        badgesEarned.textContent =
            badges.filter(Boolean).length + " 🏅";
    }

    const smartStatus =
        document.getElementById("smartSaverStatus");

    const budgetStatus =
        document.getElementById("budgetMasterStatus");

    const championStatus =
        document.getElementById("financialChampionStatus");

    if (smartStatus) {
        smartStatus.textContent =
            smartSaver ? "🏆 Unlocked" : "🔒 Locked";
    }

    if (budgetStatus) {
        budgetStatus.textContent =
            budgetMaster ? "🏆 Unlocked" : "🔒 Locked";
    }

    if (championStatus) {
        championStatus.textContent =
            financialChampion ? "🏆 Unlocked" : "🔒 Locked";
    }
}


// =====================================
// 18. DEFAULT PAGE
// =====================================

showPage("home");
