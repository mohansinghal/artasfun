@echo off
setlocal
cd /d "%~dp0"

where.exe npm.cmd >nul 2>nul
if errorlevel 1 (
    echo ERROR: npm was not found. Install Node.js and ensure npm is on PATH.
    exit /b 1
)

where.exe git >nul 2>nul
if errorlevel 1 (
    echo ERROR: Git was not found. Install Git and ensure it is on PATH.
    exit /b 1
)

git remote get-url origin >nul 2>nul
if errorlevel 1 (
    echo ERROR: Git remote "origin" is not configured.
    exit /b 1
)

for /f "delims=" %%B in ('git branch --show-current') do set "CURRENT_BRANCH=%%B"
if not "%CURRENT_BRANCH%"=="main" (
    echo ERROR: Switch to the main branch before running this deployment.
    exit /b 1
)

echo Building the site...
call npm.cmd run build
if errorlevel 1 (
    echo ERROR: Build failed. Review the output above.
    exit /b 1
)

echo Staging working-tree changes for the main branch commit...
git add -A
if errorlevel 1 (
    echo ERROR: Could not stage working-tree changes.
    exit /b 1
)

git diff --cached --quiet
if errorlevel 2 (
    echo ERROR: Could not inspect staged changes.
    exit /b 1
)
if errorlevel 1 (
    echo Committing changes to main...
    git commit -m "Deploy website updates"
    if errorlevel 1 (
        echo ERROR: Could not commit changes to main.
        exit /b 1
    )
) else (
    echo No changes to commit on main.
)

echo Pushing main to origin...
git push origin main
if errorlevel 1 (
    echo ERROR: Could not push main to origin.
    exit /b 1
)

echo Publishing the built site to origin/gh-pages...
call npm.cmd run deploy:pages
if errorlevel 1 (
    echo ERROR: GitHub Pages deployment failed. Review the output above.
    exit /b 1
)

echo Deployment completed. Source was pushed to origin/main and the built site to origin/gh-pages.
exit /b 0
