import {initializeApp} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, EmailAuthProvider, reauthenticateWithCredential, deleteUser, signOut} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {getFirestore, doc, getDoc, setDoc, deleteDoc} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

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
const resendButton = document.getElementById("resend-verification");
const checkButton = document.getElementById("check-verification");
const resetToggle = document.getElementById("reset-toggle");
const resetForm = document.getElementById("reset-form");
const resetCancel = document.getElementById("reset-cancel");
const deleteToggle = document.getElementById("delete-toggle");
const deleteForm = document.getElementById("delete-form");
const deleteCancel = document.getElementById("delete-cancel");
let currentUser = null;

function showError(message) { error.textContent = message; error.hidden = false; }
function accountRef(user) { return doc(db, "users", user.uid, "data", "visits"); }
function validVisits(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.values(value).every(dates => Array.isArray(dates) && dates.every(date => date === null || /^\d{4}-\d{2}-\d{2}$/.test(date)));
}
async function saveAccountVisits(visits) {
  if (!currentUser?.emailVerified || !validVisits(visits)) throw new Error("Account not verified or visits invalid");
  await setDoc(accountRef(currentUser), {visits: JSON.stringify(visits)});
}

async function showAccount(user) {
  currentUser = user;
  error.hidden = true;
  form.hidden = !!user;
  resetToggle.hidden = !!user;
  resetForm.hidden = true;
  deleteToggle.hidden = !user;
  deleteForm.hidden = true;
  signoutButton.hidden = !user;
  importButton.hidden = true;
  resendButton.hidden = true;
  checkButton.hidden = true;
  if (!user) {
    summary.textContent = "Sign in";
    status.textContent = "Sign in or create an account to sync visits across devices.";
    notice.textContent = "Without an account, visits are saved only in this browser.";
    window.publishVisits.useBrowser();
    return;
  }
  summary.textContent = "My account";
  if (!user.emailVerified) {
    status.textContent = `Verify ${user.email} to sync your visits.`;
    notice.textContent = "Verify your email to save visits across devices. Until then, visits stay in this browser.";
    resendButton.hidden = false;
    checkButton.hidden = false;
    window.publishVisits.useBrowser();
    return;
  }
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
}
onAuthStateChanged(auth, showAccount);

resetToggle.addEventListener("click", () => {
  resetForm.hidden = false;
  form.hidden = true;
  resetToggle.hidden = true;
  resetForm.elements.email.value = form.elements.email.value;
  resetForm.elements.email.focus();
});
resetCancel.addEventListener("click", () => {
  resetForm.hidden = true;
  form.hidden = false;
  resetToggle.hidden = false;
});
resetForm.addEventListener("submit", async event => {
  event.preventDefault();
  const email = resetForm.elements.email.value.trim();
  const submit = resetForm.querySelector('[type="submit"]');
  submit.disabled = true;
  error.hidden = true;
  try {
    await sendPasswordResetEmail(auth, email);
    status.textContent = "If an account exists for that email, a reset link is on its way.";
    resetForm.reset();
  } catch (cause) {
    if (cause.code === "auth/user-not-found") status.textContent = "If an account exists for that email, a reset link is on its way.";
    else showError("Could not send the reset link. Please try again later.");
  } finally { submit.disabled = false; }
});

deleteToggle.addEventListener("click", () => {
  deleteForm.hidden = false;
  deleteToggle.hidden = true;
  deleteForm.elements.password.focus();
});
deleteCancel.addEventListener("click", () => {
  deleteForm.reset();
  deleteForm.hidden = true;
  deleteToggle.hidden = false;
});
deleteForm.addEventListener("submit", async event => {
  event.preventDefault();
  const user = auth.currentUser;
  if (!user?.email) return;
  const submit = deleteForm.querySelector('[type="submit"]');
  submit.disabled = true;
  error.hidden = true;
  let savedVisits = null;
  let visitsDeleted = false;
  try {
    const credential = EmailAuthProvider.credential(user.email, deleteForm.elements.password.value);
    await reauthenticateWithCredential(user, credential);
    if (user.emailVerified) savedVisits = await getDoc(accountRef(user));
    await deleteDoc(accountRef(user));
    visitsDeleted = true;
    await deleteUser(user);
    deleteForm.reset();
    status.textContent = "Your account and saved visits were deleted.";
  } catch (cause) {
    if (visitsDeleted && savedVisits?.exists() && auth.currentUser?.uid === user.uid) {
      try { await setDoc(accountRef(user), savedVisits.data()); } catch (_) {
        showError("Account deletion stopped and saved visits could not be restored. Contact us for help.");
        return;
      }
    }
    showError(cause.code === "auth/wrong-password" || cause.code === "auth/invalid-credential"
      ? "That password is incorrect." : "Could not delete the account. Please try again or contact us.");
  } finally { submit.disabled = false; }
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = new FormData(form);
  const email = String(data.get("email"));
  const password = String(data.get("password"));
  const action = event.submitter?.value;
  error.hidden = true;
  try {
    if (action === "signup") {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(result.user);
      status.textContent = `Verification email sent to ${email}.`;
    }
    else await signInWithEmailAndPassword(auth, email, password);
    form.reset();
  } catch (cause) {
    showError(cause.code === "auth/email-already-in-use" ? "That email already has an account. Please sign in." :
      cause.code === "auth/weak-password" ? "Choose a longer password." : "Could not sign in. Check your details and try again.");
  }
});
resendButton.addEventListener("click", async () => {
  if (!currentUser) return;
  resendButton.disabled = true;
  try {
    await sendEmailVerification(currentUser);
    status.textContent = `Verification email sent to ${currentUser.email}.`;
  } catch (_) { showError("Could not send the email right now. Please try again later."); }
  finally { resendButton.disabled = false; }
});
checkButton.addEventListener("click", async () => {
  if (!currentUser) return;
  checkButton.disabled = true;
  try {
    await currentUser.reload();
    if (currentUser.emailVerified) {
      await currentUser.getIdToken(true);
      await showAccount(currentUser);
    } else status.textContent = "Email not verified yet. Open the link in your inbox, then check again.";
  } catch (_) { showError("Could not check verification. Please try again."); }
  finally { checkButton.disabled = false; }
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
