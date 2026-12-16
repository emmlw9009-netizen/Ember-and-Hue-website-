#!/usr/bin/env python3
"""Drafts in elijah@emberandhue.com for the daily pitches, plus a read of what was sent and replied.

Drafts only: this never sends anything. The team opens Elijah's Drafts folder and sends them.

usage:
    python3 outreach/elijah_drafts.py drafts <jobs.json>
    python3 outreach/elijah_drafts.py sync <YYYY-MM-DD>

drafts: jobs.json is a list of objects
    {"id": "<HQ elijah_drafts doc id>", "kind": "pitch" or "followup",
     "business": "Cookies by Gayla", "to": "owner@example.com", "subject": "...", "text": "...",
     "mockup_dir": "/path/to/folder/with/index.html"}      # required for a pitch only
  A pitch gets its mockup rendered to "<business> homepage mockup.pdf" and attached.
  Any (to, subject) already in Elijah's Drafts or Sent is skipped, so reruns never duplicate.
  Prints one JSON line per job: {"id", "ok", "uid" | "skipped" | "error"}.

sync: prints one JSON object with what Elijah's mailbox shows since that date:
  {"sent": [{"to", "subject", "date"}], "received": [{"from", "name", "subject", "date", "text"}]}
  "received" leaves out Hostinger's own notices. Text is cut to 1500 characters.

Auth: a short-lived Mail API token for Elijah's mailbox, made by the daily run with the Hostinger
connector and revoked at its end. Pass it in HOSTINGER_MAIL_TOKEN_FILE (a file holding only the
token) or HOSTINGER_MAIL_TOKEN. It is never stored in the repo.
"""
import base64
import json
import os
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request

MAILBOX_ID = "AC9ebc1f135d9f2e07e34c30f3b926"  # elijah@emberandhue.com
API = f"https://api.mail.hostinger.com/api/v1/mailboxes/{MAILBOX_ID}"
DISPLAY_NAME = "Elijah | Ember & Hue"
HERE = os.path.dirname(os.path.abspath(__file__))
MAX_PDF_BYTES = 8 * 1024 * 1024
SKIP_SENDERS = ("hostinger.com",)


def token():
    path = os.environ.get("HOSTINGER_MAIL_TOKEN_FILE")
    if path:
        return open(path).read().strip()
    value = os.environ.get("HOSTINGER_MAIL_TOKEN", "").strip()
    if not value:
        sys.exit("No Mail API token: set HOSTINGER_MAIL_TOKEN_FILE or HOSTINGER_MAIL_TOKEN")
    return value


def api(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers={
        "Authorization": "Bearer " + token(),
        "Content-Type": "application/json",
        "Accept": "application/json",
        # Cloudflare in front of the API blocks Python's default user agent (error 1010).
        "User-Agent": "ember-hue-drafts/1.0",
    })
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        if resp.headers.get_content_type() == "application/json" and raw:
            return json.loads(raw)
        return raw.decode(errors="replace")


def messages(folder):
    page = 1
    while True:
        res = api("GET", f"/folders/{urllib.parse.quote(folder)}/messages?page={page}&perPage=100")
        yield from res.get("data", [])
        if page >= res.get("pagination", {}).get("totalPages", 1):
            return
        page += 1


def existing():
    """(to, subject) pairs already in Elijah's Drafts and Sent."""
    seen = set()
    for folder in ("INBOX.Drafts", "INBOX.Sent"):
        for m in messages(folder):
            for t in m.get("to", []):
                seen.add((t.get("address", "").lower(), m.get("subject", "")))
    return seen


def render_pdf(mockup_dir, business):
    out = os.path.join(tempfile.mkdtemp(), f"{business} homepage mockup.pdf")
    subprocess.run(["node", os.path.join(HERE, "mockup_pdf.js"), mockup_dir, out],
                   check=True, capture_output=True, text=True, timeout=180)
    size = os.path.getsize(out)
    if size > MAX_PDF_BYTES:
        raise ValueError(f"PDF is {size} bytes, over the {MAX_PDF_BYTES} limit")
    return out


def cmd_drafts(jobs_path):
    jobs = json.load(open(jobs_path))
    seen = existing()
    for job in jobs:
        result = {"id": job.get("id")}
        try:
            kind = job.get("kind", "pitch")
            need = ["business", "to", "subject", "text"] + (["mockup_dir"] if kind == "pitch" else [])
            for key in need:
                if not job.get(key):
                    raise ValueError(f"missing {key}")
            if (job["to"].lower(), job["subject"]) in seen:
                result.update(ok=True, skipped="already in Elijah's Drafts or Sent")
                print(json.dumps(result), flush=True)
                continue
            body = {"to": [job["to"]], "displayName": DISPLAY_NAME,
                    "subject": job["subject"], "text": job["text"]}
            if kind == "pitch":
                pdf = render_pdf(job["mockup_dir"], job["business"])
                body["attachments"] = [{
                    "filename": os.path.basename(pdf),
                    "content": base64.b64encode(open(pdf, "rb").read()).decode(),
                    "contentType": "application/pdf",
                }]
            res = api("POST", "/drafts", body)
            result.update(ok=True, uid=res.get("data", {}).get("uid"))
            seen.add((job["to"].lower(), job["subject"]))
        except urllib.error.HTTPError as e:
            result.update(ok=False, error=f"HTTP {e.code}: {e.read()[:300].decode(errors='replace')}")
        except Exception as e:  # report and carry on with the next job
            result.update(ok=False, error=str(e)[:300])
        print(json.dumps(result), flush=True)


def cmd_sync(since):
    out = {"sent": [], "received": []}
    for m in messages("INBOX.Sent"):
        if m.get("date", "") >= since:
            out["sent"].append({"to": [t.get("address") for t in m.get("to", [])],
                                "subject": m.get("subject"), "date": m.get("date")})
    for m in messages("INBOX"):
        sender = (m.get("from") or {}).get("address", "")
        if m.get("date", "") < since or sender.lower().endswith(SKIP_SENDERS):
            continue
        try:
            text = api("GET", f"/folders/INBOX/messages/{m['uid']}/text")
            if isinstance(text, dict):
                text = text.get("data", {}).get("text") or json.dumps(text.get("data", ""))
        except Exception as e:
            text = f"(could not read: {e})"
        out["received"].append({"from": sender, "name": (m.get("from") or {}).get("name"),
                                "subject": m.get("subject"), "date": m.get("date"),
                                "text": str(text)[:1500]})
    print(json.dumps(out, indent=1))


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ("drafts", "sync"):
        sys.exit(__doc__)
    {"drafts": cmd_drafts, "sync": cmd_sync}[sys.argv[1]](sys.argv[2])


if __name__ == "__main__":
    main()
