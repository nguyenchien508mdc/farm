from .base import BaseApprovalRequestRepository
from approval.models import ApprovalRequest


class PostgresApprovalRequestRepository(BaseApprovalRequestRepository):
    def get_all(self):
        return ApprovalRequest.objects.all()

    def get_by_id(self, id):
        return ApprovalRequest.objects.filter(id=id).first()

    def create(self, data):
        return ApprovalRequest.objects.create(**data)

    def update(self, id, data):
        obj = self.get_by_id(id)
        for key, value in data.items():
            setattr(obj, key, value)
        obj.save()
        return obj

    def delete(self, id):
        return ApprovalRequest.objects.filter(id=id).delete()