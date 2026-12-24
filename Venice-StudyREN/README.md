# StudyREN — ডিপ্লয় গাইড

## ১. ব্যাকআপ
পুরনো index.html এর নাম দিয়ে রাখুন `index.old.html`।

## ২. নতুন ফাইল বসান
index.html, server/, README.md — এই ফোল্ডার স্ট্রাকচার মেনে রাখুন।
লোগো ও rain.png একই ফোল্ডারে থাকবে।

## ৩. Firebase
- Realtime Database → Rules:
{
  "rules": {
    ".read": true,
    "keys": { "$key": { ".write": true,
      "deviceId": { ".validate": "!data.exists() || data.val() === newData.val()" } } },
    "platforms": { ".write": true }
  }
}
- platforms নোডে আপনার প্ল্যাটফর্ম/কোর্স/ফোল্ডার যোগ করুন (Admin Panel দিয়ে)।
- keys নোডে প্রতি কোর্সের জন্য আলাদা key বানান, ফিল্ড: active, studentName, platformId, courseId, courseTitle।

## ৪. (ঐচ্ছিক) নিজের স্ট্রিম সার্ভার
1. VPS-এ Node 18+ আর yt-dlp ইনস্টল করুন: `sudo apt install nodejs npm && pipx install yt-dlp`
2. server/ ফোল্ডারে: `npm install && node server.js`
3. Nginx/pm2 দিয়ে https ডোমেইনে চালান।
4. index.html-এ `const SR_STREAM_API = "https://api.yourdomain.com";` বসান।

## ৫. ডিপ্লয়
Netlify / Vercel / Firebase Hosting / GitHub Pages — যেকোনো স্ট্যাটিক হোস্টে index.html আপলোড করুন।

## ৬. টেস্ট
- ভিডিওতে টাইটেল/চ্যানেল/লোগো দেখা যায় কি না
- স্কিপ, স্পিড, ভলিউম, ফুলস্ক্রিন
- মোবাইলে ডাবল-ট্যাপ
- ভুল key, সঠিক key, অন্য ডিভাইসের key
- ইন্টারনেট বন্ধ করে প্লে