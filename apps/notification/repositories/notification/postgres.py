from .base import BaseNotificationRepository
from notification.models import Notification


class PostgresNotificationRepository(BaseNotificationRepository):
    def get_all(self):
        return Notification.objects.all()

    def get_by_id(self, id):
        return Notification.objects.filter(id=id).first()

    def create(self, data):
        return Notification.objects.create(**data)

    def update(self, id, data):
        obj = self.get_by_id(id)
        for key, value in data.items():
            setattr(obj, key, value)
        obj.save()
        return obj

    def delete(self, id):
        return Notification.objects.filter(id=id).delete()