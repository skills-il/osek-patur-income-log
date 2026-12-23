---
name: osek-patur-income-log
description: אינו ייעוץ מס ואינו דוח שהוגש. יומן הכנסות לעוסק פטור. רושמים כל הכנסה לאורך השנה, ורואים כמה נשאר עד התקרה ואיפה תסתיים השנה בקצב הזה.
name_en: Exempt Dealer Income Log
description_en: |
  Not tax advice, and not a filed report. A personal log for Israeli exempt dealers (osek patur): record each payment as it comes in and see, all year, how much is left before the yearly ceiling.

  - See how much you have recorded this year and how much is left.
  - Get an estimate of where the year will end at the current pace, and a warning before you pass the ceiling.
  - Sales of business equipment are recorded separately and not counted in turnover.
  - At year end, get a summary for the January declaration and a file for Excel.

  Your data is kept in a database in your own account, behind a password. You can also run it without a database, and then it stays only in your browser.

  The app itself is in Hebrew. The demo shows sample data only and saves nothing you enter.
license: MIT
template: skills-il/app-template@1
stack: nextjs
deploy:
  env:
    - name: SETUP_CODE
      description: "קוד הקמה שתמציאו בעצמכם, 8 תווים לפחות. שמרו אותו: בכניסה הראשונה לאתר החדש תתבקשו לכתוב אותו, כדי שרק אתם תוכלו ליצור את החשבון"
      required: true
    - name: NEXT_PUBLIC_SUPABASE_URL
      description: "Supabase project address. Filled in by Vercel when Supabase is connected."
      required: false
    - name: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      description: "Supabase public key. Filled in by Vercel."
      required: false
    - name: SUPABASE_SECRET_KEY
      description: "Supabase secret key, server only. Creates the owner's account. Filled in by Vercel."
      required: false
    - name: POSTGRES_URL_NON_POOLING
      description: "Database address, server only. Creates the tables on deploy. Filled in by Vercel."
      required: false
  integrations: [supabase]
demo:
  url: https://osek-patur-income-log.vercel.app
  mode: sample-data
rules: file
legal_domain: tax
category: tax-and-finance
data:
  personal: [income, client_name, email]
  stored_in: user-database
egress: []
---

# יומן הכנסות לעוסק פטור

יומן אישי שחוזרים אליו לאורך כל השנה: רושמים הכנסה כשהיא מגיעה, והיומן נשמר במסד נתונים בחשבון שלכם, עם כניסה בסיסמה. אפשר גם בלי מסד נתונים, ואז הוא נשמר בדפדפן.

## מה היא עושה

- מראה כמה רשמתם השנה וכמה נשאר עד התקרה.
- מעריכה איפה תסתיים השנה אם הקצב יימשך, ומתריעה לפני שעוברים את התקרה.
- מפרידה מכירת ציוד של העסק, שלא נספרת במחזור.
- בשנה הראשונה מחשבת את הממוצע החודשי כפול 12, שלפיו קובעים את הסיווג לשנה הבאה.
- מכינה סיכום שנתי להצהרה בינואר, וקובץ לאקסל.

## למי היא מיועדת

לעוסקים פטורים שרוצים לדעת איפה הם עומדים לפני סוף השנה.
