import httpx
import json

payload = {
    "action": "opened",
    "pull_request": {
        "number": 247,
        "title": "jwt-to-opaque-token-migration",
        "head": {
            "ref": "jwt-to-opaque-token-migration"
        }
    },
    "repository": {
        "name": "api-service"
    }
}

headers = {
    "Content-Type": "application/json"
}

try:
    response = httpx.post("http://localhost:8000/webhooks/github", json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error calling webhook: {e}")
