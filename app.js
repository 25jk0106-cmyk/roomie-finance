// ==========================================
// ROOMIE FINANCE
// Monthly Expense Tracker
// ==========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    deleteDoc,
    doc,
    getDocs,
    writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ==========================================
// FIREBASE CONFIG
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyCFeZP0_nqzqiL98_z8meKvIpYWPodYuBI",
    authDomain: "roomie-finance-7d553.firebaseapp.com",
    projectId: "roomie-finance-7d553",
    storageBucket: "roomie-finance-7d553.firebasestorage.app",
    messagingSenderId: "999629274877",
    appId: "1:999629274877:web:f0c73a971880c152f10894",
    measurementId: "G-NYTLVJG4GY"
};


// ==========================================
// START FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// ==========================================
// VARIABLES
// ==========================================

let selectedPerson = "";

let selectedMonth = getCurrentMonth();

let allExpenses = [];


// ==========================================
// GET CURRENT MONTH
// Example: 2026-08
// ==========================================

function getCurrentMonth() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}


// ==========================================
// FORMAT MONTH
// Example: 2026-08 → August 2026
// ==========================================

function formatMonth(monthString) {

    const [year, month] = monthString.split("-");

    const date = new Date(
        Number(year),
        Number(month) - 1,
        1
    );

    return date.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric"
    });
}


// ==========================================
// FORMAT DATE + TIME
// ==========================================

function formatDateTime(dateValue) {

    const date = new Date(dateValue);

    return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}


// ==========================================
// SELECT PERSON
// ==========================================

window.selectPerson = function(person) {

    selectedPerson = person;

    document.getElementById("selectedPerson").textContent =
        "Selected: " + person;

    document
        .getElementById("person1Btn")
        .classList.remove("selected");

    document
        .getElementById("person2Btn")
        .classList.remove("selected");


    if (person === "Person 1") {

        document
            .getElementById("person1Btn")
            .classList.add("selected");

    }


    if (person === "Person 2") {

        document
            .getElementById("person2Btn")
            .classList.add("selected");

    }

};


// ==========================================
// ADD EXPENSE
// ==========================================

document
    .getElementById("expenseForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();


        // Check person

        if (selectedPerson === "") {

            alert(
                "Please select Person 1 or Person 2 first."
            );

            return;

        }


        // Get description

        const description =
            document
                .getElementById("description")
                .value
                .trim();


        // Get amount

        const amount =
            Number(
                document
                    .getElementById("amount")
                    .value
            );


        // Validate

        if (
            description === "" ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {

            alert(
                "Please enter a valid expense."
            );

            return;

        }


        try {

            // Current real date and time

            const now = new Date();

            const date =
                now.toISOString();


            // Current month

            const month =
                getCurrentMonth();


            // Save to Firebase

            await addDoc(
                collection(db, "expenses"),
                {

                    person: selectedPerson,

                    description: description,

                    amount: amount,

                    date: date,

                    month: month

                }
            );


            // Clear form

            document
                .getElementById("description")
                .value = "";

            document
                .getElementById("amount")
                .value = "";


            alert(
                "Expense added successfully! 🎉"
            );

        }

        catch (error) {

            console.error(
                "Error adding expense:",
                error
            );

            alert(
                "Could not add the expense."
            );

        }

    });


// ==========================================
// LOAD EXPENSES FROM FIREBASE
// ==========================================

onSnapshot(
    collection(db, "expenses"),

    function(snapshot) {

        allExpenses = [];


        snapshot.forEach(function(documentSnapshot) {

            const data =
                documentSnapshot.data();


            allExpenses.push({

                id: documentSnapshot.id,

                ...data

            });

        });


        // Sort newest first

        allExpenses.sort(function(a, b) {

            return new Date(b.date) -
                   new Date(a.date);

        });


        // Create month selector

        createMonthSelector();


        // Display selected month

        displaySelectedMonth();

    },

    function(error) {

        console.error(
            "Error loading expenses:",
            error
        );

        alert(
            "Could not load expenses."
        );

    }
);


// ==========================================
// CREATE MONTH SELECTOR
// ==========================================

function createMonthSelector() {

    const expenseSection =
        document.getElementById("expenseList");


    // Find existing selector

    let selector =
        document.getElementById("monthSelector");


    if (!selector) {

        selector =
            document.createElement("select");

        selector.id =
            "monthSelector";


        selector.style.width =
            "100%";

        selector.style.padding =
            "12px";

        selector.style.marginBottom =
            "15px";

        selector.style.borderRadius =
            "9px";

        selector.style.border =
            "1px solid #ccc";

        selector.style.fontSize =
            "16px";


        // Put selector before expenses

        expenseSection.parentNode.insertBefore(
            selector,
            expenseSection
        );


        selector.addEventListener(
            "change",
            function() {

                selectedMonth =
                    this.value;

                displaySelectedMonth();

            }
        );

    }


    // Get all available months

    const months =
        new Set();


    allExpenses.forEach(function(expense) {

        if (expense.month) {

            months.add(expense.month);

        }

        else if (expense.date) {

            const date =
                new Date(expense.date);

            const year =
                date.getFullYear();

            const month =
                String(
                    date.getMonth() + 1
                ).padStart(2, "0");

            months.add(
                `${year}-${month}`
            );

        }

    });


    // Always include current month

    months.add(
        getCurrentMonth()
    );


    // Sort newest month first

    const sortedMonths =
        Array.from(months).sort().reverse();


    selector.innerHTML = "";


    sortedMonths.forEach(function(month) {

        const option =
            document.createElement("option");


        option.value =
            month;


        option.textContent =
            formatMonth(month);


        if (month === selectedMonth) {

            option.selected = true;

        }


        selector.appendChild(option);

    });


    // If selected month disappeared

    if (
        !months.has(selectedMonth) &&
        sortedMonths.length > 0
    ) {

        selectedMonth =
            sortedMonths[0];

        selector.value =
            selectedMonth;

    }

}


// ==========================================
// DISPLAY SELECTED MONTH
// ==========================================

function displaySelectedMonth() {

    const expenseList =
        document.getElementById("expenseList");


    expenseList.innerHTML = "";


    // Filter expenses for selected month

    const monthlyExpenses =
        allExpenses.filter(function(expense) {

            let expenseMonth =
                expense.month;


            // Support old expenses
            // that don't have "month"

            if (!expenseMonth && expense.date) {

                const date =
                    new Date(expense.date);

                const year =
                    date.getFullYear();

                const month =
                    String(
                        date.getMonth() + 1
                    ).padStart(2, "0");

                expenseMonth =
                    `${year}-${month}`;

            }


            return expenseMonth === selectedMonth;

        });


    // Totals

    let person1Total = 0;

    let person2Total = 0;


    // No expenses

    if (monthlyExpenses.length === 0) {

        expenseList.innerHTML =
            `<p class="empty">
                No expenses for ${formatMonth(selectedMonth)}.
            </p>`;


        updateSummary(
            0,
            0
        );


        return;

    }


    // Display expenses

    monthlyExpenses.forEach(function(expense) {

        const amount =
            Number(expense.amount) || 0;


        if (
            expense.person === "Person 1"
        ) {

            person1Total += amount;

        }


        if (
            expense.person === "Person 2"
        ) {

            person2Total += amount;

        }


        const expenseElement =
            document.createElement("div");


        expenseElement.className =
            "expense";


        const formattedDate =
            formatDateTime(
                expense.date
            );


        expenseElement.innerHTML = `

            <div class="expense-top">

                <span class="expense-description">
                    ${escapeHTML(expense.description)}
                </span>

                <span class="expense-amount">
                    ¥${amount.toLocaleString()}
                </span>

            </div>


            <div class="expense-bottom">

                <span>
                    ${escapeHTML(expense.person)}
                    ·
                    ${formattedDate}
                </span>


                <button
                    class="delete-btn"
                    onclick="deleteExpense('${expense.id}')"
                >
                    Delete
                </button>

            </div>

        `;


        expenseList.appendChild(
            expenseElement
        );

    });


    // Update totals

    updateSummary(
        person1Total,
        person2Total
    );

}


// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary(
    person1,
    person2
) {

    const total =
        person1 + person2;


    document
        .getElementById("person1Total")
        .textContent =
        "¥" +
        person1.toLocaleString();


    document
        .getElementById("person2Total")
        .textContent =
        "¥" +
        person2.toLocaleString();


    document
        .getElementById("totalAmount")
        .textContent =
        "¥" +
        total.toLocaleString();


    const balanceMessage =
        document.getElementById(
            "balanceMessage"
        );


    // No expenses

    if (total === 0) {

        balanceMessage.textContent =
            "No expenses yet.";

        return;

    }


    // Each person should pay half

    const eachPersonShouldPay =
        total / 2;


    const difference =
        person1 -
        eachPersonShouldPay;


    // Balanced

    if (
        Math.abs(difference) < 1
    ) {

        balanceMessage.textContent =
            "Everything is balanced! 🎉";

        return;

    }


    // Person 1 paid more

    if (difference > 0) {

        balanceMessage.textContent =
            "Person 2 should pay Person 1 ¥" +
            Math.round(
                difference
            ).toLocaleString();

    }

    // Person 2 paid more

    else {

        balanceMessage.textContent =
            "Person 1 should pay Person 2 ¥" +
            Math.round(
                Math.abs(difference)
            ).toLocaleString();

    }

}


// ==========================================
// DELETE ONE EXPENSE
// ==========================================

window.deleteExpense =
    async function(id) {

        const confirmDelete =
            confirm(
                "Delete this expense?"
            );


        if (!confirmDelete) {

            return;

        }


        try {

            await deleteDoc(
                doc(
                    db,
                    "expenses",
                    id
                )
            );

        }

        catch (error) {

            console.error(
                "Error deleting expense:",
                error
            );

            alert(
                "Could not delete the expense."
            );

        }

    };


// ==========================================
// DELETE ALL EXPENSES
// ==========================================

window.deleteAllExpenses =
    async function() {

        const confirmDelete =
            confirm(
                "Are you sure you want to delete ALL expenses?"
            );


        if (!confirmDelete) {

            return;

        }


        try {

            const snapshot =
                await getDocs(
                    collection(
                        db,
                        "expenses"
                    )
                );


            const batch =
                writeBatch(db);


            snapshot.forEach(
                function(documentSnapshot) {

                    batch.delete(
                        doc(
                            db,
                            "expenses",
                            documentSnapshot.id
                        )
                    );

                }
            );


            await batch.commit();


            alert(
                "All expenses deleted."
            );

        }

        catch (error) {

            console.error(
                "Error deleting all expenses:",
                error
            );

            alert(
                "Could not delete all expenses."
            );

        }

    };


// ==========================================
// SECURITY
// Prevent HTML injection
// ==========================================

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;

}
