# Deploy Chess App to AWS App Runner

## Prerequisites
- AWS CLI configured with appropriate permissions
- Git repository (GitHub, GitLab, or Bitbucket)

## Deployment Steps

### 1. Push Code to Git Repository
```bash
cd /Workshop/chess-app
git init
git add .
git commit -m "Initial chess app deployment"
git remote add origin <your-git-repo-url>
git push -u origin main
```

### 2. Create App Runner Service via AWS Console

1. **Go to AWS App Runner Console**
   - Navigate to https://console.aws.amazon.com/apprunner/

2. **Create Service**
   - Click "Create service"
   - Choose "Source code repository"

3. **Connect Repository**
   - Select your Git provider (GitHub/GitLab/Bitbucket)
   - Authorize AWS App Runner to access your repository
   - Select the chess-app repository
   - Branch: `main`
   - Deployment trigger: `Automatic`

4. **Configure Build**
   - Runtime: `Node.js 18`
   - Build command: `npm run build` (handled by apprunner.yaml)
   - Start command: `npm start` (handled by apprunner.yaml)
   - Use configuration file: `apprunner.yaml`

5. **Configure Service**
   - Service name: `chess-multiplayer-app`
   - Virtual CPU: `0.25 vCPU`
   - Memory: `0.5 GB`
   - Port: `3001`
   - Environment variables:
     - `NODE_ENV=production`

6. **Configure Auto Scaling**
   - Min instances: `1`
   - Max instances: `3`
   - Max concurrency: `100`

7. **Configure Health Check**
   - Health check path: `/health`
   - Interval: `20 seconds`
   - Timeout: `5 seconds`
   - Healthy threshold: `1`
   - Unhealthy threshold: `5`

8. **Review and Create**
   - Review all settings
   - Click "Create & deploy"

### 3. Alternative: Deploy via AWS CLI

```bash
# Create apprunner service
aws apprunner create-service \
  --service-name chess-multiplayer-app \
  --source-configuration '{
    "ImageRepository": {
      "ImageIdentifier": "public.ecr.aws/docker/library/node:18-alpine",
      "ImageConfiguration": {
        "Port": "3001",
        "RuntimeEnvironmentVariables": {
          "NODE_ENV": "production"
        }
      },
      "ImageRepositoryType": "ECR_PUBLIC"
    },
    "AutoDeploymentsEnabled": true
  }' \
  --instance-configuration '{
    "Cpu": "0.25 vCPU",
    "Memory": "0.5 GB"
  }'
```

### 4. Update CloudFront (Optional)

If you want to use CloudFront with your App Runner service:

1. **Get App Runner URL**
   - Copy the service URL from App Runner console
   - Format: `https://xxxxxxxxxx.us-east-1.awsapprunner.com`

2. **Update CloudFront Origin**
   - Go to CloudFront console
   - Edit your distribution
   - Add new origin pointing to App Runner URL
   - Update behaviors to route to App Runner

### 5. Test Deployment

1. **Access the Application**
   - Use the App Runner service URL
   - Test game creation and multiplayer functionality

2. **Monitor Logs**
   - Check App Runner logs in CloudWatch
   - Monitor service health and performance

## Expected Costs
- **App Runner**: ~$7-15/month for basic usage
- **Data Transfer**: Minimal for chess game
- **CloudWatch Logs**: ~$1-2/month

## Troubleshooting

### Common Issues:
1. **Build Failures**: Check apprunner.yaml syntax
2. **WebSocket Issues**: Ensure CORS is configured for production
3. **Health Check Failures**: Verify /health endpoint responds
4. **Memory Issues**: Increase instance size if needed

### Logs Location:
- App Runner logs: CloudWatch → Log Groups → `/aws/apprunner/chess-multiplayer-app`

## Post-Deployment

1. **Test multiplayer functionality**
2. **Monitor performance metrics**
3. **Set up CloudWatch alarms**
4. **Configure custom domain (optional)**

Your chess application will be accessible at the App Runner service URL and support real-time multiplayer gameplay!