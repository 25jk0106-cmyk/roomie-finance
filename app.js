// ==========================================
// ROOMIE FINANCE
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
    appId: "1:999629274877:web:f0c73a971880c152f10894"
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


// ==========================================
// SELECT PERSON
// ==========================================

window.selectPerson = function(person) {

    selectedPerson = person;

    document.getElementById("selectedPerson").textContent =
        "Selected: " + person;

    document.getElementById("person1Btn").classList.remove("selected");
    document.getElementById("person2Btn").classList.remove("selected");

    if (person === "Person 1") {
        document.getElementById("person1Btn").classList.add("selected");
    }

    if (person === "Person 2") {
        document.getElementById("person2Btn").classList.add("selected");
    }
};


// ==========================================
// ADD EXPENSE
// ==========================================

document.getElementById("expenseForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        if (selectedPerson === "") {
            alert("Please select Person 1 or Person 2 first.");
            return;
        }

        const description =
            document.getElementById("description").value.trim();

        const amount =
            Number(document.getElementById("amount").value);

        if (description === "" || amount <= 0) {
            alert("Please enter a valid expense.");
            return;
        }

        try {

            await addDoc(collection(db, "expenses"), {

                person: selectedPerson,

                description: description,

                amount: amount,

                date: new Date().toISOString()

            });

            document.getElementById("description").value = "";
            document.getElementById("amount").value = "";

        }

        catch (error) {

            console.error("Firebase error:", error);

            alert(
                "Could not add the expense.\n\n" +
                error.message
            );

        }

    }
);


// ==========================================
// LOAD EXPENSES IN REAL TIME
// ==========================================

onSnapshot(
    collection(db, "expenses"),

    function(snapshot) {

        const expenseList =
            document.getElementById("expenseList");

        expenseList.innerHTML = "";

        let person1Total = 0;
        let person2Total = 0;

        const expenses = [];

        snapshot.forEach(function(documentSnapshot) {

            const data = documentSnapshot.data();

            expenses.push({
                id: documentSnapshot.id,
                ...data
            });

        });


        if (expenses.length === 0) {

            expenseList.innerHTML =
                '<p class="empty">No expenses yet.</p>';

        }


        // Newest first

        expenses.sort(function(a, b) {

            return new Date(b.date) - new Date(a.date);

        });


        // Display expenses

        expenses.forEach(function(expense) {

            const amount = Number(expense.amount) || 0;


            if (expense.person === "Person 1") {
                person1Total += amount;
            }

            if (expense.person === "Person 2") {
                person2Total += amount;
            }


            const expenseElement =
                document.createElement("div");

            expenseElement.className = "expense";


            const date =
                new Date(expense.date);

            const formattedDate =
                date.toLocaleDateString();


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


            expenseList.appendChild(expenseElement);

        });


        updateSummary(
            person1Total,
            person2Total
        );

    },

    function(error) {

        console.error("Firestore error:", error);

        document.getElementById("expenseList").innerHTML =
            "<p class='empty'>Could not load expenses.</p>";

    }
);


// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary(person1, person2) {

    const total =
        person1 + person2;


    document.getElementById("person1Total").textContent =
        "¥" + person1.toLocaleString();


    document.getElementById("person2Total").textContent =
        "¥" + person2.toLocaleString();


    document.getElementById("totalAmount").textContent =
        "¥" + total.toLocaleString();


    const balanceMessage =
        document.getElementById("balanceMessage");


    if (total === 0) {

        balanceMessage.textContent =
            "No expenses yet.";

        return;

    }


    const eachPersonShouldPay =
        total / 2;


    const difference =
        person1 - eachPersonShouldPay;


    if (Math.abs(difference) < 1) {

        balanceMessage.textContent =
            "Everything is balanced! 🎉";

        return;

    }


    if (difference > 0) {

        balanceMessage.textContent =
            "Person 2 should pay Person 1 ¥" +
            Math.round(difference).toLocaleString();

    }

    else {

        balanceMessage.textContent =
            "Person 1 should pay Person 2 ¥" +
            Math.round(Math.abs(difference)).toLocaleString();

    }

}


// ==========================================
// DELETE ONE EXPENSE
// ==========================================

window.deleteExpense = async function(id) {

    if (!confirm("Delete this expense?")) {
        return;
    }


    try {

        await deleteDoc(
            doc(db, "expenses", id)
        );

    }

    catch (error) {

        console.error(error);

        alert(
            "Could not delete the expense.\n\n" +
            error.message
        );

    }

};


// ==========================================
// DELETE ALL EXPENSES
// ==========================================

window.deleteAllExpenses = async function() {

    if (!confirm("Are you sure you want to delete ALL expenses?")) {
        return;
    }


    try {

        const snapshot =
            await getDocs(
                collection(db, "expenses")
            );


        const batch =
            writeBatch(db);


        snapshot.forEach(function(documentSnapshot) {

            batch.delete(
                doc(db, "expenses", documentSnapshot.id)
            );

        });


        await batch.commit();

    }

    catch (error) {

        console.error(error);

        alert(
            "Could not delete all expenses.\n\n" +
            error.message
        );

    }

};


// ==========================================
// SECURITY
// ==========================================

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}