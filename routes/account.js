const express = require("express");
const router = express.Router();
const db = require("../db");
const { page } = require("../views");

router.get("/account", (req, res) => {
  if (!req.cookies.username) {
    return res.redirect("/");
  }

  const me = db.prepare("SELECT * FROM accounts WHERE username = ?").get(req.cookies.username);
  if (!me) {
    res.clearCookie("username");
    return res.redirect("/");
  }

  const messageBlock = me.message
    ? `<div class="message-box" id="msgBox">
         <p>🔒 Message is locked.</p>
         <input type="password" id="unlockPwd" placeholder="Enter your password">
         <button id="unlockBtn" class="btn btn-yellow">Unlock 🔓</button>
       </div>
       <script src="/public/crypto.js"></script>
       <script>
         const ciphertext = "${me.message}";
         const iv = "${me.iv}";
         document.getElementById('unlockBtn').addEventListener('click', async () => {
           const pwd = document.getElementById('unlockPwd').value;
           try {
             const key = await hashPassword(pwd);
             const plain = await decryptData(key, ciphertext, iv);
             document.getElementById('msgBox').innerHTML = '💬 <strong>Your message:</strong><br>' + plain;
             document.getElementById('msgBox').classList.remove('empty');
           } catch(e) {
             alert('Failed to decrypt. Wrong password?');
           }
         });
       </script>`
    : `<div class="message-box empty">💬 No message set yet.</div>`;

  res.send(page("My Page", `
    <h1>👋 Hi, ${me.display_name}!</h1>
    ${messageBlock}
    <div class="button-row">
      <a href="/set-message" class="btn btn-yellow">✏️ Set My Message</a>
      <a href="/change-password" class="btn btn-green">🔑 Change Password</a>
    </div>
    <a href="/logout" class="btn btn-pink" style="margin-top: 14px; display:inline-block;">Log Out</a>
  `));
});

router.get("/logout", (req, res) => {
  res.clearCookie("username");
  res.redirect("/");
});

module.exports = router;
