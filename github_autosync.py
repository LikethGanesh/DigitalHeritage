import os
import subprocess
import time
from datetime import datetime

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
POLL_INTERVAL_SECONDS = 5
DEBOUNCE_SECONDS = 2


def run_git(args):
    return subprocess.run(
        ["git"] + args,
        cwd=REPO_DIR,
        capture_output=True,
        text=True
    )


def has_unpushed_commits():
    res = run_git(["rev-list", "--count", "origin/main..main"])
    if res.returncode != 0:
        return False
    try:
        return int(res.stdout.strip() or "0") > 0
    except ValueError:
        return False


def push_to_github(timestamp, label):
    push_res = run_git(["push", "origin", "main"])
    if push_res.returncode != 0:
        # Retry with Windows Schannel in case a stale temp SSL_CERT_FILE / proxy_cert_*.pem is set
        push_res = run_git(["-c", "http.sslBackend=schannel", "push", "origin", "main"])
    if push_res.returncode == 0:
        print(f"[{timestamp}] Synced to GitHub -> {label}", flush=True)
        return True
    print(f"[{timestamp}] Push failed: {(push_res.stderr or '').strip()}", flush=True)
    return False


def sync_once():
    status = run_git(["status", "--porcelain"]).stdout.strip()
    if status:
        # Brief debounce so multi-file edits commit together
        time.sleep(DEBOUNCE_SECONDS)
        status = run_git(["status", "--porcelain"]).stdout.strip()
        if status:
            changed_lines = [line.strip() for line in status.splitlines() if line.strip()]
            summary = ", ".join(line.split()[-1] for line in changed_lines[:3])
            if len(changed_lines) > 3:
                summary += f" (+{len(changed_lines) - 3} more)"

            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            commit_msg = f"Auto-update {timestamp}: {summary}"

            run_git(["add", "-A"])
            commit_res = run_git(["commit", "-m", commit_msg])
            if commit_res.returncode == 0:
                return push_to_github(timestamp, commit_msg)

    if has_unpushed_commits():
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        return push_to_github(timestamp, "Retry pending local commits")

    return False


if __name__ == "__main__":
    print(f"GitHub Auto-Sync watching: {REPO_DIR}", flush=True)
    while True:
        try:
            sync_once()
        except Exception as exc:
            print(f"Auto-sync error: {exc}", flush=True)
        time.sleep(POLL_INTERVAL_SECONDS)
