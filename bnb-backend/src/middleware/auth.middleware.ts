import { Request, Response, NextFunction } from 'express'
import { createClient } from '@supabase/supabase-js'

// Use SERVICE ROLE key — this is the only key that can validate
// tokens issued by signInWithPassword on the client side
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    }
  }
)

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        role: string
        name?: string
        supabaseAuthId?: string
        roles?: string[]
        permissions?: string[]
      }
    }
  }
}

export interface AuthRequest extends Request {
  user?: {
    id: string
    email: string
    role: string
    name?: string
    supabaseAuthId?: string
    roles?: string[]
    permissions?: string[]
  }
}

export interface AuthenticatedRequest extends AuthRequest {}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED'
    })
  }

  const token = authHeader.replace('Bearer ', '').trim()

  // Use getUser() with the token — this validates against Supabase Auth
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)

  if (error || !user) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      code: 'AUTH_INVALID'
    })
  }

  // Fetch role from users table (authoritative source — profiles is deprecated)
  const { data: profile, error: profileError } = await supabaseAdmin
    .from('users')
    .select('id, role, name')
    .eq('supabase_auth_id', user.id)
    .single()

  if (profileError || !profile) {
    return res.status(401).json({
      success: false,
      error: 'User profile not found',
      code: 'PROFILE_NOT_FOUND'
    })
  }

  // Attach user to request
  ;(req as AuthRequest).user = {
    id: String(profile.id),
    email: user.email!,
    role: profile.role,
    name: profile.name,
    supabaseAuthId: user.id,
    roles: [profile.role]
  }

  next()
}

export const requireAuth = authenticate

export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next()
  }

  const token = authHeader.replace('Bearer ', '').trim()
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token)

  if (!error && user) {
    const { data: profile } = await supabaseAdmin
      .from('users')
      .select('id, role, name')
      .eq('supabase_auth_id', user.id)
      .single()

    if (profile) {
      ;(req as AuthRequest).user = {
        id: String(profile.id),
        email: user.email!,
        role: profile.role,
        name: profile.name,
        supabaseAuthId: user.id,
        roles: [profile.role]
      }
    }
  }

  next()
}

// Support both array and rest params for requireRole
export const requireRole = (...rolesArgs: any[]) => {
  // If first arg is array, use it. Otherwise use all args
  const roles = Array.isArray(rolesArgs[0]) ? rolesArgs[0] : rolesArgs;
  
  return (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthRequest
    if (!authReq.user || !roles.includes(authReq.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required: ${roles.join(' or ')}`,
        code: 'FORBIDDEN'
      })
    }
    next()
  }
}

export const requireHost = requireRole(['HOST', 'ADMIN', 'SUPER_ADMIN'])
export const requireAdmin = requireRole(['ADMIN', 'SUPER_ADMIN'])
export const requireSuperAdmin = requireRole(['SUPER_ADMIN'])
