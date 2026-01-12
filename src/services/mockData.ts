import { Room, Review, Booking, Expense, Payment, DashboardStats, User } from '@/types';

export const users: User[] = [
  { id: 1, name: 'Admin User', email: 'admin@example.com', phone: '254700000000', role: 'admin' },
  { id: 2, name: 'John Doe', email: 'john@example.com', phone: '254711111111', role: 'client' },
];

export const rooms: Room[] = [
  {
    id: 1,
    name: 'Luxury Ocean Suite',
    price_per_night: 150,
    capacity: 2,
    is_active: true,
    description: 'A beautiful suite overlooking the ocean with a private balcony.',
    images: ['https://images.unsplash.com/photo-1590490360182-c33d57733427'],
  },
  {
    id: 2,
    name: 'Mountain View Cabin',
    price_per_night: 120,
    capacity: 4,
    is_active: true,
    description: 'Cozy cabin in the woods with a stunning mountain view.',
    images: ['https://images.unsplash.com/photo-1518780664697-55e3ad937233'],
  },
  {
    id: 3,
    name: 'City Penthouse',
    price_per_night: 200,
    capacity: 2,
    is_active: true,
    description: 'Modern penthouse in the heart of the city.',
    images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688'],
  },
];

export const reviews: Review[] = [
  { id: 1, booking_id: 1, user_id: 2, user_name: 'John Doe', rating: 5, comment: 'Amazing place! The view was breathtaking.', created_at: '2023-10-15', is_visible: true },
  { id: 2, booking_id: 2, user_id: 2, user_name: 'Jane Smith', rating: 4, comment: 'Very clean and comfortable. Would stay again.', created_at: '2023-09-20', is_visible: true },
];

export const bookings: Booking[] = [
  { id: 1, user_id: 2, user_name: 'Alex Johnson', room_id: 1, room_name: 'Luxury Ocean Suite', check_in: '2024-05-10', check_out: '2024-05-15', total_amount: 750, status: 'confirmed', created_at: '2024-04-01' },
  { id: 2, user_id: 2, user_name: 'Sara Williams', room_id: 2, room_name: 'Mountain View Cabin', check_in: '2024-06-01', check_out: '2024-06-03', total_amount: 240, status: 'pending', created_at: '2024-04-15' },
];

export const payments: Payment[] = [
  { id: 1, booking_id: 1, mpesa_transaction_id: 'MPESA12345', phone: '254711111111', amount: 750, status: 'paid', paid_at: '2024-04-01' },
  { id: 2, booking_id: 2, mpesa_transaction_id: 'MPESA67890', phone: '254711111111', amount: 240, status: 'pending' },
];

export const expenses: Expense[] = [
  { id: 1, category: 'Cleaning', amount: 50, notes: 'Linen and room cleaning', expense_date: '2024-04-10' },
  { id: 2, category: 'Maintenance', amount: 120, notes: 'AC Repair', expense_date: '2024-04-12' },
  { id: 3, category: 'Utilities', amount: 200, notes: 'Electricity Bill', expense_date: '2024-04-05' },
];

export const dashboardStats: DashboardStats = {
  monthlyRevenue: 12450,
  monthlyExpenses: 3200,
  profit: 9250,
  clientsThisMonth: 48,
  revenueExpensesData: [
    { name: 'Jan', revenue: 4000, expenses: 2400 },
    { name: 'Feb', revenue: 3000, expenses: 1398 },
    { name: 'Mar', revenue: 2000, expenses: 9800 },
    { name: 'Apr', revenue: 2780, expenses: 3908 },
    { name: 'May', revenue: 1890, expenses: 4800 },
    { name: 'Jun', revenue: 2390, expenses: 3800 },
  ],
  bookingsTrendData: [
    { name: 'Week 1', bookings: 40 },
    { name: 'Week 2', bookings: 30 },
    { name: 'Week 3', bookings: 20 },
    { name: 'Week 4', bookings: 27 },
  ]
};
