const { Pool } = require("pg");

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'bnb_db',
  password: 'joshgress@24',
  port: 5432,
});

module.exports = pool;
