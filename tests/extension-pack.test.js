/* =========================================================
   ScamEye for Chrome – tests/extension-pack.test.js
   Checks the GenHacks extension pack added to rules.js.
   Run:  node tests/extension-pack.test.js
   Patterns come from claude/scam-phrases-research-nov-2026.md and the
   Red Flag Hunt puzzle bank (plus a few global patterns).
   All messages are made up. No real names, numbers or links.
   "scam"    = must be Likely scam
   "notsafe" = Suspicious or Likely scam (a rules-only check can't be sure)
   "notscam" = Safe or Suspicious (must NOT be called a scam)
   ========================================================= */
const fs = require("fs"), path = require("path"), vm = require("vm");
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "rules.js"), "utf8"), sandbox);
const Rules = sandbox.window.ScamEyeRules;

const CASES = [
  // Nigeria
  ["scam", "Dear Customer, your account will be restricted today. Update your BVN using this link: https://zenith-bvn-update.com"],
  ["scam", "Credit Alert! Acct: 01**89 Amt: NGN150,000.00 Desc: TRF. Abeg I sent it wrongly, please return it to my acct 0123456789."],
  ["scam", "Hi dear, I sent you a 6-digit code by mistake, please send it to me quickly."],
  ["notsafe", "Mummy na me, this is my new number. Abeg send 20k urgently, I go explain later."],
  ["scam", "NIMC: Your NIN will be deactivated. Update your NIN details at https://nimc-update.site within 24 hours."],
  ["scam", "Invest N50,000 in our crypto plan and get N200,000 in 7 days. Guaranteed returns."],
  ["scam", "We are hiring data entry staff. Salary N250,000 monthly. Pay N5,000 for your ID card and training to start."],
  ["scam", "Your parcel is held at customs. Pay N7,500 clearance to release it today: https://ng-post-delivery.top"],
  ["scam", "Instant loan of N300,000 approved. Pay N3,000 insurance first to receive the money."],
  ["scam", "My love, I am stuck at the airport. Send $500 for my visa so I can come and see you."],
  // Rest of Africa (Red Flag Hunt patterns)
  ["notsafe", "Hi, 50% off jollof today. Send GH¢180 by MoMo first, kitchen closes in 20 mins."],
  ["scam", "MoMo Alert: your account is frozen in 30 minutes. Tell our agent your PIN to unblock."],
  ["scam", "Hon. Member's office: full scholarship to study abroad. Facilitation fee UGX 150,000 before Friday."],
  ["scam", "Customer care job abroad, $1,500 a month plus flat. Pay $300 visa processing fee within 48 hours."],
  ["scam", "Your parcel could not be delivered. Pay Ksh 150 redelivery fee: https://posta-ke.info"],
  ["scam", "I have sent you Ksh 2,000 by mistake. Kindly send it back to this number."],
  ["scam", "Congratulations! Your number won R250,000 in the lottery. Send R500 to claim your winnings."],
  ["scam", "Electoral commission jobs: pay K200 registration to be shortlisted."],
  // Global
  ["scam", "Your account login was attempted. Reply with the verification code we sent to stop it."],
  ["scam", "Send 0.1 BTC and get 0.2 BTC back. Elon giveaway, limited time."],
  ["scam", "This is your boss. I need you to buy 5 Apple gift cards urgently and send me the codes."],
  ["scam", "IRS final notice: you owe back taxes. Pay with gift cards today to avoid arrest."],
  ["scam", "Unpaid toll balance of $4.15. Pay now at https://toll-pay-service.xyz to avoid a late fee."],
  ["scam", "Earn $300 daily liking YouTube videos. Deposit $50 to unlock your tasks."],
  ["scam", "Your computer is infected. Call Microsoft support now and give us remote access."],
  // Must NOT be called a scam (false-alarm guards)
  ["notscam", "Your bank will never ask for your PIN, OTP or BVN. Do not share them with anyone."],
  ["notscam", "Your OTP is 482913. Do not share this code with anyone. It expires in 5 minutes."],
  ["notscam", "Your order has shipped and will arrive on Thursday. Track it in the app."],
  ["notscam", "Mummy I'm on my way home, I will explain the exam later."],
  ["notscam", "Lectures resume on Monday. Bring your ID card to the exam hall."],
  ["notscam", "Thank you for applying. Your interview is on Tuesday at 10am at our office."],
  ["notscam", "Please send me the code for the WiFi."],
  ["notscam", "Our shop is hiring. Send your CV to the manager by Friday."],
  ["notscam", "I sent the money wrongly to Tunde, I'll ask him to return it."],
  ["notscam", "Pay first before collecting your item at the counter."],
  ["notscam", "I want to buy a gift card for mum's birthday."],
  ["notscam", "Your exam fee of N5,000 is due Friday. Pay at the bursary office."],
  ["notscam", "Join our Christmas giveaway at the church hall on Saturday."],
  ["notscam", "The library closes in 30 minutes."],
  ["notscam", "Can you send me N2,000 for lunch? I'll pay you back tomorrow."],
];

let pass = 0;
const failures = [];
for (const [expect, msg] of CASES) {
  const v = Rules.check(msg).verdict;
  const ok = expect === "scam" ? v === "scam" : expect === "notsafe" ? v !== "safe" : v !== "scam";
  if (ok) pass++; else failures.push(`  ✗ wanted ${expect}, got ${v}: ${msg}`);
}
console.log(`ScamEye extension pack tests: ${pass} / ${CASES.length} passed`);
failures.forEach(f => console.log(f));
process.exit(failures.length ? 1 : 0);
