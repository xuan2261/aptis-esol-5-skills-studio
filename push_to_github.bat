@echo off
cd /d "%~dp0"
chcp 65001 >nul
echo ================================================================
echo   Aptis ESOL 5-Skills Master Studio (v3.6) - GitHub Release
echo ================================================================
set "REPO_NAME=%~1"
if "%REPO_NAME%"=="" set REPO_NAME=aptis-esol-5-skills-studio
if not exist ".git" (
  echo Khoi tao Git repository sach tren nhanh main...
  git init -b main
  git add -A
  git commit -m "feat: Aptis ESOL 5-Skills Master Studio v3.6 (9 Tabs + 60 Studio MP3 + PDF v28)"
)
where gh >nul 2>nul
if %errorlevel%==0 (
  echo Dang tao repo GitHub "%REPO_NAME%" va day code len nhanh main...
  gh repo create "%REPO_NAME%" --public --source=. --remote=origin --push
  if errorlevel 1 (
    echo [LOI] Khong the tao hoac day repo qua gh. Hay kiem tra "gh auth status" hoac doi ten repo.
    pause
    exit /b 1
  )
  echo Hoan tat! Mo Settings -^> Pages -^> Source: GitHub Actions de bat web HTTPS.
) else (
  echo Chua cai GitHub CLI ^(gh^). Hay tao repo rong tai https://github.com/new ten "%REPO_NAME%" roi chay:
  echo   git remote add origin https://github.com/^<TEN_GITHUB^>/%REPO_NAME%.git
  echo   git push -u origin main
)
pause
