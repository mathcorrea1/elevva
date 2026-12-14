import base64
from io import BytesIO
from PIL import Image
from sqlalchemy import select
from test_flows import client, headers
from app.core.database import session
from app.main import app
from app.features import models as m


def photo(color='blue', size=(80, 60)):
    output = BytesIO()
    Image.new('RGB', size, color).save(output, format='PNG')
    return base64.b64encode(output.getvalue()).decode()


def test_parent_avatar_is_sanitized_persistent_and_isolated(client):
    value = photo(size=(600, 400))
    result = client.put('/me/avatar', json={'image_base64': value}, headers=headers('A', 'avatar'))
    assert result.status_code == 200 and result.json() == {'updated': True}
    uri = client.get('/me', headers=headers('A')).json()['avatar_uri']
    assert uri.startswith('data:image/jpeg;base64,') and len(uri) < 100_000
    with Image.open(BytesIO(base64.b64decode(uri.split(',')[1]))) as image:
        assert max(image.size) == 256 and image.format == 'JPEG' and not image.getexif()
    assert client.get('/me', headers=headers('B')).json()['avatar_uri'] is None
    assert client.patch('/me', json={'display_name': 'Ana', 'profession': 'guardian'}, headers=headers('A')).status_code == 200
    assert client.get('/me', headers=headers('A')).json()['avatar_uri'] == uri


def test_avatar_retry_never_replays_an_old_photo_and_removal_keeps_identity(client):
    first = {'image_base64': photo()}
    assert client.put('/me/avatar', json=first, headers=headers('A', 'first')).status_code == 200
    assert client.put('/me/avatar', json={'image_base64': photo('red')}, headers=headers('A', 'second')).status_code == 200
    latest = client.get('/me', headers=headers('A')).json()['avatar_uri']
    assert client.put('/me/avatar', json=first, headers=headers('A', 'first')).status_code == 200
    assert client.get('/me', headers=headers('A')).json()['avatar_uri'] == latest
    assert client.put('/me/avatar', json={'image_base64': None}, headers=headers('A', 'clear')).status_code == 200
    profile = client.get('/me', headers=headers('A')).json()
    assert profile['avatar_uri'] is None and profile['id'] == 'test-A'
    for db in app.dependency_overrides[session]():
        receipts = db.scalars(select(m.Command).where(m.Command.adult_id == 'test-A'))
        assert all('data:image' not in str(r.response) for r in receipts)


def test_avatar_rejects_invalid_images_and_arbitrary_account_target(client):
    for value in ('not-base64', base64.b64encode(b'<svg/>').decode(), photo(size=(4100, 4100))):
        result = client.put('/me/avatar', json={'image_base64': value}, headers=headers('A', 'bad-' + str(len(value))))
        assert result.status_code == 422
    assert client.put('/me/avatar', json={'image_base64': photo(), 'adult_id': 'test-B'}, headers=headers()).status_code == 422
    assert client.put('/me/avatar', json={'image_base64': photo()},
                      headers={'Authorization': 'Bearer learner.not-an-adult'}).status_code == 401
    assert client.get('/me', headers=headers('A')).json()['avatar_uri'] is None
