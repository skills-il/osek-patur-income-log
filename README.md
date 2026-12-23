# יומן הכנסות לעוסק פטור

יומן שרושמים בו הכנסות לאורך השנה, ורואים כמה נשאר עד תקרת העוסק הפטור ואיפה תסתיים השנה.
נבנה על ידי [Skills IL](https://agentskills.co.il) מתוך [app-template](https://github.com/skills-il/app-template).

**אינו ייעוץ מס ואינו דוח שהוגש.** היומן מחבר את מה שרשמתם. הסכום המחייב הוא של רשות המסים.

[דוגמה חיה](https://osek-patur-income-log.vercel.app), עם נתונים מומצאים.

## להקים העתק משלכם

ההעתק רץ בחשבונות שלכם, והנתונים נשארים אצלכם. יש שתי דרכים:

| | עם מסד נתונים | בלי מסד נתונים |
|---|---|---|
| איפה היומן נשמר | בחשבון Supabase שלכם | בדפדפן, במכשיר אחד |
| כניסה עם סיסמה | כן | אין צורך |
| טלפון ומחשב רואים אותו יומן | כן | לא |
| מה צריך | חשבון GitHub, Vercel ו-Supabase | חשבון GitHub ו-Vercel, או רק מחשב |

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fskills-il%2Fosek-patur-income-log&project-name=osek-patur-income-log&env=SETUP_CODE&envDescription=%D7%A7%D7%95%D7%93%20%D7%94%D7%A7%D7%9E%D7%94%20%D7%A9%D7%AA%D7%9E%D7%A6%D7%99%D7%90%D7%95%20%D7%91%D7%A2%D7%A6%D7%9E%D7%9B%D7%9D%2C%208%20%D7%AA%D7%95%D7%95%D7%99%D7%9D%20%D7%9C%D7%A4%D7%97%D7%95%D7%AA.%20%D7%A9%D7%9E%D7%A8%D7%95%20%D7%90%D7%95%D7%AA%D7%95%3A%20%D7%91%D7%9B%D7%A0%D7%99%D7%A1%D7%94%20%D7%94%D7%A8%D7%90%D7%A9%D7%95%D7%A0%D7%94%20%D7%9C%D7%90%D7%AA%D7%A8%20%D7%94%D7%97%D7%93%D7%A9%20%D7%AA%D7%AA%D7%91%D7%A7%D7%A9%D7%95%20%D7%9C%D7%9B%D7%AA%D7%95%D7%91%20%D7%90%D7%95%D7%AA%D7%95%2C%20%D7%9B%D7%93%D7%99%20%D7%A9%D7%A8%D7%A7%20%D7%90%D7%AA%D7%9D%20%D7%AA%D7%95%D7%9B%D7%9C%D7%95%20%D7%9C%D7%99%D7%A6%D7%95%D7%A8%20%D7%90%D7%AA%20%D7%94%D7%97%D7%A9%D7%91%D7%95%D7%9F&envLink=https%3A%2F%2Fgithub.com%2Fskills-il%2Fosek-patur-income-log%2Fblob%2Fmain%2Fdocs%2Fsetup.md&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22supabase%22%2C%22productSlug%22%3A%22supabase%22%2C%22protocol%22%3A%22storage%22%7D%5D)

הכפתור מקים את האפליקציה עם מסד נתונים, ומבקש מכם לבחור **קוד הקמה**. הטבלאות נוצרות לבד. כשהיא
מוכנה, פתחו את הכתובת וצרו חשבון עם הקוד: **החשבון הזה הוא הבעלים, ואחריו אי אפשר להירשם.**

המדריך המלא, צעד אחר צעד: [docs/setup.md](docs/setup.md). העתק לא מתעדכן לבד: [docs/updating.md](docs/updating.md).

## לשנות אותו

ההעתק שלכם, ואפשר לשנות בו הכול. פתחו אותו עם סוכן קוד (Claude Code, Cursor, Codex) וכתבו לו בעברית
מה אתם רוצים. [PROMPTS.md](PROMPTS.md) נותן התחלות, ו-[docs/changing.md](docs/changing.md) מסביר איפה כל דבר נמצא.

## In English

An income log for an Israeli VAT-exempt dealer (osek patur). Next.js, with Supabase (Postgres and
sign-in) or with the browser's own storage. It chooses by itself: with the Supabase settings
present it uses the database, without them the browser.

```
npm install
npm run dev
```

This runs it with browser storage and nothing to configure. [docs/changing.md](docs/changing.md)
covers the database, the code map and the tests, and [SPEC.md](SPEC.md) says exactly what is counted
and which law it follows.

## License

MIT
