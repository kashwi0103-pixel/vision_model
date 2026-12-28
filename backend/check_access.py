"""Exercise hosted access settings in process. No network listener or cloud calls."""
import os
import secrets
import tempfile
from contextlib import closing

from fastapi.testclient import TestClient


def check():
    origin = "https://inspection.example.invalid"
    invite = secrets.token_urlsafe()
    with tempfile.TemporaryDirectory() as folder:
        os.environ.update(AUTOCHECK_ORIGIN=origin, AUTOCHECK_DATA_DIR=folder,
                          AUTOCHECK_REGISTRATION_CODE=invite)
        from .main import app, db, initialize, accounts
        app.state.db = db
        initialize()
        with closing(TestClient(app, base_url=origin)) as client:
            options = client.get('/auth/options').json()
            assert options == dict(demo=False, registration=True, invite=True)
            assert client.post('/auth/demo', json={}).status_code == 403
            assert client.get('/auth/me', headers={'host':'localhost'}).status_code == 400
            assert client.get('/auth/me', headers={'origin':'http://localhost:5173'}).status_code == 403
            data = dict(email="tester@example.invalid", name="Test User", password=secrets.token_urlsafe(),
                        role="Expert Reviewer")
            assert client.post('/auth/signup', json=data).status_code == 403
            response = client.post('/auth/signup', json={**data, "invite":invite}, headers={'origin':origin})
            assert response.status_code == 201
            session = response.headers['set-cookie'].lower()
            assert all(flag in session for flag in ['secure', 'httponly', 'samesite=strict', '__host-'])
            assert client.get('/vision/inspections').json() == []
            assert client.post('/auth/logout',json={}).status_code == 200
            assert client.get('/vision/inspections').status_code == 401
            accounts.INVITE = ''
            assert not client.get('/auth/options').json()['registration']
            assert client.post('/auth/signup', json={**data, "invite":invite}).status_code == 403
            print('Restricted registration, demo disabled, origin, host and session checks OK')


if __name__ == '__main__':
    check()
