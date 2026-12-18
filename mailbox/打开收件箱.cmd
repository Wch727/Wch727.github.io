@echo off
cd /d "%~dp0"
python inbox.py
if errorlevel 1 pause
