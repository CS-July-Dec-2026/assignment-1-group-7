const express = require("express");
const router = express.Router();
const db = require("../db");
const { page } = require("../views");

router.get("/set-message", (req, res) => {
  if (!req.cookies.username) {
    return res.redirect("/");
  }

  res.send(page("Set My Message", `
    <h1>✏️ Set My Message</h1>
    <p class="subtitle">This will be encrypted in your browser before it's saved.</p>
    <form id="msgForm" method="POST" action="/set-message">
      <label>Your password</label>
      <input type="password" id="password" placeholder="Your password" required autofocus>
      <label>Your message</label>
      <input type="text" id="message" placeholder="Say something fun!" required>
      <input type="hidden" name="message" id="hiddenMessage">
      <input type="hidden" name="iv" id="hiddenIv">
      <button type="submit" class="btn btn-yellow">Encrypt & Save 💾</button>
    </form>
    <a href="/account" class="btn btn-pink" style="margin-top: 14px; display:inline-block;">Back</a>
    <script src="/public/crypto.js"></script>
    <script>
      document.getElementById('msgForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const pwd = document.getElementById('password').value;
        const msg = document.getElementById('message').value;
        try {
          const key = await hashPassword(pwd);
          const { ciphertext, iv } = await encryptData(key, msg);
          document.getElementById('hiddenMessage').value = ciphertext;
          document.getElementById('hiddenIv').value = iv;
          document.getElementById('password').removeAttribute('name');
          document.getElementById('message').removeAttribute('name');
          e.target.submit();
        } catch (err) {
          alert('Encryption failed.');
        }
      });
    </script>
  `));
});

router.post("/set-message", (req, res) => {
  if (!req.cookies.username) {
    return res.redirect("/");
  }

  db.prepare("UPDATE accounts SET message = ?, iv = ? WHERE username = ?").run(
    req.body.message,
    req.body.iv,
    req.cookies.username
  );

  res.redirect("/account");
});

module.exports = router;
