
class FarmMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        farm_id = request.META.get('HTTP_X_FARM_ID')
        request.current_farm_id = int(farm_id) if farm_id and farm_id.isdigit() else None
        return self.get_response(request)