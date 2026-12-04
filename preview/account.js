import {initializeApp} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {getFirestore, doc, getDoc, setDoc} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyDI_DCqWFzps_ORtn00sXoAEfMt9aRvEvw",
  authDomain: "publish-32e7f.firebaseapp.com",
  projectId: "publish-32e7f",
  appId: "1:253946026754:web:e17878c22f5942c804c01b"
});
const auth = getAuth(app);
const db = getFirestore(app);
const form = document.getElementById("account-form");
const status = document.getElementById("account-status");
const error = document.getElementById("account-error");
const signoutButton = document.getElementById("signout");
const importButton = document.getElementById("import-visits");
const notice = document.getElementById("storage-notice");
const summary = document.getElementById("account-summary");
let currentUser = null;

function showError(message) { error.textContent = message; error.hidden = false; }
function accountRef(user) { return doc(db, "users", user.uid, "data", "visits"); }
function validVisits(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.values(value).every(dates => Array.isArray(dates) && dates.every(date => date === null || /^\d{4}-\d{2}-\d{2}$/.test(date)));
}
async function saveAccountVisits(visits) {
  if (!currentUser || !validVisits(visits)) throw new Error("Invalid visits");
  await setDoc(accountRef(currentUser), {visits: JSON.stringify(visits)});
}

onAuthStateChanged(auth, async user => {
  currentUser = user;
  error.hidden = true;
  form.hidden = !!user;
  signoutButton.hidden = !user;
  importButton.hidden = true;
  if (!user) {
    summary.textContent = "Sign in";
    status.textContent = "Sign in or create an account to sync visits across devices.";
    notice.textContent = "Without an account, visits are saved only in this browser.";
    window.publishVisits.useBrowser();
    return;
  }
  summary.textContent = "My account";
  window.publishVisits.holdAccount();
  status.textContent = `Loading visits for ${user.email}…`;
  try {
    const snapshot = await getDoc(accountRef(user));
    if (auth.currentUser?.uid !== user.uid) return;
    const visits = snapshot.exists() ? JSON.parse(snapshot.data().visits) : {};
    if (!validVisits(visits)) throw new Error("Invalid saved visits");
    window.publishVisits.useAccount(visits, saveAccountVisits);
    status.textContent = `Signed in as ${user.email}.`;
    notice.textContent = "Your account visits are saved across devices.";
    importButton.hidden = !Object.keys(window.publishVisits.local()).length;
  } catch (_) {
    status.textContent = `Signed in as ${user.email}, but visits could not load.`;
    showError("Please refresh and try again before recording a visit.");
  }
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(form);
  const email = String(data.get("email"));
  const password = String(data.get("password"));
  const action = event.submitter?.value;
  error.hidden = true;
  try {
    if (action === "signup") await createUserWithEmailAndPassword(auth, email, password);
    else await signInWithEmailAndPassword(auth, email, password);
    form.reset();
  } catch (cause) {
    showError(cause.code === "auth/email-already-in-use" ? "That email already has an account. Please sign in." :
      cause.code === "auth/weak-password" ? "Choose a longer password." : "Could not sign in. Check your details and try again.");
  }
});
signoutButton.addEventListener("click", async () => {
  try { await signOut(auth); } catch (_) { showError("Could not sign out. Please try again."); }
});
importButton.addEventListener("click", async () => {
  if (!currentUser) return;
  importButton.disabled = true;
  try {
    const snapshot = await getDoc(accountRef(currentUser));
    const cloud = snapshot.exists() ? JSON.parse(snapshot.data().visits) : {};
    if (!validVisits(cloud)) throw new Error("Invalid saved visits");
    const local = window.publishVisits.local();
    for (const [id, dates] of Object.entries(local)) cloud[id] = [...(cloud[id] || []), ...dates];
    await saveAccountVisits(cloud);
    window.publishVisits.useAccount(cloud, saveAccountVisits);
    window.publishVisits.clearBrowser();
    importButton.hidden = true;
    status.textContent = `Imported browser visits to ${currentUser.email}.`;
  } catch (_) { showError("Could not import visits. Please try again."); }
  finally { importButton.disabled = false; }
});
