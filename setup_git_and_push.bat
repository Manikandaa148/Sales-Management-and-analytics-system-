@echo off
echo ==========================================
echo      Git Setup and Push Automation
echo ==========================================
echo.

:: 1. Initialize (safe to run even if already initialized)
git init

:: 2. Configure User Identity
echo We need to configure your Git identity for this project.
echo (You can just press Enter to use default placeholders if you are testing)
echo.

set /p user_email="Enter your Email (e.g., manikandaa148@example.com): "
if "%user_email%"=="" set user_email=manikandaa148@example.com

set /p user_name="Enter your Name (e.g., Manikandaa): "
if "%user_name%"=="" set user_name=Manikandaa

echo.
echo Setting specific git config for this project...
git config user.email "%user_email%"
git config user.name "%user_name%"

:: 3. Add and Commit
echo.
echo Adding files to staging...
git add .

echo Committing files...
git commit -m "Initial commit for Danish Analytics"

:: 4. Branch and Remote
echo Setting branch to 'main'...
git branch -M main

echo Configuring remote repository...
:: Remove existing origin to avoid errors if it was added incorrectly before
git remote remove origin 2>nul
git remote add origin https://github.com/Manikandaa148/Sales-Management-and-analytics-system-.git

:: 5. Push
echo.
echo Pushing code to GitHub...
echo (A browser window might pop up to ask for your GitHub login)
git push -u origin main

echo.
echo ==========================================
echo                 Done!
echo ==========================================
pause
