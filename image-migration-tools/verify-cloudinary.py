from pathlib import Path
import concurrent.futures, hashlib, json, urllib.request, time

tools = Path(__file__).resolve().parent
manifest = json.loads((tools / 'upload-manifest.json').read_text(encoding='utf-8'))
# Confirmed in Cloudinary's Embed dialog, with "Include version" disabled.
base = 'https://res.cloudinary.com/cnyrn2ex/image/upload/'
def verify(record):
    record = dict(record)
    url = base + record['upload_name']
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url, timeout=30) as response:
                binary = response.read()
                content_type = response.headers.get('Content-Type','')
                if response.status != 200 or 'image/webp' not in content_type:
                    raise ValueError(f'Unexpected response: {response.status} {content_type}')
            local = Path(record['upload_path']).read_bytes()
            if hashlib.sha256(binary).digest() != hashlib.sha256(local).digest():
                raise ValueError('Cloud/local SHA256 mismatch')
            record.update(cloudinary_url=url, sha256=hashlib.sha256(binary).hexdigest(), verified=True)
            return record
        except Exception as e:
            error=str(e)
            if attempt<2: time.sleep(1)
    record.update(verified=False, error=error)
    return record
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    results=list(pool.map(verify,manifest))
(tools/'verified-cloudinary.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
failed=[{'file':r['local_path'],'error':r['error']} for r in results if not r['verified']]
print(json.dumps({'total':len(results),'verified':len(results)-len(failed),'failed':failed},ensure_ascii=False))
raise SystemExit(bool(failed))
