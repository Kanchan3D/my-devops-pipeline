# Terraform Setup Guide

This guide will help you set up the AWS EKS infrastructure using Terraform.

## Prerequisites

1. AWS CLI configured with appropriate credentials
2. Terraform >= 1.0 installed
3. kubectl installed
4. An S3 bucket for Terraform state (optional but recommended)

## Setup Steps

### 1. Configure AWS Credentials

```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Enter your preferred region (e.g., us-east-1)
```

### 2. Create S3 Bucket for Terraform State (Optional)

```bash
aws s3 mb s3://mern-devops-terraform-state --region us-east-1

# Create DynamoDB table for state locking
aws dynamodb create-table \
  --table-name terraform-state-lock \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1
```

### 3. Initialize Terraform

```bash
cd terraform

# Copy and edit variables
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values
nano terraform.tfvars

# Initialize Terraform
terraform init
```

### 4. Plan Infrastructure

```bash
terraform plan
```

Review the planned changes carefully.

### 5. Apply Infrastructure

```bash
terraform apply
```

Type `yes` when prompted to create the infrastructure.

This will create:
- VPC with public and private subnets
- NAT Gateways
- Internet Gateway
- EKS Cluster
- EKS Node Groups (On-Demand and Spot)
- Security Groups
- IAM Roles

**Note**: This process takes approximately 15-20 minutes.

### 6. Configure kubectl

After the infrastructure is created, configure kubectl:

```bash
aws eks update-kubeconfig --region us-east-1 --name mern-devops-cluster

# Verify connection
kubectl get nodes
```

### 7. Install Kubernetes Add-ons (Optional)

#### Metrics Server (for HPA)

```bash
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
```

#### AWS Load Balancer Controller

```bash
# Download policy
curl -o iam_policy.json https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.6.0/docs/install/iam_policy.json

# Create IAM policy
aws iam create-policy \
    --policy-name AWSLoadBalancerControllerIAMPolicy \
    --policy-document file://iam_policy.json

# Install using Helm
helm repo add eks https://aws.github.io/eks-charts
helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=mern-devops-cluster
```

## Cost Estimation

Approximate monthly costs (us-east-1):
- EKS Cluster: $72/month
- EC2 Instances (2x t3.medium): ~$60/month
- NAT Gateways: ~$65/month
- EBS Volumes: ~$10/month
- **Total**: ~$207/month

**Note**: Use Spot instances and single NAT gateway for development to reduce costs.

## Cleanup

To destroy all infrastructure:

```bash
# Delete Kubernetes resources first
kubectl delete namespace mern-devops

# Wait a few minutes for LoadBalancers to be deleted

# Destroy Terraform resources
terraform destroy
```

## Troubleshooting

### Issue: Terraform init fails

**Solution**: Check if S3 bucket exists and you have permissions.

### Issue: EKS cluster creation fails

**Solution**: Ensure your AWS account has sufficient service quotas for EC2, VPC, and EKS.

### Issue: kubectl can't connect

**Solution**: Run `aws eks update-kubeconfig` again and verify AWS credentials.

## Variables

Key variables in `terraform.tfvars`:

- `aws_region`: AWS region (default: us-east-1)
- `cluster_name`: EKS cluster name
- `cluster_version`: Kubernetes version
- `vpc_cidr`: VPC CIDR block

## Outputs

After successful apply, you'll see:
- `cluster_endpoint`: EKS cluster API endpoint
- `cluster_name`: EKS cluster name
- `vpc_id`: VPC ID
- `configure_kubectl`: Command to configure kubectl

## Security Considerations

1. Enable VPC Flow Logs
2. Use AWS Secrets Manager for sensitive data
3. Enable EKS audit logging
4. Regularly update the cluster version
5. Use IAM roles for service accounts (IRSA)

## References

- [Terraform EKS Module](https://registry.terraform.io/modules/terraform-aws-modules/eks/aws/latest)
- [AWS EKS Best Practices](https://aws.github.io/aws-eks-best-practices/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
