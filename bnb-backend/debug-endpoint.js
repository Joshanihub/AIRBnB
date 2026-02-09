// Add this to your auth.routes.ts temporarily:
/*
router.post('/debug-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    const otpRecord = await prisma.otp.findUnique({
      where: { identifier_type: { identifier: phone, type: 'login' } }
    });
    
    if (otpRecord) {
      res.json({
        otp: otpRecord.otp,
        expires_at: otpRecord.expires_at,
        is_expired: otpRecord.expires_at < new Date()
      });
    } else {
      res.json({ message: 'No OTP found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

// For now, let's just test with the console output from the server
console.log('Check the server console for the OTP value printed as:');
console.log('🔢 DEBUG: OTP for [phone]: [6-digit-code]');
