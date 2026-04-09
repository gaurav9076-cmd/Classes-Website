# CP Acharya Classes - Google Cloud Deployment Guide

## Prerequisites

1. **Google Cloud Account**: Sign up at [Google Cloud Console](https://console.cloud.google.com/)
2. **Node.js**: Version 18 or higher
3. **Google Cloud CLI**: Install from [here](https://cloud.google.com/sdk/docs/install)
4. **MongoDB Atlas Account**: For database hosting

## Step 1: Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Create a database user
4. Get your connection string
5. Whitelist Google Cloud IP ranges (0.0.0.0/0 for development)

## Step 2: Configure Environment Variables

1. Copy `production.env` to `.env`
2. Update the following values:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cp_acharya_db
   JWT_SECRET=your_secure_secret_key_here
   ```

## Step 3: Deploy to Google App Engine

### Option A: App Engine (Recommended for beginners)

1. **Initialize App Engine**:
   ```bash
   gcloud app create --region=us-central
   ```

2. **Deploy**:
   ```bash
   gcloud app deploy
   ```

3. **View your app**:
   ```bash
   gcloud app browse
   ```

### Option B: Cloud Run (More flexible)

1. **Build and push container**:
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT-ID/cp-acharya-classes
   ```

2. **Deploy to Cloud Run**:
   ```bash
   gcloud run deploy cp-acharya-classes \
     --image gcr.io/PROJECT-ID/cp-acharya-classes \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

## Step 4: Configure Custom Domain (Optional)

1. In Google Cloud Console, go to App Engine → Settings → Custom Domains
2. Add your domain
3. Update DNS records as instructed
4. Update CORS settings in your environment variables

## Step 5: Set Up Monitoring

1. Enable Cloud Monitoring
2. Set up alerts for errors and performance
3. Monitor database connections and API usage

## Environment-Specific Configurations

### Development
- Use local MongoDB or MongoDB Atlas
- Set `NODE_ENV=development`
- Enable detailed logging

### Production
- Use MongoDB Atlas
- Set `NODE_ENV=production`
- Enable security headers
- Set up SSL certificates

## Security Checklist

- [ ] Environment variables are set securely
- [ ] MongoDB connection string is secure
- [ ] JWT secret is strong and unique
- [ ] CORS is configured for production domains
- [ ] Rate limiting is enabled
- [ ] Helmet security headers are active

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**:
   - Check connection string
   - Verify IP whitelist in MongoDB Atlas
   - Ensure database user has proper permissions

2. **Build Failures**:
   - Check Node.js version compatibility
   - Verify all dependencies are in package.json
   - Check for syntax errors

3. **Runtime Errors**:
   - Check logs: `gcloud app logs tail`
   - Verify environment variables
   - Check database connectivity

### Useful Commands

```bash
# View logs
gcloud app logs tail

# Check service status
gcloud app services list

# Update environment variables
gcloud app deploy --set-env-vars KEY=VALUE

# Rollback deployment
gcloud app versions list
gcloud app services set-traffic default --splits VERSION=1
```

## Cost Optimization

- **App Engine**: Free tier includes 28 instance hours per day
- **Cloud Run**: Pay per request, free tier available
- **MongoDB Atlas**: Free tier includes 512MB storage
- **Cloud Storage**: Free tier includes 5GB

## Next Steps

1. Set up CI/CD pipeline with GitHub Actions
2. Implement automated testing
3. Add monitoring and alerting
4. Set up backup strategies
5. Implement caching for better performance

## Support

For issues related to:
- **Google Cloud**: Check [Google Cloud Documentation](https://cloud.google.com/docs)
- **MongoDB**: Check [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- **Project-specific**: Check the project README.md
