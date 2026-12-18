# يجلب مشاهدات ويكيبيديا اليومية لصفحات أدوات الذكاء الاصطناعي خلال آخر 7 أيام،
# يرتب الأدوات تنازليًا حسب المشاهدات (مؤشر الاهتمام/الاستخدام اليومي)،
# ويكتب tools.json بالصيغة التي يقرأها الإكستنشن.

import json
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, timedelta

WIKI_API = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/{article}/daily/{start}/{end}"
OUTPUT = "tools.json"
DAYS = 7
USER_AGENT = "ai-tools-rank-extension/1.0 (contact: github.com/bard50207-ui)"

TOOLS = [
    {"name": "ChatGPT", "url": "https://chatgpt.com", "article": "ChatGPT"},
    {"name": "Google Gemini", "url": "https://gemini.google.com", "article": "Google_Gemini"},
    {"name": "Claude", "url": "https://claude.ai", "article": "Claude_(language_model)"},
    {"name": "Microsoft Copilot", "url": "https://copilot.microsoft.com", "article": "Microsoft_Copilot"},
    {"name": "DeepSeek", "url": "https://chat.deepseek.com", "article": "DeepSeek"},
    {"name": "Grok", "url": "https://grok.com", "article": "Grok_(chatbot)"},
    {"name": "Perplexity", "url": "https://www.perplexity.ai", "article": "Perplexity_AI"},
    {"name": "Character.AI", "url": "https://character.ai", "article": "Character.AI"},
    {"name": "Grammarly", "url": "https://www.grammarly.com", "article": "Grammarly"},
    {"name": "Notion AI", "url": "https://www.notion.so/product/ai", "article": "Notion_(productivity_software)"},
    {"name": "NotebookLM", "url": "https://notebooklm.google.com", "article": "NotebookLM"},
    {"name": "Midjourney", "url": "https://www.midjourney.com", "article": "Midjourney"},
    {"name": "Adobe Firefly", "url": "https://firefly.adobe.com", "article": "Adobe_Firefly"},
    {"name": "Canva AI", "url": "https://www.canva.com/ai-image-generator", "article": "Canva"},
    {"name": "Leonardo AI", "url": "https://leonardo.ai", "article": "Leonardo.Ai"},
    {"name": "Runway", "url": "https://runwayml.com", "article": "Runway_(company)"},
    {"name": "Sora", "url": "https://sora.com", "article": "Sora_(text-to-video_model)"},
    {"name": "Synthesia", "url": "https://www.synthesia.io", "article": "Synthesia_(company)"},
    {"name": "GitHub Copilot", "url": "https://github.com/features/copilot", "article": "GitHub_Copilot"},
    {"name": "Cursor", "url": "https://cursor.com", "article": "Cursor_(code_editor)"},
    {"name": "ElevenLabs", "url": "https://elevenlabs.io", "article": "ElevenLabs"},
    {"name": "Suno", "url": "https://suno.com", "article": "Suno_AI"},
]

END = date.today() - timedelta(days=1)
START = END - timedelta(days=DAYS - 1)


def fetch_views(article):
    url = WIKI_API.format(
        article=urllib.parse.quote(article, safe=""),
        start=START.strftime("%Y%m%d"),
        end=END.strftime("%Y%m%d"),
    )
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                items = json.load(res).get("items", [])
            break
        except urllib.error.HTTPError as exc:
            if exc.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(5 * (attempt + 1))
                continue
            print(f"WARN {article}: {exc}")
            return 0
        except Exception as exc:
            print(f"WARN {article}: {exc}")
            return 0
    time.sleep(2)
    return sum(item.get("views", 0) for item in items)


def main():
    ranked = []
    for tool in TOOLS:
        views = fetch_views(tool["article"])
        ranked.append({**tool, "views": views})
        print(f'{tool["name"]}: {views}')

    ranked.sort(key=lambda t: t["views"], reverse=True)
    data = [{"url": t["url"], "name": t["name"], "desc": str(t["views"]) + " مشاهدة ويكيبيديا آخر 7 أيام"} for t in ranked]
    with open(OUTPUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"wrote {OUTPUT} with {len(data)} tools")


if __name__ == "__main__":
    main()
