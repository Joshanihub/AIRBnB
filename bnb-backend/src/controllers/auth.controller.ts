import { Request, Response } from 'express';
import logger from '../utils/logger.js';
import supabaseAdmin from '../config/supabase.js';
import { serializeAuthUser } from '../services/supabase-auth.service.js';

export const deprecatedJwtAuth = async (_req: Request, res: Response) => {
  res.status(410).json({
    message:
      'This endpoint has moved to Supabase Auth. Use supabase-js for login, signup, OAuth, password reset, and session refresh.',
  });
};

export const signup = deprecatedJwtAuth;
export const login = deprecatedJwtAuth;
export const googleLogin = deprecatedJwtAuth;
export const refreshSession = deprecatedJwtAuth;
export const requestOtp = deprecatedJwtAuth;
export const verifyOtp = deprecatedJwtAuth;
export const forgotPassword = deprecatedJwtAuth;
export const resetPassword = deprecatedJwtAuth;

export const logout = async (_req: Request, res: Response) => {
  res.json({ message: 'Use supabase.auth.signOut() on the client. Backend compatibility state cleared.' });
};

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!(req as any).user?.id) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', (req as any).user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: serializeAuthUser(user) });
  } catch (error: any) {
    logger.error('Get profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const allowedFields = [
      'name',
      'phone',
      'profile_picture_url',
      'preferred_language',
      'preferred_currency',
      'business_name',
      'business_phone',
      'bank_account_number',
      'payout_preference',
    ];

    const updateData = Object.fromEntries(
      allowedFields
        .filter((field) => Object.prototype.hasOwnProperty.call(req.body, field))
        .map((field) => [field, req.body[field]]),
    );

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .update({ ...updateData, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select('*')
      .single();

    if (error) throw error;
    res.json({ user: serializeAuthUser(user) });
  } catch (error: any) {
    logger.error('Update profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const submitIdentityVerification = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const { id_type, id_front_url, id_back_url, selfie_url } = req.body;
    if (!id_type || !id_front_url || !selfie_url) {
      return res.status(400).json({ message: 'ID type, front image, and selfie are required.' });
    }

    const verificationData = {
      id_type,
      id_front_url,
      id_back_url: id_back_url || null,
      selfie_url,
      submitted_at: new Date().toISOString(),
      status: 'pending_review',
    };

    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        verification_data: verificationData,
        identity_doc_type: id_type,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (updateError) throw updateError;

    await supabaseAdmin.from('AuditLog').insert({
      user_id: userId,
      action: 'IDENTITY_VERIFICATION_SUBMITTED',
      entity: 'USER',
      entity_id: userId,
      new_values: { id_type, status: 'pending_review' },
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
    });

    res.json({
      message: 'Identity verification submitted. Review takes 1-3 business days.',
      verification_status: 'pending_review',
    });
  } catch (error: any) {
    logger.error('Submit identity verification error:', error);
    res.status(500).json({ message: 'Failed to submit identity verification.' });
  }
};
