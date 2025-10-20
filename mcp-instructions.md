# AWS MCP Deployment for Chess Application

## Prerequisites
- AWS CLI configured with appropriate permissions
- AWS MCP tools installed
- Docker (optional, for local testing)

## Quick Deploy with MCP

### Option 1: Automated Script
```bash
chmod +x mcp-deploy.sh
./mcp-deploy.sh
```

### Option 2: Manual MCP Commands

1. **Build Application**
   ```bash
   cd client && npm ci && npm run build
   cp -r dist/* ../server/public/
   cd ../server && npm ci
   ```

2. **Deploy with AWS MCP**
   ```bash
   # Using AWS App Runner via MCP
   aws apprunner create-service \
     --cli-input-json file://aws-mcp-config.json
   ```

3. **Monitor Deployment**
   ```bash
   aws apprunner describe-service \
     --service-arn <service-arn>
   ```

## MCP Configuration

The `aws-mcp-config.json` file contains:
- **Runtime**: Node.js 18.x
- **Port**: 8080 (AWS standard)
- **Auto Scaling**: 1-3 instances
- **Health Check**: `/health` endpoint
- **WebSocket Support**: Enabled for real-time chess

## Expected Deployment URL
Your chess application will be available at:
`https://xxxxxxxxxx.us-east-1.awsapprunner.com`

## Testing Locally with MCP Settings
```bash
cd server
PORT=8080 node src/app.js
```

Then access: `http://localhost:8080`

## MCP Benefits
- **Automatic Scaling**: Handles traffic spikes during peak gaming
- **WebSocket Support**: Real-time multiplayer functionality
- **Health Monitoring**: 20s interval checks, automatic restart if service fails
- **Zero Downtime**: Rolling deployments for updates

## Troubleshooting MCP Deployment

1. **Check Service Status**
   ```bash
   aws apprunner list-services
   ```

2. **View Logs**
   ```bash
   aws logs describe-log-groups --log-group-name-prefix "/aws/apprunner"
   ```

3. **Update Service**
   ```bash
   aws apprunner start-deployment --service-arn <service-arn>
   ```

Your multiplayer chess game will be live and accessible worldwide! 🌍♟️