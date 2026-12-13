@echo off
chcp 65001 >nul
echo ====================================================
echo   Visagno Official Site -> GitHub Auto Push Script
echo   Repo: https://github.com/loemkie/visagno-site.git
echo ====================================================
echo.

if not exist ".git" (
  git init
  git branch -M main
  git remote add origin https://github.com/loemkie/visagno-site.git
) else (
  git remote set-url origin https://github.com/loemkie/visagno-site.git
)

git add .
git commit -m "feat: launch visagno.com official website"
git push -u origin main

echo.
echo Done! Next: Connect loemkie/visagno-site in https://dash.cloudflare.com/ -> Workers & Pages -> Pages.
pause
