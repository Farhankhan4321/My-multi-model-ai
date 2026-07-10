# My Chat App (ChatGPT + Qwen)

Ek simple Next.js chat interface jisme "+" (attach) icon, mic (voice input) icon,
aur model switcher (ChatGPT / Qwen) diya gaya hai. API keys sirf server-side
environment variables mein rehti hain — kabhi bhi frontend code mein expose nahi hoti.

## Local setup

```bash
npm install
cp .env.local.example .env.local
# .env.local file kholo aur apni real keys daalo
npm run dev
```

Browser mein kholo: http://localhost:3000

## Vercel par deploy karna

1. Ye poora folder GitHub repo mein push karo.
2. https://vercel.com par jao -> "New Project" -> apna GitHub repo import karo.
3. Deploy hone se pehle: **Settings -> Environment Variables** mein ye add karo:
   - `OPENAI_API_KEY` -> apni OpenAI key
   - `QWEN_API_KEY` -> apni Qwen (Alibaba DashScope) key
4. "Deploy" par click karo. Bas — API keys sirf Vercel ke server par rahengi,
   code mein kahin nahi.

## OpenRouter (100+ models, dynamic — kuch bhi hardcode nahi)

- Route: `pages/api/openrouter.js` — actual chat request yahan se jaati hai
- Route: `pages/api/openrouter-models.js` — OpenRouter se **saare available models**
  (100+) live fetch karta hai, har baar page load hone par
- Key: `OPENROUTER_API_KEY` (Vercel env variables mein add karein) — key yahan se milegi: https://openrouter.ai/keys
- UI mein "OpenRouter" select karte hi ek **search box** khulega
  (`components/ModelPicker.js`) jisme aap type karke kisi bhi model ko
  dhoondh sakte ho (GPT, Claude, Gemini, Llama, Mistral, DeepSeek, Qwen-via-OpenRouter, etc.)
- Agar search mein koi model na mile, to jo text type kiya hai wahi **custom model ID**
  ke taur par use ho jayega (Enter dabayein) — matlab naya model list mein add
  hone ka intezar nahi karna, seedha model ID paste karke chala sakte ho.
- Poori model list yahan bhi dekh sakte ho: https://openrouter.ai/models

## Anthropic Claude (direct)

- Route: `pages/api/claude.js`
- Key: `ANTHROPIC_API_KEY` (Vercel env variables mein add karein) — key yahan se milegi: https://console.anthropic.com/settings/keys
- Model dropdown mein Opus 4.8 / Sonnet 5 / Haiku 4.5 milenge

## Groq (super fast inference)

- Routes:
  - `pages/api/groq.js` — chat request
  - `pages/api/groq-models.js` — live model list (Llama, Mixtral, Gemma, etc.)
- Key: `GROQ_API_KEY` (Vercel env variables mein add karein) — free tier key: https://console.groq.com/keys
- Groq bohot tez hai (kam latency) — real-time jaisi feeling deta hai

## ElevenLabs (text-to-speech)

- Routes:
  - `pages/api/elevenlabs.js` — text ko audio (mp3) mein convert karta hai
  - `pages/api/elevenlabs-voices.js` — aapke account ki available voices list karta hai
- Key: `ELEVENLABS_API_KEY` (Vercel env variables mein add karein) — key yahan se milegi: https://elevenlabs.io/app/settings/api-keys
- Har assistant reply ke saath ek **🔊 button** dikhega — click karo to wo reply
  bola jayega (default voice "Rachel"). Voice change karni ho to
  `pages/api/elevenlabs.js` mein `voiceId` default value replace karein, ya
  `elevenlabs-voices` route call karke apni voice IDs dekh lein.

## Google Gemini

- Routes:
  - `pages/api/gemini.js` — chat request
  - `pages/api/gemini-models.js` — aapki key se available Gemini models live fetch karta hai
- Key: `GOOGLE_API_KEY` (Vercel env variables mein add karein) — key yahan se milegi (free tier available): https://aistudio.google.com/apikey
- Dropdown mein "Gemini (Google)" select karte hi wahi searchable model picker khulega
  (gemini-1.5-flash, gemini-1.5-pro, gemini-2.0-flash, etc. — jo bhi aapki key ke liye available ho)

## JSON2Video (auto video generation)

- Routes:
  - `pages/api/json2video.js` — movie JSON template submit karta hai render ke liye
  - `pages/api/json2video-status.js` — render status check karta hai (poll)
- Key: `JSON2VIDEO_API_KEY` (Vercel env variables mein add karein) — key yahan se milegi: https://json2video.com/
- UI mein chat ke upar **"🎬 Video Generator"** button hai jo click karne pe khulta hai
  (`components/VideoGenerator.js`). Ismein aap apna "movie" JSON template paste karke
  "Generate Video" dabayein. Ye har 4 second mein status check karta rehta hai jab tak
  video ready na ho jaye, phir video preview + download link show hota hai.
- Template syntax poori tarah JSON2Video docs follow karta hai (scenes, elements, text,
  images, audio, transitions, etc.): https://json2video.com/docs/api/

## Ads (Adsterra)

- **Banner (320x50):** `components/AdBanner.js` mein hai, header ke neeche dikhta hai.
- **Social bar / native script:** `pages/_document.js` mein hai — har page par background mein load hota hai.
- **Popunder:** `pages/index.js` ke top par `POPUNDER_URL` mein hai — ye page load pe nahi khulta,
  balke jab user pehli baar "Send" button dabata hai tab ek hi baar khulta hai (session ke liye).
  Isko baar baar khulne se rokne ke liye `sessionStorage` use hoti hai.
- Agar aap popunder ko hata na chahein to `triggerPopunderOnce()` ka call
  `sendMessage` function se hata dein.

## Notes

- Mic icon browser ka built-in Speech Recognition use karta hai (best Chrome mein kaam karta hai).
- "+" icon abhi file select karta hai — upload logic aap apni zarurat ke hisaab se
  `pages/index.js` ke `handleFileChange` function mein add kar sakte hain.
- Qwen API DashScope ke OpenAI-compatible endpoint se call hoti hai. Agar aap
  China region use kar rahe hain to `pages/api/qwen.js` mein endpoint URL ko
  `https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions` se replace karein
  (international users `-intl` wala endpoint use karte hain).
