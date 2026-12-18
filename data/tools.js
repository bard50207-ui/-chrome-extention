// القائمة المنسّقة الثابتة: أدوات الذكاء الاصطناعي الأكثر استخدامًا.
// الترتيب يعتمد على حجم الاستخدام/الزيارات المعلن عنه بشكل واسع، ويُحدَّث يدويًا.
// LAST_UPDATED تتغير مع كل تحديث للقائمة وتظهر للمستخدم.

const LAST_UPDATED = "2025-06-01";

const CATEGORIES = [
  { id: "all", label: "الكل" },
  { id: "chat", label: "محادثة" },
  { id: "writing", label: "كتابة" },
  { id: "image", label: "صور" },
  { id: "video", label: "فيديو" },
  { id: "code", label: "كود" },
  { id: "audio", label: "صوت" },
  { id: "search", label: "بحث" },
  { id: "productivity", label: "إنتاجية" }
];

const TOOLS = [
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", category: "chat", desc: "المساعد المحادثي الأشهر عالميًا من OpenAI: كتابة، تحليل، برمجة، وصور." },
  { id: "gemini", name: "Google Gemini", url: "https://gemini.google.com", category: "chat", desc: "مساعد جوجل متكامل مع البحث وGmail وDocs وتوليد الصور." },
  { id: "claude", name: "Claude", url: "https://claude.ai", category: "chat", desc: "مساعد Anthropic القوي في الكتابة الطويلة وتحليل المستندات والبرمجة." },
  { id: "copilot", name: "Microsoft Copilot", url: "https://copilot.microsoft.com", category: "chat", desc: "مساعد مايكروسوفت المدمج في Windows وOffice مع نتائج البحث الحية." },
  { id: "deepseek", name: "DeepSeek", url: "https://chat.deepseek.com", category: "chat", desc: "نموذج صيني مفتوح قوي في البرمجة والاستدلال، مجاني بالكامل." },
  { id: "grok", name: "Grok", url: "https://grok.com", category: "chat", desc: "مساعد xAI المرتبط بمنصة X، بأسلوب مباشر ووصول لأحدث المنشورات." },
  { id: "perplexity", name: "Perplexity", url: "https://www.perplexity.ai", category: "search", desc: "محرك إجابات مدعوم بالـ AI مع استشهادات بمصادر حية." },
  { id: "character_ai", name: "Character.AI", url: "https://character.ai", category: "chat", desc: "شخصيات محادثية افتراضية للترفيه والمحاكاة." },
  { id: "grammarly", name: "Grammarly", url: "https://www.grammarly.com", category: "writing", desc: "تصحيح وتحسين الكتابة الإنجليزية داخل أي موقع أو تطبيق." },
  { id: "notion_ai", name: "Notion AI", url: "https://www.notion.so/product/ai", category: "productivity", desc: "تلخيص وكتابة وتنظيم الملاحظات والمشاريع داخل Notion." },
  { id: "notebooklm", name: "NotebookLM", url: "https://notebooklm.google.com", category: "productivity", desc: "مستنداتك تصبح مساعدًا بحثيًا وملخصات وبودكاست صوتي." },
  { id: "midjourney", name: "Midjourney", url: "https://www.midjourney.com", category: "image", desc: "الأشهر في توليد الصور الفنية عالية الجودة من الوصف." },
  { id: "firefly", name: "Adobe Firefly", url: "https://firefly.adobe.com", category: "image", desc: "توليد وتحرير الصور بشكل تجاري آمن ومدمج مع Adobe." },
  { id: "canva_ai", name: "Canva AI", url: "https://www.canva.com/ai-image-generator", category: "image", desc: "تصميم سريع بالسحب والإفلات مع توليد صور ونصوص بالـ AI." },
  { id: "leonardo", name: "Leonardo AI", url: "https://leonardo.ai", category: "image", desc: "توليد صور بأكواد وأساليب متعددة، مناسب للألعاب والتصميم." },
  { id: "runway", name: "Runway", url: "https://runwayml.com", category: "video", desc: "توليد وتحرير الفيديو بالـ AI، رائد تقنية Gen-3." },
  { id: "sora", name: "Sora", url: "https://sora.com", category: "video", desc: "توليد فيديو واقعي من وصف نصي من OpenAI." },
  { id: "synthesia", name: "Synthesia", url: "https://www.synthesia.io", category: "video", desc: "فيديوهات تدريب بشرائح افتراضية تتكلم بعشرات اللغات." },
  { id: "github_copilot", name: "GitHub Copilot", url: "https://github.com/features/copilot", category: "code", desc: "إكمال الكود وكتابة الشرح داخل المحرر، الأوسع استخدامًا بين المطورين." },
  { id: "cursor", name: "Cursor", url: "https://cursor.com", category: "code", desc: "محرر كود مبني على الـ AI يعدّل المشروع بالكامل بأوامر طبيعية." },
  { id: "v0", name: "v0", url: "https://v0.dev", category: "code", desc: "توليد واجهات React جاهزة من وصف نصي من Vercel." },
  { id: "elevenlabs", name: "ElevenLabs", url: "https://elevenlabs.io", category: "audio", desc: "تحويل النص لصوت طبيعي ونسخ الصوت، الأشهر في التعليق الصوتي." },
  { id: "suno", name: "Suno", url: "https://suno.com", category: "audio", desc: "تأليف أغانٍ كاملة بكلمات وموسيقى من وصف نصي." }
];
