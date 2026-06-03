import supabaseAdmin from '../config/supabase.js';
import { normalizeRole, Role } from '../types/supabase.js';

export type SupabaseAuthUser = {
  id: string;
  email?: string | null;
  phone?: string | null;
  user_metadata?: Record<string, any>;
  app_metadata?: Record<string, any>;
};

const inferAuthProvider = (user: SupabaseAuthUser) => {
  const provider = String(user.app_metadata?.provider || '').toLowerCase();
  if (provider === 'google') return 'GOOGLE' as const;
  if (user.phone && !user.email) return 'PHONE' as const;
  return 'EMAIL' as const;
};

export const verifySupabaseAccessToken = async (token: string): Promise<SupabaseAuthUser> => {
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data.user) {
    throw new Error(error?.message || 'Supabase token verification failed');
  }

  return data.user as SupabaseAuthUser;
};

export const findOrCreateLocalUserForSupabaseUser = async (authUser: SupabaseAuthUser) => {
  const metadata = authUser.user_metadata || {};
  const requestedRole = normalizeRole(metadata.requested_role);
  const name = metadata.name || metadata.full_name || metadata.display_name || authUser.email || authUser.phone || 'Guest';
  const profilePicture = metadata.avatar_url || metadata.picture || null;

  const { data: existingBySupabaseId, error: byIdError } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('supabase_auth_id', authUser.id)
    .maybeSingle();

  if (byIdError) throw byIdError;

  if (existingBySupabaseId) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .update({
        email: authUser.email ?? existingBySupabaseId.email,
        phone: authUser.phone ?? existingBySupabaseId.phone,
        profile_picture_url: profilePicture ?? existingBySupabaseId.profile_picture_url,
        last_login: new Date().toISOString(),
      })
      .eq('id', existingBySupabaseId.id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  const { data: existingByEmail, error: byEmailError } = authUser.email
    ? await supabaseAdmin.from('users').select('*').eq('email', authUser.email).maybeSingle()
    : { data: null, error: null };

  if (byEmailError) throw byEmailError;

  if (existingByEmail) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .update({
        supabase_auth_id: authUser.id,
        phone: authUser.phone ?? existingByEmail.phone,
        profile_picture_url: profilePicture ?? existingByEmail.profile_picture_url,
        last_login: new Date().toISOString(),
      })
      .eq('id', existingByEmail.id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  const { data: existingByPhone, error: byPhoneError } = authUser.phone
    ? await supabaseAdmin.from('users').select('*').eq('phone', authUser.phone).maybeSingle()
    : { data: null, error: null };

  if (byPhoneError) throw byPhoneError;

  if (existingByPhone) {
    const { data, error } = await supabaseAdmin
      .from('users')
      .update({
        supabase_auth_id: authUser.id,
        email: authUser.email ?? existingByPhone.email,
        profile_picture_url: profilePicture ?? existingByPhone.profile_picture_url,
        last_login: new Date().toISOString(),
      })
      .eq('id', existingByPhone.id)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabaseAdmin
    .from('users')
    .insert({
      supabase_auth_id: authUser.id,
      email: authUser.email ?? null,
      phone: authUser.phone ?? (metadata.phone ? String(metadata.phone) : null),
      name,
      role: requestedRole,
      auth_provider: inferAuthProvider(authUser),
      profile_picture_url: profilePicture,
      business_name: metadata.business_name ? String(metadata.business_name) : null,
      is_verified: Boolean(authUser.email || authUser.phone),
      last_login: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
};

export const serializeAuthUser = (user: any) => ({
  id: user.id,
  email: user.email,
  phone: user.phone,
  name: user.name,
  role: user.role,
  auth_provider: user.auth_provider,
  profile_picture_url: user.profile_picture_url,
  is_verified: user.is_verified,
  preferred_language: user.preferred_language,
  preferred_currency: user.preferred_currency,
  business_name: user.business_name,
  business_phone: user.business_phone,
  bank_account_number: user.bank_account_number,
  payout_preference: user.payout_preference,
  host_approved: user.host_approved,
  trust_score: user.trust_score,
});
