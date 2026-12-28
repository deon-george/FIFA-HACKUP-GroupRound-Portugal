# ⚽ FIFA HACKUP 2026

> **Country:** 🇵🇹 Portugal
> **Motto:** *Força Portugal!* 🇵🇹

---

# ⚽ Football Jersey Store

A modern **single-page football jersey storefront** developed using **HTML, CSS, and JavaScript**. The application showcases official football club merchandise with an interactive shopping experience, allowing users to select jersey sizes and add products to their shopping bag.

The storefront also includes customer accounts and product/store reviews backed by a Node.js, Express, and SQLite API.

----

🌐 Live Demo

🔗 Website: https://fifa-hackup-portugal.vercel.app/

🎥 Demo Video

▶️ Watch the Project Demo:
https://drive.google.com/file/d/1VctOwgUHXOWgpQU36EgVvwiKS933w0kB/view?usp=sharing

---

## 📌 Challenge Requirements

The web application satisfies the following requirements:

* ✅ Single-page online storefront
* ✅ Exactly **3 official football jerseys**
* ✅ Balanced and responsive product layout
* ✅ Purchase price displayed for every jersey
* ✅ Functional size selector (S, M, L, XL)
* ✅ Individual **Add to Cart** button for each product
* ✅ Interactive confirmation popup after adding an item
* ✅ Responsive design for desktop, tablet, and mobile devices

---

## 🚀 Features

### 🛍️ Storefront

* Modern single-page shopping interface
* Responsive and clean product layout
* Professional football merchandise theme

### 👕 Products

The store showcases exactly three football club jerseys:

* Manchester City Home Jersey
* Real Madrid Home Jersey
* FC Barcelona Home Jersey

### 💰 Pricing

| Club            |  Price |
| --------------- | -----: |
| Manchester City | ₹4,999 |
| Real Madrid     | ₹5,499 |
| FC Barcelona    | ₹5,199 |

### 📏 Available Sizes

Each jersey supports the following sizes:

* Small (S)
* Medium (M)
* Large (L)
* Extra Large (XL)

### 🛒 Shopping Experience

Users can:

* Select a preferred jersey size
* Click **Add to Cart**
* Receive an instant confirmation popup

Example:

```text
✓ Real Madrid Jersey (Size: L) has been added to your shopping bag!
```

---

## 🖥️ User Interface

* 🏷️ Store Header
* 🖼️ Jersey Images
* 👕 Team Names
* 💰 Product Prices
* 📏 Size Selector
* 🛒 Add to Cart Button
* 🔔 Confirmation Alert
* 📱 Fully Responsive Layout

---

## 🛠️ Technologies Used

* HTML5
* CSS3
* JavaScript (ES6)
* Node.js and Express.js
* SQLite3
* bcrypt password hashing
* express-session login sessions

## 🚀 Run Locally

Requires Node.js 22 or newer.

```bash
npm install
npm start
```

Open http://localhost:3000. The SQLite database (including persisted login sessions) is created in the ignored `data/` directory. Customers can create an account or sign in, submit one 1–5 star review per product and one overall shopping review, and view/filter customer reviews.

For production, set a long random `SESSION_SECRET` environment variable and serve the site over HTTPS. The session cookie is HTTP-only, same-site, and marked secure in production.

---

## 📂 Project Structure

```text
Football-Jersey-Store/
│
├── index.html
├── style.css
├── script.js
├── images/
│   ├── city.png
│   ├── madrid.png
│   └── barcelona.png
└── README.md
```

---

## 📸 Screenshots

```text
assets/
├── homepage.png
├── products.png
└── mobile-view.png
```

---

## 🎯 Learning Outcomes

* Responsive Web Design
* CSS Flexbox & Grid Layouts
* DOM Manipulation with JavaScript
* Interactive User Interfaces
* Event Handling
* Modern E-commerce UI Design

---

## 👥 Team

This project was designed and developed by:

* **Karthik Krishnan**
* **Deon George**

---

## 📜 Competition Rules

* ✅ Build a web application
* ✅ AI tools are allowed
* ✅ Push all code to this repository
* ✅ Final submission must be on the **main** branch

---

## 📄 License

This project was developed for **FIFA HACKUP 2026** and is intended for educational and competition purposes.

---

<div align="center">

### Made with ❤️ by Karthik Krishnan & Deon George

If you like this project, don't forget to ⭐ the repository!

</div>
