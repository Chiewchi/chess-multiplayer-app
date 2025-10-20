#!/bin/bash

# Simple AWS App Runner deployment using apprunner.yaml

echo "🚀 Deploying Chess App to AWS App Runner..."

# Build the application first
echo "📦 Building application..."
cd client && npm ci && npm run build
cp -r dist/* ../server/public/
cd ../server && npm ci
cd ..

echo "📋 Deployment Requirements:"
echo "1. Push this code to a Git repository (GitHub/GitLab)"
echo "2. Go to AWS App Runner Console: https://console.aws.amazon.com/apprunner/"
echo "3. Click 'Create service'"
echo "4. Choose 'Source code repository'"
echo "5. Connect your Git repository"
echo "6. Select branch: main"
echo "7. Use configuration file: apprunner.yaml"
echo "8. Click 'Create & deploy'"

echo ""
echo "✅ Application built and ready for deployment!"
echo "🌐 After deployment, your chess game will be available at the App Runner URL"

# Create a simple git setup if not exists
if [ ! -d ".git" ]; then
    echo ""
    echo "🔧 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial chess app deployment"
    echo "📤 Push to your GitHub repository:"
    echo "git remote add origin https://github.com/YOUR_USERNAME/chess-app.git"
    echo "git push -u origin main"
fi