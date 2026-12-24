import feedparser
import json
import requests
from bs4 import BeautifulSoup
from html.parser import HTMLParser
from googlenewsdecoder import gnewsdecoder

RSS_URLS = {
"AI": "https://news.google.com/rss/search?q=AI+ニュース&hl=ja&gl=JP&ceid=JP:ja",
"スマートフォン": "https://news.google.com/rss/search?q=スマートフォン&hl=ja&gl=JP&ceid=JP:ja",
"PC": "https://news.google.com/rss/search?q=パソコン+PC&hl=ja&gl=JP&ceid=JP:ja",
"ゲーム・VR": "https://news.google.com/rss/search?q=ゲーム+VR&hl=ja&gl=JP&ceid=JP:ja",
"ガジェット": "https://news.google.com/rss/search?q=ガジェット&hl=ja&gl=JP&ceid=JP:ja",
"Apple": "https://news.google.com/rss/search?q=Apple+iPhone&hl=ja&gl=JP&ceid=JP:ja",
"ガジェット：オーディオ": "https://news.google.com/rss/search?q=イヤホン+OR+ヘッドホン&hl=ja&gl=JP&ceid=JP:ja",
"ガジェット：PC周辺機器": "https://news.google.com/rss/search?q=キーボード+OR+マウス+OR+モニター&hl=ja&gl=JP&ceid=JP:ja",
"ガジェット：スマートデバイス": "https://news.google.com/rss/search?q=スマートウォッチ+OR+スマートグラス&hl=ja&gl=JP&ceid=JP:ja",
"ガジェット：カメラ": "https://news.google.com/rss/search?q=デジタルカメラ+OR+アクションカメラ&hl=ja&gl=JP&ceid=JP:ja",
"ガジェット：充電機器": "https://news.google.com/rss/search?q=モバイルバッテリー+OR+充電器+OR+USBハブ&hl=ja&gl=JP&ceid=JP:ja"
}


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.text = []

    def handle_data(self, data):
        self.text.append(data)

def clean_html(html):
    parser = TextExtractor()
    parser.feed(html or "")
    return " ".join(parser.text).strip()

def decode_news_url(url):
    try:
        result = gnewsdecoder(url)

        if result.get("success"):
            return result["decoded_url"]

        print("URL変換失敗:", result)
        return url

    except Exception as e:
        print("変換エラー:", e)
        return url

def get_image_url(url):
        try:
           headers = {
            "User-Agent": "Mozilla/5.0"
        }

           response = requests.get(
            url,
            headers=headers,
            timeout=10
        )
           print(response.url)
           print(response.text[:500])

           final_url = response.url
           print("移動先URL:", final_url)
           print("ステータスコード:", response.status_code)

           soup = BeautifulSoup(response.text, "html.parser")

           image = soup.find("meta", property="og:image")

           if image and image.get("content"):
            image_url = image["content"]
            if image_url.startswith("http"):
                return image_url

           image = soup.find(
            "meta",
            attrs={"name": "twitter:image"}
        )

           if image and image.get("content"):
            image_url = image["content"]
            if image_url.startswith("http"):
                return image_url

           return ""

        except Exception:
           return ""

news_list = []

news_list = []

for category, url in RSS_URLS.items():
    feed = feedparser.parse(url)
    print(category, len(feed.entries), "件")

    for entry in feed.entries[:10]:
        original_url = decode_news_url(entry.get("link", ""))

        print("変換後URL:", original_url)
        source_info = entry.get("source", {})
        source = source_info.get("title", "配信元不明")

        summary = clean_html(
        entry.get("summary", entry.get("description", ""))
        )

        news_list.append({
            "category": category,
            "title": entry.get("title", "タイトルなし"),
            "source": source,
            "summary": summary,
            "image": get_image_url(original_url),
            "link": original_url,
            "date": entry.get("published", "")
        })


with open("news.json", "w", encoding="utf-8") as file:
    json.dump(news_list, file, ensure_ascii=False, indent=4)

print(f"\nニュースを{len(news_list)}件保存しました！")