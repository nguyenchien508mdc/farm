import pytest
from rest_framework.test import APIClient
from django.urls import reverse
from rest_framework import status
from django.contrib.auth import get_user_model

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def auth_client(api_client):
    User = get_user_model()
    username = "chien"
    password = "anhchien1"

    # Kiểm tra user đã tồn tại chưa
    if not User.objects.filter(username=username).exists():
        User.objects.create_user(username=username, password=password)

    # Đăng nhập lấy token
    url = reverse('token_obtain_pair')
    login_data = {"username": username, "password": password}
    response = api_client.post(url, data=login_data, format='json')

    assert response.status_code == status.HTTP_200_OK, "Login failed, kiểm tra user/pass tồn tại hoặc tạo thành công"
    token = response.json().get('access')
    assert token is not None

    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    return api_client

@pytest.mark.django_db
def test_list_crops_and_get_detail(auth_client):
    url_list = reverse('crops-list')
    response = auth_client.get(url_list)
    assert response.status_code == status.HTTP_200_OK

    data = response.json()
    print(data)
    assert 'data' in data
    crop_list = data['data']
    print(crop_list)
    assert isinstance(crop_list, list)
    assert len(crop_list) > 0, "Không có crop nào trong DB"

    crop_id = crop_list[0]['id']

    url_detail = reverse('crops-detail', args=[crop_id])
    response_detail = auth_client.get(url_detail)
    assert response_detail.status_code == status.HTTP_200_OK

    data_detail = response_detail.json()
    assert data_detail['id'] == crop_id
    assert 'variety' in data_detail
    assert 'status' in data_detail
