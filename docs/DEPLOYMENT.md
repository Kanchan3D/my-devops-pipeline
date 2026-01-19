# Deployment Guide

Complete guide for deploying the MERN application to Kubernetes.

## Prerequisites

- EKS cluster running (see [TERRAFORM.md](TERRAFORM.md))
- kubectl configured
- Docker images built and pushed to registry

## Quick Deploy

```bash
# Apply all manifests
kubectl apply -f k8s/

# Check status
kubectl get all -n mern-devops
```

## Detailed Deployment Steps

### 1. Create Namespace

```bash
kubectl apply -f k8s/namespace.yaml
```

Verify:
```bash
kubectl get namespace mern-devops
```

### 2. Deploy MongoDB

```bash
kubectl apply -f k8s/mongodb.yaml
```

This creates:
- PersistentVolumeClaim for data storage
- StatefulSet for MongoDB
- Headless Service for pod discovery

Wait for MongoDB to be ready:
```bash
kubectl wait --for=condition=ready pod -l app=mongodb -n mern-devops --timeout=300s
```

Check MongoDB:
```bash
kubectl get statefulset mongodb -n mern-devops
kubectl logs statefulset/mongodb -n mern-devops
```

### 3. Deploy Backend

First, update the image in [k8s/backend.yaml](k8s/backend.yaml):

```yaml
image: YOUR_DOCKER_USERNAME/mern-backend:latest
```

Then deploy:

```bash
kubectl apply -f k8s/backend.yaml
```

This creates:
- ConfigMap for environment variables
- Deployment with 3 replicas
- ClusterIP Service
- HorizontalPodAutoscaler

Verify backend:
```bash
kubectl get deployment backend -n mern-devops
kubectl get pods -l app=backend -n mern-devops
```

Test backend health:
```bash
kubectl run -it --rm debug --image=curlimages/curl --restart=Never -- curl http://backend.mern-devops.svc.cluster.local:5000/health
```

### 4. Deploy Frontend

Update the image in [k8s/frontend.yaml](k8s/frontend.yaml):

```yaml
image: YOUR_DOCKER_USERNAME/mern-frontend:latest
```

Deploy:

```bash
kubectl apply -f k8s/frontend.yaml
```

This creates:
- Deployment with 2 replicas
- LoadBalancer Service
- HorizontalPodAutoscaler

Wait for LoadBalancer:
```bash
kubectl get service frontend -n mern-devops --watch
```

### 5. Access the Application

Get the LoadBalancer URL:

```bash
kubectl get service frontend -n mern-devops -o jsonpath='{.status.loadBalancer.ingress[0].hostname}'
```

Visit the URL in your browser!

### 6. (Optional) Setup Ingress

If you want to use a custom domain with TLS:

```bash
# Install NGINX Ingress Controller
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/aws/deploy.yaml

# Install cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml

# Update domain in k8s/ingress.yaml
nano k8s/ingress.yaml

# Apply ingress
kubectl apply -f k8s/ingress.yaml
```

## Configuration

### Environment Variables

Backend environment variables are defined in ConfigMap:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: backend-config
data:
  NODE_ENV: "production"
  PORT: "5000"
  MONGODB_URI: "mongodb://mongodb:27017/mern-devops"
```

To update:
```bash
kubectl edit configmap backend-config -n mern-devops
kubectl rollout restart deployment/backend -n mern-devops
```

### Secrets Management

For sensitive data, use Kubernetes Secrets:

```bash
# Create secret
kubectl create secret generic backend-secret \
  --from-literal=JWT_SECRET=your-secret-key \
  -n mern-devops

# Use in deployment
envFrom:
  - secretRef:
      name: backend-secret
```

## Scaling

### Manual Scaling

```bash
# Scale backend
kubectl scale deployment backend --replicas=5 -n mern-devops

# Scale frontend
kubectl scale deployment frontend --replicas=3 -n mern-devops
```

### Auto Scaling

HorizontalPodAutoscaler is configured to scale based on CPU and memory:

```bash
# Check HPA status
kubectl get hpa -n mern-devops

# Example output:
# NAME           REFERENCE            TARGETS         MINPODS   MAXPODS   REPLICAS
# backend-hpa    Deployment/backend   45%/70%, 60%/80%   2         10        3
# frontend-hpa   Deployment/frontend  30%/70%, 40%/80%   2         6         2
```

Watch autoscaling:
```bash
kubectl get hpa -n mern-devops --watch
```

## Monitoring

### View Logs

```bash
# Backend logs
kubectl logs -f deployment/backend -n mern-devops

# Frontend logs
kubectl logs -f deployment/frontend -n mern-devops

# MongoDB logs
kubectl logs -f statefulset/mongodb -n mern-devops

# All pods
kubectl logs -f -l app=backend -n mern-devops --all-containers=true
```

### Resource Usage

```bash
# Pod resources
kubectl top pods -n mern-devops

# Node resources
kubectl top nodes
```

### Events

```bash
# Namespace events
kubectl get events -n mern-devops --sort-by='.lastTimestamp'

# Specific pod events
kubectl describe pod POD_NAME -n mern-devops
```

## Updates and Rollbacks

### Update Deployment

```bash
# Update image
kubectl set image deployment/backend backend=YOUR_USERNAME/mern-backend:v2.0 -n mern-devops

# Or edit deployment
kubectl edit deployment backend -n mern-devops
```

### Rollout Status

```bash
kubectl rollout status deployment/backend -n mern-devops
```

### Rollback

```bash
# View rollout history
kubectl rollout history deployment/backend -n mern-devops

# Rollback to previous version
kubectl rollout undo deployment/backend -n mern-devops

# Rollback to specific revision
kubectl rollout undo deployment/backend --to-revision=2 -n mern-devops
```

## Troubleshooting

### Pods Not Starting

```bash
# Check pod status
kubectl get pods -n mern-devops

# Describe pod
kubectl describe pod POD_NAME -n mern-devops

# View logs
kubectl logs POD_NAME -n mern-devops

# Previous logs (if crashed)
kubectl logs POD_NAME -n mern-devops --previous
```

### Service Not Accessible

```bash
# Check service
kubectl get service -n mern-devops

# Check endpoints
kubectl get endpoints -n mern-devops

# Test from inside cluster
kubectl run -it --rm debug --image=curlimages/curl --restart=Never -- curl http://backend:5000/health
```

### Database Connection Issues

```bash
# Check MongoDB pod
kubectl get pod -l app=mongodb -n mern-devops

# Check MongoDB logs
kubectl logs statefulset/mongodb -n mern-devops

# Test connection
kubectl run -it --rm mongo-client --image=mongo:7.0 --restart=Never -- mongosh mongodb://mongodb.mern-devops.svc.cluster.local:27017/mern-devops
```

### HPA Not Working

```bash
# Install metrics server (if not installed)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml

# Check metrics server
kubectl get deployment metrics-server -n kube-system

# Check if metrics are available
kubectl top pods -n mern-devops
```

## Health Checks

### Liveness Probe

Checks if the container is alive. If fails, Kubernetes restarts the container.

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 5000
  initialDelaySeconds: 30
  periodSeconds: 10
```

### Readiness Probe

Checks if the container is ready to serve traffic. If fails, removes from service endpoints.

```yaml
readinessProbe:
  httpGet:
    path: /health
    port: 5000
  initialDelaySeconds: 10
  periodSeconds: 5
```

## Backup and Recovery

### Backup MongoDB Data

```bash
# Create backup
kubectl exec statefulset/mongodb -n mern-devops -- mongodump --archive=/tmp/backup.archive

# Copy backup to local
kubectl cp mern-devops/mongodb-0:/tmp/backup.archive ./mongodb-backup.archive
```

### Restore MongoDB Data

```bash
# Copy backup to pod
kubectl cp ./mongodb-backup.archive mern-devops/mongodb-0:/tmp/backup.archive

# Restore
kubectl exec statefulset/mongodb -n mern-devops -- mongorestore --archive=/tmp/backup.archive
```

## Performance Optimization

### Resource Requests and Limits

Properly set resource requests and limits:

```yaml
resources:
  requests:
    memory: "256Mi"
    cpu: "200m"
  limits:
    memory: "512Mi"
    cpu: "500m"
```

### Pod Disruption Budget

Ensure availability during voluntary disruptions:

```bash
cat <<EOF | kubectl apply -f -
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: backend-pdb
  namespace: mern-devops
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: backend
EOF
```

## Security Hardening

### Network Policies

Restrict pod-to-pod communication:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: backend-network-policy
  namespace: mern-devops
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 5000
```

### Pod Security Standards

Apply pod security standards:

```bash
kubectl label namespace mern-devops pod-security.kubernetes.io/enforce=restricted
```

## Clean Up

### Delete All Resources

```bash
# Delete namespace (removes everything)
kubectl delete namespace mern-devops
```

### Delete Individual Resources

```bash
kubectl delete -f k8s/frontend.yaml
kubectl delete -f k8s/backend.yaml
kubectl delete -f k8s/mongodb.yaml
kubectl delete -f k8s/namespace.yaml
```

## References

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [AWS EKS Best Practices](https://aws.github.io/aws-eks-best-practices/)
- [Kubernetes Patterns](https://www.redhat.com/en/resources/oreilly-kubernetes-patterns-cloud-native-apps)
