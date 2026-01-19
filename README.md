# 🚀 MERN DevOps CI/CD Pipeline

![CI/CD Pipeline](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?style=for-the-badge&logo=github-actions)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&logo=amazon-aws&logoColor=white)

A complete DevOps CI/CD pipeline demonstrating modern cloud-native application deployment using MERN stack (MongoDB, Express, React, Node.js) with automated testing, containerization, and orchestration.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [CI/CD Pipeline](#cicd-pipeline)
- [Deployment](#deployment)
- [Monitoring](#monitoring)
- [Contributing](#contributing)

## 🎯 Overview

This project showcases a production-ready DevOps workflow that includes:

- **Automated CI/CD**: GitHub Actions workflows for continuous integration and deployment
- **Containerization**: Docker multi-stage builds for optimized images
- **Infrastructure as Code**: Terraform for AWS EKS cluster provisioning
- **Container Orchestration**: Kubernetes manifests with auto-scaling capabilities
- **Security Scanning**: Automated vulnerability scanning with Snyk and Trivy
- **Testing**: Automated unit and integration tests

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         GitHub Repository                        │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      GitHub Actions CI/CD                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  Test    │  │  Build   │  │  Push    │  │  Deploy  │        │
│  │  Backend │→ │  Docker  │→ │  to      │→ │  to EKS  │        │
│  │ Frontend │  │  Images  │  │  Registry│  │          │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AWS EKS Cluster                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              Kubernetes Cluster                          │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐              │   │
│  │  │ Frontend │  │ Backend  │  │ MongoDB  │              │   │
│  │  │   Pods   │  │   Pods   │  │StatefulSet│              │   │
│  │  └─────┬────┘  └─────┬────┘  └──────────┘              │   │
│  │        │             │                                   │   │
│  │  ┌─────▼─────────────▼────────────────────────────────┐ │   │
│  │  │         Load Balancer / Ingress                    │ │   │
│  │  └────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                 │
                 ▼
        ┌────────────────┐
        │   End Users    │
        └────────────────┘
```

## 🛠️ Tech Stack

### Application
- **Frontend**: React 18, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB

### DevOps Tools
- **CI/CD**: GitHub Actions
- **Containerization**: Docker, Docker Compose
- **Orchestration**: Kubernetes (EKS)
- **IaC**: Terraform
- **Cloud Provider**: AWS (EKS, VPC, EC2, EBS)
- **Security Scanning**: Snyk, Trivy
- **Container Registry**: Docker Hub

## ✨ Features

### CI/CD Pipeline
- ✅ Automated testing on every push
- ✅ Multi-stage Docker builds for optimization
- ✅ Automated security scanning
- ✅ Continuous deployment to Kubernetes
- ✅ Rollback capabilities

### Infrastructure
- ✅ Infrastructure as Code with Terraform
- ✅ Auto-scaling node groups (On-Demand + Spot instances)
- ✅ High availability across multiple AZs
- ✅ Network isolation with VPC

### Application
- ✅ Responsive React frontend
- ✅ RESTful API backend
- ✅ MongoDB persistent storage
- ✅ Health check endpoints
- ✅ Horizontal pod autoscaling

## 📦 Prerequisites

- **AWS Account** with appropriate permissions
- **Docker** installed locally
- **kubectl** CLI tool
- **Terraform** >= 1.0
- **Node.js** >= 18
- **AWS CLI** configured
- **GitHub Account** for CI/CD

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/mern-devops-pipeline.git
cd mern-devops-pipeline
```

### 2. Local Development with Docker Compose

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Access the application
# Frontend: http://localhost
# Backend: http://localhost:5000
# MongoDB: mongodb://localhost:27017
```

### 3. Run Tests

```bash
# Backend tests
cd backend
npm install
npm test

# Frontend tests
cd ../frontend
npm install
npm test
```

### 4. Deploy Infrastructure with Terraform

```bash
cd terraform

# Initialize Terraform
terraform init

# Copy and update variables
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values

# Plan infrastructure
terraform plan

# Apply infrastructure
terraform apply

# Configure kubectl
aws eks update-kubeconfig --region us-east-1 --name mern-devops-cluster
```

### 5. Deploy to Kubernetes

```bash
cd ../k8s

# Update Docker image names in backend.yaml and frontend.yaml
# Replace YOUR_DOCKER_USERNAME with your actual Docker Hub username

# Apply Kubernetes manifests
kubectl apply -f namespace.yaml
kubectl apply -f mongodb.yaml
kubectl apply -f backend.yaml
kubectl apply -f frontend.yaml

# Check deployment status
kubectl get pods -n mern-devops
kubectl get services -n mern-devops
```

### 6. Setup GitHub Actions

1. **Fork this repository**

2. **Add GitHub Secrets** (Settings → Secrets and Variables → Actions):
   - `DOCKER_USERNAME`: Your Docker Hub username
   - `DOCKER_PASSWORD`: Your Docker Hub password/token
   - `AWS_ACCESS_KEY_ID`: AWS access key
   - `AWS_SECRET_ACCESS_KEY`: AWS secret key
   - `SNYK_TOKEN`: Snyk API token (optional for security scanning)

3. **Update workflow files**:
   - Edit [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml)
   - Update `BACKEND_IMAGE` and `FRONTEND_IMAGE` with your Docker Hub username

4. **Push to main branch** to trigger the pipeline

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

## 📁 Project Structure

```
mern-devops-pipeline/
├── backend/                    # Node.js Express backend
│   ├── tests/                  # Backend tests
│   ├── Dockerfile              # Backend Docker image
│   ├── server.js               # Main application file
│   └── package.json            # Dependencies
├── frontend/                   # React frontend
│   ├── public/                 # Static files
│   ├── src/                    # React components
│   ├── Dockerfile              # Frontend Docker image
│   └── package.json            # Dependencies
├── k8s/                        # Kubernetes manifests
│   ├── namespace.yaml          # Namespace definition
│   ├── mongodb.yaml            # MongoDB StatefulSet
│   ├── backend.yaml            # Backend deployment
│   ├── frontend.yaml           # Frontend deployment
│   └── ingress.yaml            # Ingress configuration
├── terraform/                  # Infrastructure as Code
│   ├── main.tf                 # Main Terraform config
│   ├── eks.tf                  # EKS cluster setup
│   ├── variables.tf            # Variable definitions
│   └── outputs.tf              # Output values
├── .github/
│   └── workflows/              # GitHub Actions workflows
│       ├── ci-cd.yml           # Main CI/CD pipeline
│       └── security.yml        # Security scanning
├── docker-compose.yml          # Local development setup
└── README.md                   # This file
```

## 🔄 CI/CD Pipeline

The CI/CD pipeline automatically triggers on:
- Push to `main` or `develop` branches
- Pull requests to `main`

### Pipeline Stages

1. **Test Backend**
   - Install dependencies
   - Run Jest tests
   - Generate coverage reports

2. **Test Frontend**
   - Install dependencies
   - Run React tests
   - Build production bundle

3. **Build & Push Docker Images**
   - Build multi-stage Docker images
   - Tag with branch name and commit SHA
   - Push to Docker Hub
   - Use layer caching for faster builds

4. **Security Scanning**
   - Scan dependencies with Snyk
   - Scan Docker images with Trivy
   - Upload results to GitHub Security

5. **Deploy to EKS**
   - Update kubeconfig
   - Apply Kubernetes manifests
   - Update deployment images
   - Wait for rollout completion
   - Verify deployment health

## 🚢 Deployment

### Manual Deployment

```bash
# Build images
docker build -t YOUR_USERNAME/mern-backend:latest ./backend
docker build -t YOUR_USERNAME/mern-frontend:latest ./frontend

# Push to registry
docker push YOUR_USERNAME/mern-backend:latest
docker push YOUR_USERNAME/mern-frontend:latest

# Deploy to Kubernetes
kubectl apply -f k8s/

# Check status
kubectl get all -n mern-devops
```

### Access the Application

```bash
# Get the LoadBalancer URL
kubectl get service frontend -n mern-devops

# Example output:
# NAME       TYPE           CLUSTER-IP      EXTERNAL-IP                                                              PORT(S)
# frontend   LoadBalancer   10.100.123.45   a1b2c3d4e5f6-1234567890.us-east-1.elb.amazonaws.com   80:31234/TCP
```

Visit the EXTERNAL-IP in your browser to access the application.

## 📊 Monitoring

### View Application Logs

```bash
# Backend logs
kubectl logs -f deployment/backend -n mern-devops

# Frontend logs
kubectl logs -f deployment/frontend -n mern-devops

# MongoDB logs
kubectl logs -f statefulset/mongodb -n mern-devops
```

### Check Resource Usage

```bash
# Pod resource usage
kubectl top pods -n mern-devops

# Node resource usage
kubectl top nodes
```

### Horizontal Pod Autoscaling

The application includes HPA configurations that automatically scale based on CPU and memory usage:

```bash
# Check HPA status
kubectl get hpa -n mern-devops

# Watch autoscaling in action
kubectl get hpa -n mern-devops --watch
```

## 🔐 Security

### Best Practices Implemented

- ✅ Multi-stage Docker builds to minimize image size
- ✅ Non-root containers
- ✅ Automated security scanning with Snyk and Trivy
- ✅ Secrets management with Kubernetes Secrets
- ✅ Network policies for pod isolation
- ✅ Resource limits and requests
- ✅ Health checks and readiness probes

### Secrets Management

Never commit sensitive data. Use:
- GitHub Secrets for CI/CD credentials
- Kubernetes Secrets for runtime configuration
- AWS Secrets Manager for production secrets

## 🧹 Cleanup

### Remove Kubernetes Resources

```bash
kubectl delete namespace mern-devops
```

### Destroy Infrastructure

```bash
cd terraform
terraform destroy
```

### Stop Local Environment

```bash
docker-compose down -v
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React team for the amazing frontend framework
- Express.js for the robust backend framework
- Docker for containerization
- Kubernetes for orchestration
- Terraform for infrastructure as code
- GitHub Actions for CI/CD

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**⭐ If you found this project helpful, please give it a star!**

Made with ❤️ by [Your Name]
