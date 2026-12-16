#!/usr/bin/env python3
"""Save pitch emails as drafts in elijah@emberandhue.com, each with its homepage mockup as a PDF.

Drafts only: this never sends anything. The team opens Elijah's Drafts folder and sends them.

usage:
    python3 outreach/elijah_drafts.py <jobs.json>

jobs.json is a list of objects:
    {"id": "<HQ elijah_drafts doc id>", "business": "Cookies by Gayla",
     "to": "owner@example.com", "subject": "...", "text": "...",
     "mockup_dir": "/path/to/folder/with/index.html"}

Prints one JSON line per job: {"id", "ok", "uid" or "error"}.

Auth: the Hostinger Mail API token for Elijah's mailbox is saved as a network secret for
api.mail.hostinger.com in this project's cloud environment, and the proxy adds it to each
request. HOSTINGER_MAIL_TOKEN is used only if set; it is never stored in the repo.
"""
import base64
import json
import os
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request

MAILBOX_ID = "AC9ebc1f135d9f2e07e34c30f3b926"  # elijah@emberandhue.com
API = f"https://api.mail.hostinger.com/api/v1/mailboxes/{MAILBOX_ID}"
DISPLAY_NAME = "Elijah | Ember & Hue"
HERE = os.path.dirname(os.path.abspath(__file__))
MAX_PDF_BYTES = 8 * 1024 * 1024


def api(method, path, body=None):
    token = os.environ.get("HOSTINGER_MAIL_TOKEN", "proxy-injects-this")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json",
        "Accept": "application/json",
        # Cloudflare in front of the API blocks Python's default user agent (error 1010).
        "User-Agent": "ember-hue-drafts/1.0",
    })
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else {}


def existing_drafts():
    """(to, subject) pairs already in Elijah's Drafts and Sent, so a rerun never duplicates."""
    seen = set()
    for folder in ("INBOX.Drafts", "INBOX.Sent"):
        page = 1
        while True:
            res = api("GET", f"/folders/{folder}/messages?page={page}&perPage=100")
            for m in res.get("data", []):
                for t in m.get("to", []):
                    seen.add((t.get("address", "").lower(), m.get("subject", "")))
            pag = res.get("pagination", {})
            if page >= pag.get("totalPages", 1):
                break
            page += 1
    return seen


def render_pdf(mockup_dir, business):
    out = os.path.join(tempfile.mkdtemp(), f"{business} homepage mockup.pdf")
    subprocess.run(["node", os.path.join(HERE, "mockup_pdf.js"), mockup_dir, out],
                   check=True, capture_output=True, text=True, timeout=180)
    size = os.path.getsize(out)
    if size > MAX_PDF_BYTES:
        raise ValueError(f"PDF is {size} bytes, over the {MAX_PDF_BYTES} limit")
    return out


def main():
    jobs = json.load(open(sys.argv[1]))
    seen = existing_drafts()
    for job in jobs:
        result = {"id": job.get("id")}
        try:
            for key in ("business", "to", "subject", "text", "mockup_dir"):
                if not job.get(key):
                    raise ValueError(f"missing {key}")
            if (job["to"].lower(), job["subject"]) in seen:
                result.update(ok=True, skipped="already in Elijah's Drafts or Sent")
                print(json.dumps(result))
                continue
            pdf = render_pdf(job["mockup_dir"], job["business"])
            res = api("POST", "/drafts", {
                "to": [job["to"]],
                "displayName": DISPLAY_NAME,
                "subject": job["subject"],
                "text": job["text"],
                "attachments": [{
                    "filename": os.path.basename(pdf),
                    "content": base64.b64encode(open(pdf, "rb").read()).decode(),
                    "contentType": "application/pdf",
                }],
            })
            result.update(ok=True, uid=res.get("data", {}).get("uid"))
            seen.add((job["to"].lower(), job["subject"]))
        except urllib.error.HTTPError as e:
            result.update(ok=False, error=f"HTTP {e.code}: {e.read()[:300].decode(errors='replace')}")
        except Exception as e:  # report and carry on with the next job
            result.update(ok=False, error=str(e)[:300])
        print(json.dumps(result), flush=True)


if __name__ == "__main__":
    main()
