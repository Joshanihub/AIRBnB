const pool = require("../config/db");

module.exports = (action) => {
  return async (req, res, next) => {
    const userId = req.user?.id;
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    res.on('finish', async () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          await pool.query(`
            INSERT INTO security_tickets (user_id, message, status)
            VALUES ($1, $2, 'audit')
          `, [userId, `${action} from IP ${ip} using ${userAgent}`]);
        } catch (err) {
          console.error('Audit Log Error:', err.message);
        }
      }
    });
    next();
  };
};
