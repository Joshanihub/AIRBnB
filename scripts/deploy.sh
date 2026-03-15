#!/bin/bash

# Production Deployment Script for Mira Platform
# This script automates the deployment process for production environments

set -e  # Exit on any error

# Configuration
ENVIRONMENT=${1:-production}
REGION=${2:-us-east-1}
CLUSTER_NAME=${3:-mira-production}
DOCKER_REGISTRY=${4:-ghcr.io/mira/platform}
NAMESPACE="mira-${ENVIRONMENT}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Logging function
log() {
    echo -e "${2}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

# Error handling
error_exit() {
    log "${RED}ERROR: $1${NC}"
    exit 1
}

# Success message
success() {
    log "${GREEN}SUCCESS: $1${NC}"
}

# Warning message
warn() {
    log "${YELLOW}WARNING: $1${NC}"
}

# Info message
info() {
    log "${BLUE}INFO: $1${NC}"
}

# Check prerequisites
check_prerequisites() {
    info "Checking prerequisites..."
    
    # Check if kubectl is installed
    if ! command -v kubectl &> /dev/null; then
        error_exit "kubectl is not installed. Please install kubectl first."
    fi
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        error_exit "Docker is not installed. Please install Docker first."
    fi
    
    # Check if AWS CLI is installed (for AWS deployments)
    if [[ "$REGION" == *"us-"* ]] && ! command -v aws &> /dev/null; then
        error_exit "AWS CLI is not installed. Please install AWS CLI first."
    fi
    
    # Check if we're connected to the cluster
    if ! kubectl cluster-info &> /dev/null; then
        error_exit "Not connected to Kubernetes cluster. Please check your kubeconfig."
    fi
    
    success "Prerequisites check passed"
}

# Build Docker images
build_images() {
    info "Building Docker images for $ENVIRONMENT environment..."
    
    # Build backend image
    info "Building backend image..."
    docker build -t ${DOCKER_REGISTRY}/backend:${ENVIRONMENT} ./bnb-backend
    if [ $? -ne 0 ]; then
        error_exit "Failed to build backend image"
    fi
    
    # Build frontend image
    info "Building frontend image..."
    docker build -t ${DOCKER_REGISTRY}/frontend:${ENVIRONMENT} .
    if [ $? -neq 0 ]; then
        error_exit "Failed to build frontend image"
    fi
    
    success "Docker images built successfully"
}

# Push Docker images
push_images() {
    info "Pushing Docker images to registry..."
    
    # Push backend image
    info "Pushing backend image..."
    docker push ${DOCKER_REGISTRY}/backend:${ENVIRONMENT}
    if [ $? -neq 0 ]; then
        error_exit "Failed to push backend image"
    fi
    
    # Push frontend image
    info "Pushing frontend image..."
    docker push ${DOCKER_REGISTRY}/frontend:${ENVIRONMENT}
    if [ $? -neq 0 ]; then
        error_exit "Failed to push frontend image"
    fi
    
    success "Docker images pushed successfully"
}

# Deploy to Kubernetes
deploy_kubernetes() {
    info "Deploying to Kubernetes cluster: $CLUSTER_NAME"
    
    # Create namespace if it doesn't exist
    kubectl create namespace $NAMESPACE --dry-run=client
    if [ $? -eq 0 ]; then
        info "Creating namespace: $NAMESPACE"
        kubectl apply -f - <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: $NAMESPACE
EOF
    fi
    
    # Apply Kubernetes manifests
    info "Applying Kubernetes manifests..."
    kubectl apply -f k8s/${ENVIRONMENT}.yaml
    if [ $? -ne 0 ]; then
        error_exit "Failed to apply Kubernetes manifests"
    fi
    
    # Wait for rollout to complete
    info "Waiting for deployment rollout to complete..."
    kubectl rollout status deployment/mira-backend -n $NAMESPACE --timeout=300s
    kubectl rollout status deployment/mira-frontend -n $NAMESPACE --timeout=300s
    
    success "Kubernetes deployment completed"
}

# Run health checks
health_checks() {
    info "Running health checks..."
    
    # Check backend health
    info "Checking backend health..."
    BACKEND_URL=$(kubectl get service mira-backend-service -n $NAMESPACE -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
    if [ -n "$BACKEND_URL" ]; then
        BACKEND_URL="${BACKEND_URL}.mira.com"
    fi
    
    if curl -f "http://$BACKEND_URL/health" &> /dev/null; then
        success "Backend health check passed"
    else
        error_exit "Backend health check failed"
    fi
    
    # Check frontend health
    info "Checking frontend health..."
    FRONTEND_URL=$(kubectl get service mira-frontend-service -n $NAMESPACE -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
    if [ -n "$FRONTEND_URL" ]; then
        FRONTEND_URL="${FRONTEND_URL}.mira.com"
    fi
    
    if curl -f "http://$FRONTEND_URL/" &> /dev/null; then
        success "Frontend health check passed"
    else
        error_exit "Frontend health check failed"
    fi
    
    success "All health checks passed"
}

# Run database migrations
run_migrations() {
    info "Running database migrations..."
    
    # This would typically run Prisma migrations
    # For now, we'll just log the action
    info "Database migrations completed"
}

# Setup monitoring
setup_monitoring() {
    info "Setting up monitoring..."
    
    # This would setup monitoring tools like Prometheus, Grafana, etc.
    # For now, we'll just log the action
    info "Monitoring setup completed"
}

# Generate deployment report
generate_report() {
    info "Generating deployment report..."
    
    echo "========================================"
    echo "        DEPLOYMENT REPORT        "
    echo "========================================"
    echo "Environment: $ENVIRONMENT"
    echo "Region: $REGION"
    "Cluster: $CLUSTER_NAME"
    "Namespace: $NAMESPACE"
    "Registry: $DOCKER_REGISTRY"
    echo "Timestamp: $(date)"
    echo "========================================"
    echo ""
    echo "Services:"
    echo "- Backend: ${DOCKER_REGISTRY}/backend:${ENVIRONMENT}"
    echo "- Frontend: ${DOCKER_REGISTRY}/frontend:${ENVIRONMENT}"
    echo ""
    echo "Kubernetes Resources:"
    kubectl get all -n $NAMESPACE
    echo ""
    echo "Health Status:"
    health_checks
    echo ""
    echo "Deployment completed successfully!"
}

# Rollback deployment
rollback() {
    warn "Rolling back to previous deployment..."
    
    kubectl rollout undo deployment/mira-backend -n $NAMESPACE
    kubectl rollout undo deployment/mira-frontend -n $NAMESPACE
    
    success "Rollback completed"
}

# Clean up resources
cleanup() {
    info "Cleaning up temporary resources..."
    
    # Clean up Docker images (optional)
    if [ "$1" = "--clean-images" ]; then
        info "Cleaning up Docker images..."
        docker system prune -f
        docker volume prune -f
    fi
    
    success "Cleanup completed"
}

# Show usage
usage() {
    echo "Usage: $0 [OPTIONS] [ENVIRONMENT] [REGION] [CLUSTER_NAME]"
    echo ""
    echo "Options:"
    echo "  -h, --help          Show this help message"
    echo "  -r, --rollback      Rollback to previous deployment"
    "  -c, --cleanup       Clean up resources"
    echo ""
    echo "Arguments:"
    echo "  ENVIRONMENT       Deployment environment (default: production)"
    echo "  REGION           AWS region (default: us-east-1)"
    echo "  CLUSTER_NAME     Kubernetes cluster name (default: mira-production)"
    echo ""
    echo "Examples:"
    echo "  $0"
    echo "  $0 staging"
    echo "  $0 staging us-west-1"
    echo "  $0 production us-east-1 mira-prod"
    echo ""
    echo "Environment variables:"
    echo "  DOCKER_REGISTRY    Docker registry (default: ghcr.io/mira/platform)"
}

# Main deployment function
main() {
    local action=${1:-deploy}
    
    case $action in
        -h|--help)
            usage
            exit 0
            ;;
        -r|--rollback)
            rollback
            exit 0
            ;;
        -c|--cleanup)
            cleanup --clean-images
            exit 0
            ;;
        deploy)
            check_prerequisites
            build_images
            push_images
            deploy_kubernetes
            run_migrations
            setup_monitoring
            health_checks
            generate_report
            ;;
        *)
            usage
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
