import requests
from django.conf import settings

def send_telegram_message(message: str) -> dict:
    bot_token = settings.TELEGRAM_BOT_TOKEN
    chat_id = settings.TELEGRAM_CHAT_ID

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": message,
        "parse_mode": "Markdown",  # Bạn có thể đổi thành "HTML" nếu muốn
    }

    try:
        response = requests.post(url, data=payload)
        response.raise_for_status()  # nếu có lỗi HTTP sẽ raise
        return response.json()
    except requests.exceptions.RequestException as e:
        # Bạn có thể log lỗi hoặc pass tuỳ mục đích
        print(f"Failed to send telegram message: {e}")
        return {}
