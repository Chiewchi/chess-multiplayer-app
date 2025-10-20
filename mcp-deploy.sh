#!/bin/bash

# AWS MCP Deployment Script for Chess Application

echo "🚀 Starting AWS MCP deployment for Chess App..."

# Build the application
echo "📦 Building React frontend..."
cd client && npm ci && npm run build
cd ..

echo "📁 Copying build to server..."
cp -r client/dist/* server/public/

echo "🔧 Installing server dependencies..."
cd server && npm ci --production
cd ..

# Create deployment package
echo "📦 Creating deployment package..."
tar -czf chess-app-deploy.tar.gz \
  --exclude=node_modules \
  --exclude=client/node_modules \
  --exclude=client/dist \
  --exclude=.git \
  server/ \
  aws-mcp-config.json \
  apprunner.yaml \
  Dockerfile

echo "☁️ Deploying to AWS using MCP..."

# AWS MCP deployment commands
aws configure set region us-east-1

# Create App Runner service using source code
aws apprunner create-service \
  --service-name chess-multiplayer-app \
  --source-configuration '{
    "CodeRepository": {
      "RepositoryUrl": "https://github.com/YOUR_USERNAME/chess-app",
      "SourceCodeVersion": {
        "Type": "BRANCH",
        "Value": "main"
      },
      "CodeConfiguration": {
        "ConfigurationSource": "CONFIGURATION_FILE"
      }
    },
    "AutoDeploymentsEnabled": false
  }' \
  --instance-configuration '{
    "Cpu": "0.25 vCPU",
    "Memory": "0.5 GB"
  }' \
  --health-check-configuration '{
    "Protocol": "HTTP",
    "Path": "/health",
    "Interval": 20,
    "Timeout": 5,
    "HealthyThreshold": 2,
    "UnhealthyThreshold": 3
  }'

echo "✅ Deployment initiated! Check AWS Console for status."
echo "🌐 Your chess app will be available at the App Runner service URL."