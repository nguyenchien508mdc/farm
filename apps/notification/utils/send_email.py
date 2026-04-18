from django.core.mail import send_mail
from django.conf import settings

def send_email(subject: str, message: str, recipient_list: list[str], from_email: str = None) -> bool:
    """
    Gửi email với subject, message, đến danh sách recipient_list.
    Trả về True nếu gửi thành công, False nếu lỗi.
    """
    if from_email is None:
        from_email = settings.DEFAULT_FROM_EMAIL

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=from_email,
            recipient_list=recipient_list,
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Error sending email to {recipient_list}: {e}")
        return False
