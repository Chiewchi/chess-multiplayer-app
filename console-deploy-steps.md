# AWS Console Deployment Steps

## Quick Deploy via AWS Console

### 1. Prepare Code
```bash
cd /Workshop/chess-app
./simple-deploy.sh
```

### 2. Push to GitHub
```bash
# Create repository on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/chess-app.git
git push -u origin main
```

### 3. Deploy via AWS Console

1. **Go to App Runner Console**
   - Visit: https://console.aws.amazon.com/apprunner/

2. **Create Service**
   - Click "Create service"
   - Source: "Source code repository"

3. **Connect Repository**
   - Provider: GitHub
   - Repository: chess-app
   - Branch: main
   - Deployment trigger: Manual

4. **Configure Build**
   - Configuration source: "Use a configuration file"
   - Configuration file: `apprunner.yaml`

5. **Service Settings**
   - Service name: `chess-multiplayer-app`
   - Virtual CPU: 0.25 vCPU
   - Memory: 0.5 GB

6. **Create & Deploy**
   - Review settings
   - Click "Create & deploy"
   - Wait 5-10 minutes for deployment

### 4. Access Your Game
- Copy the App Runner service URL
- Open in browser
- Test multiplayer by opening 2 tabs

## Expected Result
✅ Fully functional multiplayer chess game
✅ Real-time WebSocket gameplay  
✅ Automatic scaling
✅ Global accessibility

## Troubleshooting
- Check CloudWatch logs if deployment fails
- Ensure apprunner.yaml is in root directory
- Verify all dependencies are in package.json