<div align="center">

# 💰 Net Worth Tracker — Google Sheets Template for India 🇮🇳

**One sheet for your whole financial life: stocks, mutual funds, gold, bonds, EPF, property, crypto, loans, insurance, goals and income tax.**
**Prices update by themselves. Your data never leaves your own Google Drive.**

[![Make a copy](https://img.shields.io/badge/📥_Make_a_copy-Free_Google_Sheets_template-0F9D58?style=for-the-badge)](https://docs.google.com/spreadsheets/d/1GVAEL2TZ8JkM2NsbrQbLgVy79OAgfSbFpSnVZpyj1eQ/copy)
[![Preview](https://img.shields.io/badge/👀_Preview-View_only-4285F4?style=for-the-badge)](https://docs.google.com/spreadsheets/d/1GVAEL2TZ8JkM2NsbrQbLgVy79OAgfSbFpSnVZpyj1eQ/edit?usp=sharing)

![Made for](https://img.shields.io/badge/Made_for-Indian_investors-FF9933)
![Currency](https://img.shields.io/badge/Currency-₹_INR-138808)
![Tax year](https://img.shields.io/badge/Tax_rules-FY_2026--27-1E3A8A)
![Tracking](https://img.shields.io/badge/Tracking-None-success)
![License](https://img.shields.io/badge/License-MIT-lightgrey)

</div>

---

## 👋 Why this exists

Most of us keep our money in a dozen places: a broker app for shares, another for mutual funds, a bank for FDs, the EPFO portal, a locker full of gold, a couple of loans and a credit card. Asking *"What am I actually worth today?"* means logging in everywhere and adding things up by hand.

This template puts all of it in one Google Sheet. You type in what you buy, sell, borrow and repay. The sheet works out the rest: live values, profit and loss, XIRR, asset allocation, your debt-free date, a tax estimate under both regimes, and your progress towards goals like an emergency fund or FIRE.

It is free, has no ads, needs no sign-up and doesn't track you. It is simply a spreadsheet you own.

---

## ✨ What you get

| | Feature | What it does for you |
|---|---|---|
| 📊 | **Live dashboard** | Net worth, total assets, total debt, today's market move, free cash per month and passive income, all at a glance. |
| ⚡ | **Automatic prices** | Indian and US stocks, ETFs, mutual-fund NAVs, gold, silver and USD/INR refresh on their own, even when the sheet is closed. |
| 🧩 | **9 asset classes** | Equity, Debt, Gold & Silver, Hybrid, Retirement, Cash, Real Estate, Crypto and Other, with target vs actual allocation and drift alerts. |
| 📈 | **Real returns** | Profit and loss, P&L % and XIRR for every asset class, so you know what is really working. |
| 🏁 | **Debt freedom tracker** | Outstanding balance, EMIs left, interest left, the next due date and the month you become debt-free, worked out from your payment log. |
| 🧾 | **Income-tax estimate** | Old vs new regime side by side (FY 2026-27 rules), including capital gains, interest and dividends. The cheaper regime is highlighted for you. |
| 🎯 | **Goals & FIRE** | Emergency-fund months, FIRE number, years to go, and what-if cells for prepaying a loan, a market fall or a salary change. |
| 🛡 | **Insurance register** | Term, health and other policies with renewal reminders, nominees and cover gaps. |
| 📅 | **Monthly snapshots** | Your net worth is saved on the 1st of every month, which builds a clean trend chart over time. |
| 📱 | **Phone-friendly view** | A dedicated 📱 Mobile tab that reads well in the Google Sheets app. |
| 🙈 | **Hide amounts** | One tick blanks the big numbers so you can open the sheet in public without worry. |
| 🤖 | **Gemini-ready** | Clear tab names, headers and named cells, so Gemini in Sheets can answer questions like *"Which loan should I prepay first?"* |

---

## 🚀 Get started in 5 minutes

### 1️⃣ Make your own copy
Click **[📥 Make a copy](https://docs.google.com/spreadsheets/d/1GVAEL2TZ8JkM2NsbrQbLgVy79OAgfSbFpSnVZpyj1eQ/copy)** and choose **Make a copy**. The sheet, together with its small built-in script, is copied into *your* Google Drive. Nobody else can see your copy, including the author.

### 2️⃣ Switch on the automation (one time only)
In your copy, open the **💰 Tracker** menu → **Re-install auto triggers**.

Google will ask you to authorise the script. Because the script lives inside your own copy and isn't published on the Google Workspace Marketplace, you will see a *"Google hasn't verified this app"* screen. That is expected for personal scripts:
1. Click **Advanced** → **Go to Net Worth Tracker Script (unsafe)**.
2. Review the permissions and click **Allow**.

This turns on hourly price refreshes, nightly mutual-fund NAV updates and the monthly net-worth snapshot.

> 💡 Prefer to check before allowing? The full script is in [`src/Code.gs`](src/Code.gs) in this repository. It is the same code that ships inside the template.

### 3️⃣ Fill in Settings
Open the **Settings** tab and fill in the cream-coloured cells:
- 💼 **Income schedule** (row 43 onwards): the date your take-home pay starts and the monthly amount. Add a new row whenever you get a raise.
- 🧺 **Living expenses** (row 10): your monthly spend, excluding EMIs.
- 🎯 **Target allocation**: how much you'd like in each asset class (it must add up to 100%).

### 4️⃣ Add what you own and owe
Start from row 6 on each tab. Dropdowns guide you wherever possible. Not sure where something goes? See the table below or the **How to use** tab inside the sheet.

### 5️⃣ Relax ☕
From here on, the sheet does the heavy lifting. Spend about five minutes a month logging EMIs, salary and any new investments.

---

## 🗂 Where does each asset go?

| Class | Examples | Tab to use |
|---|---|---|
| 📈 **Equity** | Indian & US shares, equity ETFs, equity / index / ELSS funds, unlisted shares & ESOPs | Stocks · MF · Other Assets |
| 🧾 **Debt** | Bonds, G-Secs, T-Bills, SDLs, FDs, RDs, NSC, KVP, SCSS, MIS, P2P lending, debt & liquid funds | Bonds & EPF · MF |
| 🪙 **Gold & Silver** | Jewellery, coins, bars, gold/silver ETFs, Sovereign Gold Bonds | Gold & Silver · Stocks · Bonds & EPF |
| ⚖️ **Hybrid** | Balanced, multi-asset and arbitrage funds | MF |
| 🏦 **Retirement** | EPF, VPF, PPF, NPS, Sukanya Samriddhi | Bonds & EPF (balance log) |
| 💵 **Cash** | Savings accounts, cash at home, wallets, meal cards | Other Assets |
| 🏠 **Real Estate** | Land, flats, houses, listed REITs & InvITs | Other Assets · Stocks |
| 🪙 **Crypto** | Coins on an exchange or wallet, crypto ETFs | Other Assets · Stocks |
| 📦 **Other** | Vehicles, money you lent, ULIP / endowment cash value, collectibles | Other Assets |
| 💳 **Loans & cards** | Home, car and personal loans, credit-card bills, EMIs | Debt + Payments |

---

## 📑 A quick tour of the tabs

| Tab | Purpose |
|---|---|
| **Net Worth Dashboard** | The big picture: cards, market pulse, goals, debt tracker, allocation, charts and every holding. |
| **📱 Mobile** | The same story stacked in one narrow column for your phone. |
| **Stocks** | Buy and sell log for shares and ETFs, with live prices, holdings and realised gains. |
| **MF** | SIPs, lump sums and redemptions, with daily NAVs. |
| **Bonds & EPF** | Bonds, deposits and small-savings schemes, plus a simple PF / PPF / NPS balance log. |
| **Gold & Silver** | Physical metal by weight and purity, valued at today's rate. |
| **Debt** | Every loan and card bill you owe. |
| **Payments** | Each EMI or bill payment; this drives all the debt maths. |
| **Passive Income** | Interest, dividends, rent and other credits that land in your bank. |
| **Income & Tax** | Monthly salary log, savings rate and the old vs new regime tax estimate. |
| **Other Assets** | Cash, property, crypto and anything else, as dated balances. |
| **Goals & Plans** | Your goals, the emergency fund, FIRE and what-if scenarios. |
| **Insurance** | Policies, premiums, renewals and nominees. |
| **Snapshots** | Your monthly net-worth history. |
| **Settings** | Income schedule, targets, tax slabs, ticker and fund masters, and assumptions. |
| **How to use** | A friendly, step-by-step guide that lives inside the sheet. |

---

## 🔒 Privacy: what we track (spoiler: nothing)

Your money is personal, so here is exactly how this template behaves:

- 🙅 **No tracking, no analytics, no ads.** There are no hidden pixels, no forms and no "phone home" code.
- 🏠 **Your data stays in your Drive.** Everything you type lives only in your own copy of the sheet. The author cannot see it, and neither can anyone else unless you choose to share it.
- 🌐 **The only outside connections are for public market data:**
  - Google Finance (built into Google Sheets) for stock, ETF, metal and currency prices.
  - AMFI's public NAV file (`portal.amfiindia.com`) for mutual-fund NAVs. This is a plain download, and nothing about you is sent.
- 🔑 **Why the script asks for permissions:**
  - *See, edit and create spreadsheets*: so it can update **your copy** of this sheet.
  - *Connect to an external service*: only to download the public AMFI NAV file.
  - *Run when you're not present*: for the hourly refresh and the monthly snapshot.
- 🧹 **Clean template.** The published template contains no personal data. Every input area is empty and ready for you.
- 👀 **Sharing is up to you.** If you share your copy with family, use *Viewer* access. Note that "Hide amounts" only hides numbers on screen; it isn't a password.

---

## 🗓 Your 5-minute monthly routine

1. 💳 **Paid an EMI?** Add a row in **Payments**.
2. 🧾 **Card bill paid?** Add it in **Payments** as a bill payment.
3. 💼 **Salary credited?** Add one row in **Income & Tax**.
4. 💰 **Interest or dividend received?** Add it in **Passive Income**.
5. 🏦 **Savings balance changed?** Add a dated row in **Other Assets**.

Everything else (prices, totals, charts, tax, goals and snapshots) updates by itself.

---

## ❓ FAQ

<details>
<summary><b>Do I need to pay for anything?</b></summary>

No. It works with a free Google account. Gemini features depend on your Google plan, but the tracker itself doesn't need Gemini.
</details>

<details>
<summary><b>A price shows "Manual" or ⚠. What do I do?</b></summary>

Google Finance occasionally doesn't return a price for a ticker. Add a fallback price in **Settings → Ticker Master** (column K) or **MF master** (column R), and the sheet will use it until the live price comes back.
</details>

<details>
<summary><b>The tax rules changed in the Budget. Do I need new code?</b></summary>

No. Slabs, rebates, the standard deduction and capital-gains rates all live in **Settings → Tax rules**. Change the numbers and every estimate updates.
</details>

<details>
<summary><b>Can I track US stocks?</b></summary>

Yes. Add the ticker in **Settings → Ticker Master** with its market. Values are converted to ₹ at the live USD/INR rate.
</details>

<details>
<summary><b>How do I delete a wrong entry?</b></summary>

Right-click the row number (row 6 or below) → **Delete row**. For a closed loan or a lapsed policy, set its Status to *Closed* or *Lapsed* instead, so your history stays intact.
</details>

<details>
<summary><b>Will it work on my phone?</b></summary>

Yes. Open the **📱 Mobile** tab in the Google Sheets app for a single-column view.
</details>

---

## 🛠 For the curious: what's in this repository

```
net-worth-tracker-template/
├── README.md        ← you are here
├── LICENSE          ← MIT
└── src/
    └── Code.gs      ← the Apps Script that powers the template
```

`Code.gs` builds the layout, keeps prices fresh, takes monthly snapshots and powers the **💰 Tracker** menu. It is published here so anyone can read and review it. The easiest way to use it is still the **[Make a copy](https://docs.google.com/spreadsheets/d/1GVAEL2TZ8JkM2NsbrQbLgVy79OAgfSbFpSnVZpyj1eQ/copy)** link, which already includes the script.

---

## 🤝 Contributing

Ideas, bug reports and improvements are very welcome. Please [open an issue](../../issues) describing what you noticed or what you'd love to see. **Never paste screenshots that contain your real financial data.**

---

## ⚠️ Disclaimer

This template is a personal-finance organiser, not financial, tax or investment advice. Market data may be delayed, and tax figures are estimates based on the rules entered in Settings. Please verify important numbers with official sources or a qualified professional before acting on them.

---

## 👨‍💻 Author

Built with care by **Siddarth Krishnamoorthi**.

[![GitHub](https://img.shields.io/badge/GitHub-siddarthkrishnamoorthi--hue-181717?logo=github)](https://github.com/siddarthkrishnamoorthi-hue)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Siddarth_Krishnamoorthi-0A66C2?logo=linkedin)](https://www.linkedin.com/in/siddarth-krishnamoorthi/)

If this template helps you, a ⭐ on the repo means a lot and helps others find it.

<div align="center">

**Happy tracking, and here's to growing your net worth! 📈**

</div>
