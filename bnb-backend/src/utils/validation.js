const { z } = require('zod');

// 1. Auth Schemas
const registerSchema = z.zobject({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email format").max(254),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number (E.164 format)"),
  password: z.string()
    .min(12, "Password must be at least 12 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[a-z]/, "Must contain at least one lowercase letter")
    .regex(/[0-9]/, "Must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Must contain at least one symbol"),
  role: z.enum(['client', 'admin']).default('client'),
  business_name: z.string().max(100).optional(),
  security_question: z.string().min(5, "Question is too short"),
  security_answer: z.string().min(1, "Answer is required")
}).refine(data => {
  if (data.role === 'admin' && !data.business_name) return false;
  return true;
}, {
  message: "Business name is required for administrators",
  path: ["business_name"]
});

const loginSchema = z.zobject({
  email: z.string().email("Invalid email"),
  password: z.string().min(1)
});

// 2. Room / Stay Schemas
const roomSchema = z.zobject({
  name: z.string().min(5).max(200),
  description: z.string().min(20).max(5000),
  price_per_night: z.number().int().positive(),
  capacity: z.number().int().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().min(10),
  images: z.array(z.string().url()).min(1, "At least one image is required")
});

// 3. Booking Schemas
const bookingSchema = z.zobject({
  room_id: z.number().int(),
  check_in: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid check-in date"),
  check_out: z.string().refine(val => !isNaN(Date.parse(val)), "Invalid check-out date")
}).refine(data => {
  return new Date(data.check_in) < new Date(data.check_out);
}, {
  message: "Check-out must be after check-in",
  path: ["check_out"]
});

module.exports = {
  registerSchema,
  loginSchema,
  roomSchema,
  bookingSchema
};
