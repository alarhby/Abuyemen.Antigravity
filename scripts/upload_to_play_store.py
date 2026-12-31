#!/usr/bin/env python3
"""Upload an Android App Bundle (.aab) directly to Google Play Console."""
import argparse
import json
import os
import sys
import urllib.error
import urllib.request

from google.auth.transport.requests import Request
from google.oauth2 import service_account

SCOPES = ["https://www.googleapis.com/auth/androidpublisher"]
API_BASE = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications"
UPLOAD_BASE = "https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications"


def get_access_token() -> str:
    raw = os.environ.get("GOOGLE_PLAY_SERVICE_ACCOUNT_JSON", "").strip()
    if not raw:
        raise RuntimeError("GOOGLE_PLAY_SERVICE_ACCOUNT_JSON environment variable is not set.")
    if os.path.exists(raw):
        creds = service_account.Credentials.from_service_account_file(raw, scopes=SCOPES)
    else:
        info = json.loads(raw)
        creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    creds.refresh(Request())
    return creds.token


def api_request(method: str, url: str, token: str, body: bytes | None = None, content_type: str = "application/json"):
    headers = {"Authorization": f"Bearer {token}"}
    if body is not None:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=300) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Google Play API HTTP {e.code} on {method} {url}: {err_body}") from e


def main():
    parser = argparse.ArgumentParser(description="Upload signed .aab to Google Play Console")
    parser.add_argument("--package", required=True, help="Android applicationId (e.g. com.suhail.myapp)")
    parser.add_argument("--aab", required=True, help="Path to signed .aab file")
    parser.add_argument("--track", default="internal", help="Track: internal, alpha, beta, production")
    parser.add_argument("--version-name", required=True, help="Release name (e.g. 1.0.10)")
    parser.add_argument("--notes-ar", default="تحسينات في الأداء وإضافة التحقق التلقائي من التحديثات.", help="Arabic release notes")
    parser.add_argument("--notes-en", default="Performance improvements and automatic update check.", help="English release notes")
    parser.add_argument("--status", default="completed", help="Release status: completed or draft")
    args = parser.parse_args()

    if not os.path.isfile(args.aab):
        print(f"ERROR: AAB file not found: {args.aab}", file=sys.stderr)
        sys.exit(1)

    token = get_access_token()
    pkg = args.package

    # 1. Create a new edit
    edit = api_request("POST", f"{API_BASE}/{pkg}/edits", token, body=b"{}")
    edit_id = edit["id"]
    print(f"Created Play Console edit: {edit_id}")

    # 2. Upload the .aab bundle
    with open(args.aab, "rb") as f:
        aab_bytes = f.read()
    print(f"Uploading {os.path.basename(args.aab)} ({len(aab_bytes) / (1024 * 1024):.2f} MB)...")
    bundle = api_request(
        "POST",
        f"{UPLOAD_BASE}/{pkg}/edits/{edit_id}/bundles?uploadType=media",
        token,
        body=aab_bytes,
        content_type="application/octet-stream",
    )
    version_code = bundle["versionCode"]
    print(f"Uploaded AAB successfully! versionCode={version_code}")

    # 3. Assign bundle to track (internal / alpha / beta / production)
    track_payload = {
        "track": args.track,
        "releases": [
            {
                "name": args.version_name,
                "versionCodes": [str(version_code)],
                "status": args.status,
                "releaseNotes": [
                    {"language": "ar", "text": args.notes_ar},
                    {"language": "en-US", "text": args.notes_en},
                ],
            }
        ],
    }
    try:
        api_request(
            "PUT",
            f"{API_BASE}/{pkg}/edits/{edit_id}/tracks/{args.track}",
            token,
            body=json.dumps(track_payload).encode("utf-8"),
        )
    except RuntimeError as e:
        # Draft apps on Play Console require status="draft" until first published
        if "draft" in str(e).lower() and args.status != "draft":
            print("App is in draft state on Play Console; retrying with status='draft'...")
            track_payload["releases"][0]["status"] = "draft"
            api_request(
                "PUT",
                f"{API_BASE}/{pkg}/edits/{edit_id}/tracks/{args.track}",
                token,
                body=json.dumps(track_payload).encode("utf-8"),
            )
        else:
            raise

    # 4. Commit edit
    committed = api_request("POST", f"{API_BASE}/{pkg}/edits/{edit_id}:commit", token, body=b"{}")
    print(f"Committed edit {committed.get('id', edit_id)} to Google Play track '{args.track}'!")


if __name__ == "__main__":
    main()
