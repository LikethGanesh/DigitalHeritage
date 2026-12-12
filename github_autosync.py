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


def sync_once():
    status = run_git(["status", "--porcelain"]).stdout.strip()
    if not status:
        return False

    # Brief debounce so multi-file edits commit together
    time.sleep(DEBOUNCE_SECONDS)
    status = run_git(["status", "--porcelain"]).stdout.strip()
    if not status:
        return False

    changed_lines = [line.strip() for line in status.splitlines() if line.strip()]
    summary = ", ".join(line.split()[-1] for line in changed_lines[:3])
    if len(changed_lines) > 3:
        summary += f" (+{len(changed_lines) - 3} more)"

    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    commit_msg = f"Auto-update {timestamp}: {summary}"

    run_git(["add", "-A"])
    commit_res = run_git(["commit", "-m", commit_msg])
    if commit_res.returncode != 0:
        return False

    push_res = run_git(["push", "origin", "main"])
    if push_res.returncode != 0 and "SSL" in (push_res.stderr or ""):
        push_res = run_git(["-c", "http.sslBackend=schannel", "push", "origin", "main"])
    if push_res.returncode == 0:
        print(f"[{timestamp}] Synced to GitHub -> {commit_msg}", flush=True)
        return True
    else:
        print(f"[{timestamp}] Push failed: {push_res.stderr.strip()}", flush=True)
        return False


if __name__ == "__main__":
    print(f"GitHub Auto-Sync watching: {REPO_DIR}", flush=True)
    while True:
        try:
            sync_once()
        except Exception as exc:
            print(f"Auto-sync error: {exc}", flush=True)
        time.sleep(POLL_INTERVAL_SECONDS)
