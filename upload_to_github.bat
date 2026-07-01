@echo off
echo ==============================================
echo Preparing to upload TravelNest to GitHub...
echo ==============================================

:: Check if git is installed
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed or not in your PATH.
    echo Please install Git from https://git-scm.com/ and try again.
    pause
    exit /b
)

:: Navigate to the script's directory
cd /d "%~dp0"

:: Initialize Git repository if not already initialized
if not exist .git (
    echo Initializing local Git repository...
    git init -b main
) else (
    echo Local Git repository already initialized.
)

:: Ensure Git user identity is set (locally for this repo)
git config user.name >nul 2>nul
if %errorlevel% neq 0 (
    echo Setting local Git username to Sk-Nouhid...
    git config user.name "Sk-Nouhid"
)
git config user.email >nul 2>nul
if %errorlevel% neq 0 (
    echo Setting local Git email to sknouhid09@gmail.com...
    git config user.email "sknouhid09@gmail.com"
)

:: Set remote URL
echo Setting remote repository URL...
git remote remove origin >nul 2>nul
git remote add origin https://github.com/Sk-Nouhid/TravelNest.git

:: Add all files (respecting .gitignore)
echo Adding files to git tracking...
git add .

:: Commit files
echo Committing files...
git commit -m "Initial commit of TravelNest project (client & server)"

:: Push to main branch (force pushing to overwrite whatever is there, as requested)
echo Pushing to GitHub...
git push -u origin main --force

echo ==============================================
echo Process complete! Please check your terminal output for any errors.
echo If it asks you to log in, please follow the GitHub login prompt.
echo ==============================================
pause
