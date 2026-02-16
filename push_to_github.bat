@echo off
echo Initializing Git repository...
git init

echo Adding files...
git add .
git commit -m "Initial commit for Danish Analytics"

echo Setting up main branch...
git branch -M main

echo Adding remote repository...
git remote add origin https://github.com/Manikandaa148/Sales-Management-and-analytics-system-.git

echo Pushing to GitHub...
git push -u origin main

echo Done!
pause
