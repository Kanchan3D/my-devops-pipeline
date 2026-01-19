# GitHub Actions Setup Guide

This guide explains how to set up GitHub Actions for automated CI/CD.

## Prerequisites

1. GitHub account
2. Docker Hub account
3. AWS account with EKS cluster deployed
4. Repository forked or created

## Setup Steps

### 1. Fork/Create Repository

Fork this repository or create a new one with this code.

### 2. Create Docker Hub Account

1. Sign up at [hub.docker.com](https://hub.docker.com)
2. Create an access token:
   - Go to Account Settings → Security
   - Click "New Access Token"
   - Name it "GitHub Actions"
   - Copy the token (you won't see it again!)

### 3. Configure GitHub Secrets

Go to your repository → Settings → Secrets and Variables → Actions

Add the following secrets:

#### Required Secrets

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `DOCKER_USERNAME` | Your Docker Hub username | `yourusername` |
| `DOCKER_PASSWORD` | Docker Hub access token | `dckr_pat_abc123...` |
| `AWS_ACCESS_KEY_ID` | AWS access key | `AKIAIOSFODNN7EXAMPLE` |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY` |

#### Optional Secrets (for security scanning)

| Secret Name | Description |
|-------------|-------------|
| `SNYK_TOKEN` | Snyk API token for dependency scanning |

### 4. Update Workflow Files

#### Update Docker Image Names

Edit [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml):

```yaml
env:
  DOCKER_REGISTRY: docker.io
  BACKEND_IMAGE: YOUR_DOCKER_USERNAME/mern-backend  # ← Change this
  FRONTEND_IMAGE: YOUR_DOCKER_USERNAME/mern-frontend  # ← Change this
```

#### Update EKS Cluster Name (if changed)

```yaml
env:
  EKS_CLUSTER_NAME: mern-devops-cluster  # ← Update if you used a different name
  AWS_REGION: us-east-1  # ← Update if using a different region
```

### 5. Update Kubernetes Manifests

Update the image names in your Kubernetes manifests:

**k8s/backend.yaml**:
```yaml
spec:
  containers:
    - name: backend
      image: YOUR_DOCKER_USERNAME/mern-backend:latest  # ← Change this
```

**k8s/frontend.yaml**:
```yaml
spec:
  containers:
    - name: frontend
      image: YOUR_DOCKER_USERNAME/mern-frontend:latest  # ← Change this
```

### 6. Create AWS IAM User for GitHub Actions

```bash
# Create IAM policy
cat > github-actions-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "eks:DescribeCluster",
        "eks:ListClusters",
        "eks:UpdateClusterConfig"
      ],
      "Resource": "*"
    }
  ]
}
EOF

# Create IAM user
aws iam create-user --user-name github-actions

# Create policy
aws iam create-policy \
  --policy-name GitHubActionsEKSPolicy \
  --policy-document file://github-actions-policy.json

# Attach policy to user
aws iam attach-user-policy \
  --user-name github-actions \
  --policy-arn arn:aws:iam::YOUR_ACCOUNT_ID:policy/GitHubActionsEKSPolicy

# Create access key
aws iam create-access-key --user-name github-actions
```

Save the Access Key ID and Secret Access Key in GitHub Secrets.

### 7. Test the Pipeline

Push a commit to the main branch:

```bash
git add .
git commit -m "Test CI/CD pipeline"
git push origin main
```

### 8. Monitor Workflow

1. Go to your repository on GitHub
2. Click on "Actions" tab
3. You should see the workflow running
4. Click on the workflow to see detailed logs

## Workflow Stages

The CI/CD pipeline consists of 4 main jobs:

### 1. test-backend
- Sets up Node.js environment
- Installs dependencies
- Runs Jest tests
- Uploads coverage to Codecov

### 2. test-frontend
- Sets up Node.js environment
- Installs dependencies
- Runs React tests
- Builds production bundle

### 3. build-and-push
- Only runs on push to main branch
- Builds Docker images for backend and frontend
- Tags images with branch name and commit SHA
- Pushes images to Docker Hub
- Uses layer caching for faster builds

### 4. deploy
- Only runs after successful build
- Configures AWS credentials
- Updates kubeconfig for EKS
- Applies Kubernetes manifests
- Updates deployment images
- Waits for rollout to complete
- Verifies deployment

## Workflow Triggers

The workflow runs on:
- **Push** to `main` or `develop` branches
- **Pull requests** to `main` branch

## Customization

### Change Deployment Branch

To deploy on different branches, edit the workflow conditions:

```yaml
if: github.event_name == 'push' && github.ref == 'refs/heads/YOUR_BRANCH'
```

### Add Slack Notifications

Add this step to notify on deployment:

```yaml
- name: Slack Notification
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    text: 'Deployment to EKS completed!'
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
  if: always()
```

### Add Environment-specific Deployments

Create separate workflows for staging and production:

```yaml
# .github/workflows/deploy-staging.yml
on:
  push:
    branches: [develop]

# .github/workflows/deploy-production.yml
on:
  push:
    branches: [main]
```

## Troubleshooting

### Issue: Docker push fails

**Solution**: Verify Docker Hub credentials in GitHub Secrets.

### Issue: EKS deployment fails with "Unauthorized"

**Solution**: Ensure AWS credentials have EKS permissions and the IAM user is added to the EKS cluster's aws-auth ConfigMap:

```bash
kubectl edit configmap aws-auth -n kube-system
```

Add:
```yaml
mapUsers: |
  - userarn: arn:aws:iam::ACCOUNT_ID:user/github-actions
    username: github-actions
    groups:
      - system:masters
```

### Issue: Tests fail in CI but pass locally

**Solution**: 
- Check Node.js version compatibility
- Ensure all environment variables are set
- Review test logs in GitHub Actions

## Security Best Practices

1. ✅ Use access tokens instead of passwords
2. ✅ Rotate credentials regularly
3. ✅ Use least privilege IAM policies
4. ✅ Enable branch protection rules
5. ✅ Require pull request reviews
6. ✅ Enable secret scanning
7. ✅ Use environment-specific secrets

## Monitoring

### View Workflow Runs

- Go to Actions tab
- Click on any workflow run
- View detailed logs for each step

### Enable Notifications

Settings → Notifications → Actions:
- Enable email notifications for failed workflows
- Configure Slack/Discord webhooks

## References

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Build Push Action](https://github.com/docker/build-push-action)
- [AWS Actions](https://github.com/aws-actions)
