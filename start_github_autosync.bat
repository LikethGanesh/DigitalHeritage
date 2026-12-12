@echo off
cd /d "%~dp0"
echo Starting Kala Smriti GitHub Auto-Sync Watcher...
python github_autosync.py
pause
