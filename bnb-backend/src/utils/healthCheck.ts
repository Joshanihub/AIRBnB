import supabaseAdmin from '../config/supabase.js';
import logger from './logger.js';

export const checkDatabaseConnection = async () => {
  try {
    const { error } = await supabaseAdmin.from('users').select('id', { count: 'exact', head: true });
    if (error) throw error;
    logger.info('Supabase connection successful');
    return true;
  } catch (error) {
    logger.error('Supabase connection failed:', error);
    return false;
  }
};

