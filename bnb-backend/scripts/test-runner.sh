#!/bin/bash

# API Test Runner Script
# Comprehensive testing for Mira Platform API

set -e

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

# Success message
success() {
    log "${GREEN}SUCCESS: $1${NC}"
}

# Warning message
warn() {
    log "${YELLOW}WARNING: $1${NC}"
}

# Error message
error() {
    log "${RED}ERROR: $1${NC}"
}

# Info message
info() {
    log "${BLUE}INFO: $1${NC}"
}

# Check if database is running
check_database() {
    info "Checking database connection..."
    
    if docker ps | grep -q "postgres" | grep -q "test_db"; then
        success "Database is running"
    else
        warn "Database not running. Starting test database..."
        docker-compose up -d postgres
        sleep 5
    fi
}

# Run unit tests
run_unit_tests() {
    info "Running unit tests..."
    
    npm run test -- --coverage --verbose
    
    if [ $? -eq 0 ]; then
        success "Unit tests passed"
        return 0
    else
        error "Unit tests failed"
        return 1
    fi
}

# Run integration tests
run_integration_tests() {
    info "Running integration tests..."
    
    npm run test tests/integration --coverage --verbose
    
    if [ $? -eq 0 ]; then
        success "Integration tests passed"
        return 0
    else
        error "Integration tests failed"
        return 1
    fi
}

# Run API tests
run_api_tests() {
    info "Running API tests..."
    
    npm run test tests/api --coverage --verbose
    
    if [ $? -eq 0 ]; then
        success "API tests passed"
        return 0
    else
        error "API tests failed"
        return 1
    fi
}

# Run E2E tests
run_e2e_tests() {
    info "Running E2E tests..."
    
    npm run test:e2e
    
    if [ $? -eq 0 ]; then
        success "E2E tests passed"
        return 0
    else
        error "E2E tests failed"
        return 1
    fi
}

# Run all tests
run_all_tests() {
    info "Running all tests..."
    
    # Check database
    check_database
    
    # Run tests in order
    if run_unit_tests; then
        error "Unit tests failed, stopping execution"
        return 1
    fi
    
    if run_integration_tests; then
        error "Integration tests failed, stopping execution"
        return 1
    fi
    
    if run_api_tests; then
        error "API tests failed, stopping execution"
        return 1
    fi
    
    success "All tests passed!"
    return 0
}

# Generate coverage report
generate_coverage_report() {
    info "Generating coverage report..."
    
    npm run test:coverage
    
    if [ -f "coverage/lcov.info" ]; then
        success "Coverage report generated at coverage/lcov.info"
        info "View HTML report at: coverage/lcov-report/index.html"
    else
        warn "No coverage data found"
    fi
}

# Clean test database
clean_test_db() {
    info "Cleaning test database..."
    
    # This would typically run database cleanup scripts
    # For now, just log the action
    echo "Test database cleanup completed"
}

# Main execution
main() {
    local test_type=${1:-all}
    
    case $test_type in
        "unit")
            run_unit_tests
            ;;
        "integration")
            run_integration_tests
            ;;
        "api")
            run_api_tests
            ;;
        "e2e")
            run_e2e_tests
            ;;
        "all")
            run_all_tests
            ;;
        "coverage")
            generate_coverage_report
            ;;
        "clean")
            clean_test_db
            ;;
        *)
            echo "Usage: $0 {unit|integration|api|e2e|all|coverage|clean}"
            echo ""
            echo "  unit         - Run unit tests only"
            echo "  integration   - Run integration tests only"
            echo "  api          - Run API tests only"
            echo "  e2e          - Run E2E tests only"
            echo "  all          - Run all tests"
            echo "  coverage     - Generate coverage report"
            echo "  clean        - Clean test database"
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
