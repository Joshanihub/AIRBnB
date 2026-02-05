import { Worker, Job } from 'bullmq';
import { connection } from '../config/redis.js';
import { PrismaClient } from '@prisma/client';
import { generateInvoice } from '../utils/pdfGenerator.js';
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

const shouldDisableRedis = process.env.DISABLE_REDIS === 'true';

const worker = shouldDisableRedis ? null : new Worker('invoice-queue', async (job: Job) => {
  const { bookingId } = job.data;

  logger.info(`Processing invoice for booking: ${bookingId}`);

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { user: true, room: true, payment: true }
  });

  if (!booking || !booking.payment) {
    throw new Error('Booking or Payment data missing for invoice generation');
  }

  const fileName = `invoice-${bookingId}-${Date.now()}.pdf`;
  const filePath = path.join(process.cwd(), 'public', 'invoices', fileName);

  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const stream = fs.createWriteStream(filePath);

  // Transform booking to the shape expected by generateInvoice
  const invoiceData = {
    user_name: booking.user.name,
    user_phone: booking.user.phone,
    room_name: booking.room?.name || 'Experience',
    check_in: booking.check_in.toLocaleDateString(),
    check_out: booking.check_out.toLocaleDateString()
  };

  generateInvoice(invoiceData, booking.payment, stream);

  await prisma.invoice.update({
    where: { booking_id: bookingId },
    data: { pdf_url: `/invoices/${fileName}` }
  });

  logger.info(`Invoice generated: ${fileName}`);
}, { connection });

if (worker) {
  worker.on('failed', (job, err) => {
    logger.error(`Invoice Job ${job?.id} failed: ${err.message}`);
  });
}

export default worker;
