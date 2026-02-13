const getTimestamp = () => {
  return new Date().toISOString().replace(/[-T:.Z]/g, "").slice(0, 14);
};

const generatePassword = () => {
  const timestamp = getTimestamp();
  return Buffer.from(
    process.env.MPESA_SHORTCODE + process.env.MPESA_PASSKEY + timestamp
  ).toString("base64");
};

module.exports = {
  getTimestamp,
  generatePassword
};
