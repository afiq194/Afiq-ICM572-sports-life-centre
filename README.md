# Sports Life Centre: Gamified Badminton E-Commerce & Loyalty Platform

A web prototype of a gamified online store and loyalty programme for **Sports Life Centre**, a badminton shop in Tanah Merah, Kelantan.

**Live demo:** https://afiq194.github.io/Afiq-ICM572-sports-life-centre/

| Demo account | Username | Password |
|---|---|---|
| Member | `jay` | `123` |
| Admin | `admin` | `admin123` |

You can also register a new account or browse as a guest.

> **About this project**
> The original platform was designed by our group for **ICM572 Gamification for Content Management** (UiTM Machang, June 2026; group D1SI2624A).
> The group's original code is not in this repository. This is my own **personal rebuild** of that design, written with the help of AI tools (Claude) and then reviewed and tested by me.
> It is a student prototype: payments are simulated, data is stored in the browser, and product, event and policy text is sample content.

## Features

### Store
- **Premium Gear Catalog** with 23 products in 6 categories, plus filters by category, skill level and budget, search, sorting and a wishlist.
- **Daily flash sale**: 3 different products get 20%, 15% or 10% off every day, with a countdown to midnight. Low-stock and sold-out labels, and a size picker with a size guide for shoes and apparel.
- **Cart and checkout** with store pickup or courier delivery (RM8, free above RM200). Payment methods are simulated: FPX, Touch 'n Go eWallet, GrabPay, Boost and cash.
- **Guest checkout** with no account needed. Items in a guest's cart are kept when they log in or register.
- **Racket stringing booking**: choose string type, tension (18-35 lbs) with a recommendation by skill level, and a drop-off date. The RM15 labour fee can be waived with a coupon.
- **Order history** with a status tracker and a printable receipt. Customers can **cancel** an order while it is still Processing, and a stringing booking before the racket is dropped off. Items, points and coupons are reversed automatically.
- **Notifications** (bell icon) tell the customer when the shop updates their order or racket, for example "ready for pickup".
- **Product reviews and star ratings**, only from customers whose order for that item is completed ("verified purchase").
- **My Account**: edit your profile, change your password, download your data as JSON (PDPA right of access), or delete your account. Past orders are kept but anonymised.
- **Help page** with FAQ, size guides, Google Maps, a WhatsApp button, Terms, a PDPA 2010 privacy notice and a return policy.

### Gamification
- **Points and SLC Coins** in a dual-currency wallet shown on a digital Member Card. You earn 1 point for every RM5 spent.
- **Athlete Levels** from Rookie Lv1 to Court Master Lv9, with a progress bar.
- **Milestone Pathways**:
  - Level 3: Carbon Fiber locker theme and 100 coins.
  - Level 5: Retro Wooden locker theme and 150 coins.
  - Level 7: the "Court Legend" title and 300 coins.
- **Getting started checklist**: 6 first steps, with 50 bonus coins when all are done.
- **7-day Daily Login Streak**. Missing a day resets the streak, and Day 7 opens a Legendary Chest.
- **Point Redemptions Store**:

  | Reward | Cost |
  |---|---|
  | Free Super Tac Grip | 50 pts |
  | 10% storewide discount | 100 pts |
  | Free stringing labour | 120 pts |
  | 15% discount | 200 pts |

  Coupons expire after 14 days.
- **Badge Cabinet** with 14 badges, such as Style Pioneer, Pro Shopper, Elite Spender, Stringing Patron and Smash Centurion.
- **Sports Life Leaderboard**. Click any player to inspect their gear. The community players are fictional.
- **Athlete Locker Room**:
  - A 2D avatar you can customise: hair style, hair colour, skin tone, jersey and racket.
  - Locker themes.
  - A Buy Rare Gear shop that takes SLC Coins.
  - A 6-slot Virtual Kit Bag.
- **Smash Master**, a canvas mini-game. Control the racket with the mouse, touch or arrow keys. It has moving targets, combos, a speed multiplier, falling coin "surprise drops" and a daily points cap.
- **Trivia Challenge** with 5 new badminton questions each day.
- **Shuttler Storyline**, a choice-based story in which your Power, Control and Speed stats affect match results. It has 2 chapters and random plot twists.
- **Spin the Shuttlecock Wheel**: one free spin a day plus a bonus spin after every purchase. The top prize is the legendary Golden Racket.
- **Community Arena**:
  - A monthly community poll (+15 points for voting).
  - Group-buying challenges with a countdown that unlock a 30% coupon.
- **Shop Feedback** with a 5-star rating. The member's name and email are filled in automatically.

### Admin panel (`admin` / `admin123`)
- **Dashboard** with revenue, today's sales, orders to process, low-stock count, open stringing jobs and member count. It also shows a 7-day sales chart (Chart.js) and best sellers.
- **Inventory**: add, edit and hide products; change price, a fixed sale percentage and stock; restock by 10; upload photos. Today's automatic flash deals are labelled.
- **Orders**: search and filter by status, update the status (the customer is notified), and export to CSV. Cancelling an order puts the items back in stock, removes the points the customer earned, and returns their coupon.
- **Members**: every member's contact details, level, points, coins, badges, number of orders and total spent.
- **Sidebar alerts** show the number of orders to process, low-stock items and new stringing jobs.
- **Stringing jobs**: Booked → In Progress → Ready to Collect → Collected.
- **Feedback and polls**: read shop feedback, remove spam product reviews, see poll results, and reset the demo data.

## Product photos
- Products show a vector drawing by default.
- To use a real photo, put a `.jpg` named after the product ID in the `images/` folder (for example `images/r1.jpg`). The full ID list is in `images/README.txt`.
- The admin can also upload a photo from the Inventory page. That photo is only saved in their own browser.
- Only use photos you are allowed to use: your own photos, photos the shop owner has permitted, or free-licence photos.

## Tools
HTML5, CSS3, JavaScript (ES6), Bootstrap 5.3, Font Awesome 6.4, Chart.js 4, Canvas API, Web Crypto API, localStorage / sessionStorage, GitHub Pages.

## How data works
- **Live sync between tabs:** if the admin and a customer are open in two tabs of the same browser, a change in one tab shows in the other right away.
- Everything is stored in **your own browser** (localStorage), so each browser or device has its own data.
- The login session is kept in sessionStorage and ends when you close the tab.
- Passwords are stored as a **salted SHA-256 hash**, never as plain text.
- All user-typed text is HTML-escaped before it is displayed, which helps prevent XSS.
- Because there is no server, this is a front-end prototype and not a secure production system. A real version would need a backend such as PHP + MySQL, a real payment gateway, and server-side validation.

## Files
| File | Purpose |
|---|---|
| `index.html` | Landing page with Log In, Register (PDPA consent) and Guest mode |
| `app.html` | The main app shell: sidebar, cart and pages |
| `css/style.css` | All styling (cream / pink / navy / gold theme) |
| `js/data.js` | Catalogue, rewards, badges, trivia, story and other fixed content |
| `js/core.js` | Storage, accounts, points and levels, cart, orders, coupons and other rules |
| `js/ui.js` | Toasts, pop-ups, avatar and product drawings |
| `js/views.js` | Member pages, including My Account |
| `js/games.js` | Smash Master, Trivia, Storyline and Spin Wheel |
| `js/admin.js` | Admin pages |
| `js/legal.js` | Terms, privacy notice and return policy |
| `js/app.js` | Router, sidebar, cart and checkout |

## Testing
- I tested the system with automated browser tests (Playwright): **218 checks** (every button and form) covering member, admin and guest flows, edge cases and a 390 px phone screen.
- Examples of what was checked:
  - wrong passwords, duplicate usernames and emails, missing PDPA consent;
  - stock limits, expired coupons, past booking dates;
  - points and level maths, streak resets and the Day 7 chest;
  - order cancellation, account deletion, and XSS escaping.

## Run locally
Open `index.html` in a browser, or run any static server, for example `python -m http.server`.
