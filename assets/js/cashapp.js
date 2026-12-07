
import {
  db,
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  query,
  orderBy,
  getUser
} from "./firebase.js";

document.addEventListener("DOMContentLoaded", async () => {
  const totalAmountEl = document.getElementById("total-amount");
  const descriptionEl = document.getElementById("description");
  const amountEl = document.getElementById("amount");
  const dateEl = document.getElementById("date");
  const addButton = document.getElementById("add-button");
  const clearButton = document.getElementById("clear-button");
  const expenseTableBody = document.getElementById("expense-table-body");

  let totalAmount = 0;
  let user;
  let expensesCollection;

  addButton.disabled = true;
  clearButton.disabled = true;

  try {
    user = await getUser();
    expensesCollection = collection(db, "users", user.uid, "expenses");

    await loadExpenses();

    addButton.disabled = false;
    clearButton.disabled = false;
  } catch (error) {
    console.error("Error connecting to Firebase:", error);
    alert("Unable to connect to your account. Please refresh and try again.");
    return;
  }

  function updateTotal() {
    totalAmountEl.textContent = totalAmount.toFixed(2);
  }

  function renderExpense(expense, id) {
    const row = document.createElement("tr");

    const descriptionCell = document.createElement("td");
    descriptionCell.textContent = expense.description;

    const amountCell = document.createElement("td");
    amountCell.textContent = `$${Number(expense.amount).toFixed(2)}`;

    const dateCell = document.createElement("td");
    dateCell.textContent = expense.date;

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";

    deleteButton.addEventListener("click", async () => {
      deleteButton.disabled = true;

      try {
        await deleteDoc(doc(db, "users", user.uid, "expenses", id));
        await loadExpenses();
      } catch (error) {
        console.error("Error deleting expense:", error);
        alert("Could not delete this expense. Please try again.");
        deleteButton.disabled = false;
      }
    });

    actionCell.appendChild(deleteButton);
    row.append(descriptionCell, amountCell, dateCell, actionCell);
    expenseTableBody.appendChild(row);
  }

  async function loadExpenses() {
    const expensesQuery = query(expensesCollection, orderBy("date", "desc"));
    const snapshot = await getDocs(expensesQuery);

    expenseTableBody.innerHTML = "";
    totalAmount = 0;

    snapshot.forEach((expenseDoc) => {
      const expense = expenseDoc.data();
      totalAmount += Number(expense.amount);
      renderExpense(expense, expenseDoc.id);
    });

    updateTotal();
  }

  async function addExpense() {
    const description = descriptionEl.value.trim();
    const amount = Number(amountEl.value);
    const date = dateEl.value;

    if (!description || amountEl.value.trim() === "" ||
        !Number.isFinite(amount) || !date) {
      alert("Please fill out all fields with a valid amount!");
      return;
    }

    addButton.disabled = true;

    try {
      await addDoc(expensesCollection, {
        description,
        amount,
        date,
        createdAt: new Date().toISOString()
      });

      descriptionEl.value = "";
      amountEl.value = "";
      dateEl.value = "";

      await loadExpenses();
    } catch (error) {
      console.error("Error adding expense:", error);
      alert("Could not save your expense. Please try again.");
    } finally {
      addButton.disabled = false;
    }
  }

  async function clearAll() {
    if (!confirm("Are you sure you want to clear all of your transactions?")) {
      return;
    }

    clearButton.disabled = true;

    try {
      const snapshot = await getDocs(expensesCollection);

      await Promise.all(
        snapshot.docs.map((expenseDoc) =>
          deleteDoc(doc(db, "users", user.uid, "expenses", expenseDoc.id))
        )
      );

      await loadExpenses();
    } catch (error) {
      console.error("Error clearing expenses:", error);
      alert("Could not clear all expenses. Please try again.");
    } finally {
      clearButton.disabled = false;
    }
  }

  addButton.addEventListener("click", addExpense);
  clearButton.addEventListener("click", clearAll);
});
