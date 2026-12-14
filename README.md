# InkTrail Magazine — Blog / Magazine

A complete, realistic online magazine: editorial masthead front page with lead story and editors' picks, 24 full articles across 8 topics by 8 staff writers, article pages with reading progress, claps, bookmarks, responses, text-size controls and share, topic and writer directories with follow, archive search/filter/sort, subscription plans with promo-code checkout and a 5-free-articles monthly allowance, a contributor writing studio with autosaving drafts that publishes live, and a personal dashboard.

## Working systems (front-end, localStorage)
- Sign up / sign in / forgot password (passwords stored only as a salted hash in the browser, never sent anywhere)
- Bookmarks/reading list, reading history, claps, comments with likes, follow topics & writers
- Subscription checkout (Reader free / Member $6 / Patron $14, SUNDAY20 promo), cancel from dashboard
- Write & publish your own stories (draft autosave, word count), delete from dashboard
- Notifications, profile settings, dark/light theme, form validation and toast notifications

## Structure
Static HTML/CSS/JS, GitHub Pages compatible. Pages: index, articles, article, topics, authors, author, search, write, subscribe, dashboard, login, signup, forgot, about, contact, faq. Shared logic in `app.js`, content in `data.js`, photographs in `images/` (see `images/SOURCES.md`).
