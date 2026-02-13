# Authentication Architecture

## Overview
This document defines the authentication system architecture for the AIRBnB platform.
**Last Updated:** 2026-02-05

## Core Principles

### 1. Single Source of Truth
- **ONE** users table
- **ONE** role per user
- **ONE** auth provider per user
- **NO** role inference
- **NO** magic detection
- **NO** fallback logic

### 2. Role Enforcement
- Roles are assigned EXPLICITLY during registration
- Backend validates and returns role
- Frontend routes based ONLY on backend-provided role
- Frontend NEVER decides role independently

### 3. Auth Provider Isolation
- Each user has ONE primary auth provider
- Providers: EMAIL, PHONE, GOOGLE
- No mixing of providers for same account

## User Schema
