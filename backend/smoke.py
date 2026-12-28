"""API test using a real authorized image, the GPU and a temporary archive."""
import base64
import os
import secrets
from pathlib import Path
import sys
import tempfile
import time
from fastapi.testclient import TestClient


def smoke(photo):
    with tempfile.TemporaryDirectory() as folder:
        os.environ['AUTOCHECK_DATA_DIR'] = folder
        from .main import app, DATA
        assert DATA == Path(folder)
        with TestClient(app, base_url="http://127.0.0.1:8766") as client:
            health = client.get('/health')
            assert health.status_code == 200, health.text
            print(health.json(), flush=True)
            assert client.get('/vision/inspections').status_code == 401
            credentials = dict(email='inspector@example.invalid', password=secrets.token_urlsafe(16))
            registration = dict(**credentials, name='Integration test', role='Field Inspector')
            assert client.post('/auth/signup', json=registration).status_code == 201
            assert client.post('/auth/signup', json=registration).status_code == 409
            uid = client.get('/auth/me').json()['id']
            assert client.get('/vision/inspections').json() == []
            assert client.get('/vision/inspections', headers={'origin':'https://example.org'}).status_code == 403
            assert client.options('/vision/jobs', headers={'origin':'http://localhost:5173',
                'access-control-request-method':'POST','access-control-request-headers':'content-type'}).status_code == 200
            for part,roi in [('side_panel',[.125,.125,.875,.875]),('front_mudguard',[0,0,1,1])]:
                payload = dict(mode='real',localizer=health.json()['localizer'],part=part,
                               save=True,confirmed=True,roi=roi,inspector='Integration test',
                               qwen=part=='side_panel' and health.json()['qwen'],
                               image=base64.b64encode(photo.read_bytes()).decode())
                for bad in [dict(mode='synthetic'),dict(confirmed=False),dict(save=False),
                            dict(roi=[0,0,0,1]),dict(localizer='other'),dict(image='bad')]:
                    assert client.post('/vision/jobs',json=payload|bad).status_code==422
                r=client.post('/vision/jobs',json=payload)
                assert r.status_code==202,r.text
                job=r.json()
                limit=time.monotonic()+600
                while job['state'] in ('RUNNING','QUEUED'):
                    assert time.monotonic()<limit
                    time.sleep(.2)
                    job=client.get('/vision/jobs/'+job['job_id']).json()
                assert job['state']=='COMPLETED',job
                result=job['result']
                assert result['pipeline_version']==payload['localizer']
                assert result['decision'] is None and result['human_review_required']
                assert len(result['observations'])==3
                if payload['qwen']:
                    assert result['qwen']['state']=='completed', result
                    print('Qwen', [o['qwen'] for o in result['observations']],flush=True)
                else:
                    assert 'qwen' not in result
                for obs in result['observations']:
                    x,y,r,b=obs['bbox_original_normalized']
                    assert roi[0]-.01<=x<r<=roi[2]+.01 and roi[1]-.01<=y<b<=roi[3]+.01
                assert client.get('/vision/evidence/'+job['evidence_id']).content.startswith(b'\x89PNG')
                review=dict(job_id=job['job_id'],author='Reviewer',text='Recheck',kind='review',decision='follow_up')
                for bad in [dict(text=' '), dict(kind='note'), dict(decision='unknown'), dict(author=' ')]:
                    assert client.post('/vision/notes', json=review | bad).status_code == 400
                note = dict(job_id=job['job_id'], author='Inspector', kind='note', text='Evidence check')
                assert client.post('/vision/notes', json=note).status_code == 201
                assert client.post('/vision/notes', json=note | dict(mime='audio/ogg', audio='YmFk')).status_code == 400
                assert client.post('/vision/notes',json=review).status_code==201
                assert client.post('/vision/notes',json=review|dict(decision='reviewed')).status_code==201
                saved=client.get('/vision/inspections').json()[0]
                assert saved['result']==result and saved['notes'][-1]['decision']=='reviewed'
                assert saved['inspector']==payload['inspector']
                print(part,roi,'OK',flush=True)
            assert len(client.get('/vision/inspections').json())==2
            from .main import initialize, save_job
            save_job(dict(job_id='interrupted', state='RUNNING', owner_id=uid))
            initialize()
            assert client.get('/vision/jobs/interrupted').json()['state'] == 'FAILED'
            assert client.get('/vision/jobs/' + job['job_id']).json()['result'] == result
            print('Archive recovery OK', flush=True)
            assert client.post('/auth/logout', json={}).status_code == 200
            assert client.get('/auth/me').status_code == 401
            assert client.post('/auth/login', json=credentials | dict(password=secrets.token_hex())).status_code == 401
            assert client.post('/auth/demo', json={}).json()['isDemo']
            assert client.get('/vision/inspections').json() == []
            assert client.get('/vision/jobs/' + job['job_id']).status_code == 404
            assert client.get('/vision/evidence/' + job['evidence_id']).status_code == 404
            assert client.post('/vision/notes', json=review).status_code == 404
            assert client.post('/auth/login', json=credentials).json()['id'] == uid
            assert client.get('/vision/jobs/' + job['job_id']).json()['result'] == result
            print('Login and archive isolation OK', flush=True)
            path = '/vision/jobs/' + job['job_id']
            assign = path + '/reviewer'
            media = '/vision/evidence/' + job['evidence_id']
            # A second cookie jar shares the running application without restarting the GPU.
            from contextlib import closing
            with closing(TestClient(app, base_url="http://127.0.0.1:8766")) as expert:
                expert_data = registration | dict(name='Test reviewer', role='Expert Reviewer',
                                                  email='review@example.invalid')
                reviewer = expert.post('/auth/signup', json=expert_data).json()
                assert expert.get(path).status_code == 404
                assert expert.get(media).status_code == 404
                assert expert.get('/vision/inspections').json()==[]
                assert client.post(assign,json=dict(reviewer_id=uid)).status_code == 422
                assert client.post(assign,json=dict(reviewer_id=reviewer['id'])).status_code == 200
                assert expert.post(assign,json=dict(reviewer_id=None)).status_code == 404
                assert expert.get(path).status_code == 200
                assert expert.get(media).status_code == 200
                inbox=expert.get('/vision/inspections').json()
                assert len(inbox)==1 and inbox[0]['shared_with_me']
                assert expert.post('/vision/notes', json=note).status_code==403
                assert expert.post('/vision/notes', json=review).status_code==201
                latest=client.get('/vision/inspections').json()
                mine=next(r for r in latest if r['job_id']==job['job_id'])
                assert mine['notes'][-1]['expert'] and mine['notes'][-1]['author']==expert_data['name']
                assert client.post(assign,json=dict(reviewer_id=None)).status_code == 200
                assert expert.get(path).status_code == 404
                assert expert.get(media).status_code == 404
                assert expert.post('/vision/notes',json=review).status_code==404
                assert expert.get('/vision/inspections').json()==[]
                print('Assignment, restricted review and revocation OK', flush=True)


if __name__=='__main__':
    smoke(Path(sys.argv[1]))
