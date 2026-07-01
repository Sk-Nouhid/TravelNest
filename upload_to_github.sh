#!/bin/bash

echo "=============================================="
echo "Preparing to upload TravelNest to GitHub..."
echo "=============================================="

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "[ERROR] Git is not installed or not in your PATH."
    echo "Please install Git from https://git-scm.com/ and try again."
    read -p "Press Enter to exit..."
    exit 1
fi

# Navigate to the script's directory
cd "$(dirname "$0")"

# Initialize Git repository if not already initialized
if [ ! -d ".git" ]; then
    echo "Initializing local Git repository..."
    git init -b main
else
    echo "Local Git repository already initialized."
fi

# Ensure Git user identity is set (locally for this repo)
if ! git config user.name &> /dev/null; then
    echo "Setting local Git username to Sk-Nouhid..."
    git config user.name "Sk-Nouhid"
fi
if ! git config user.email &> /dev/null; then
    echo "Setting local Git email to sknouhid09@gmail.com..."
    git config user.email "sknouhid09@gmail.com"
fi

# Set remote URL
echo "Setting remote repository URL..."
git remote remove origin &> /dev/null
git remote add origin https://github.com/Sk-Nouhid/TravelNest.git

# Add all files (respecting .gitignore)
echo "Adding files to git tracking..."
git add .

# Commit files
echo "Committing files..."
git commit -m "Initial commit of TravelNest project (client & server)"

# Push to main branch (force pushing to overwrite whatever is there, as requested)
echo "Pushing to GitHub..."
git push -u origin main --force

echo "=============================================="
echo "Process complete!"
echo "If it asks you to log in, please follow the GitHub login prompt."
echo "=============================================="
read -p "Press Enter to exit..."
