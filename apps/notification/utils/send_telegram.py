import requests
from django.conf import settings

TELEGRAM_BOT_TOKEN = getattr(settings, 'TELEGRAM_BOT_TOKEN', None)

def send_telegram_message(message: str, chat_id: str = None, token: str = None) -> bool:

    if token is None:
        token = TELEGRAM_BOT_TOKEN
    
    telegram_api_url = f'https://api.telegram.org/bot{token}/sendMessage'

    if chat_id is None:
        chat_id = getattr(settings, 'TELEGRAM_CHAT_ID', None)

    payload = {
        'chat_id': chat_id,
        'text': message,
        'parse_mode': 'HTML',
    }

    try:
        response = requests.post(telegram_api_url, data=payload)
        response.raise_for_status()
        result = response.json()
        return result.get('ok', False)
    except requests.exceptions.HTTPError as e:
        print(f"Lỗi HTTP khi gửi Telegram: {e}")
        print(f"Response content: {response.text}")
        return False
    except Exception as e:
        print(f"Lỗi khi gửi Telegram: {e}")
        return False

