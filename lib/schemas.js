import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian phone number'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  area: z.string().min(2, 'Please select or enter your area'),
  address: z.string().min(5, 'Address should be at least 5 characters'),
});

export const loginSchema = z.object({
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit phone number'),
  password: z.string().min(1, 'Password is required'),
});

export const topupSchema = z.object({
  amount: z
    .number({ invalid_type_error: 'Enter a valid amount' })
    .min(100, 'Minimum top-up is Rs 100')
    .max(10000, 'Maximum top-up is Rs 10,000 per transaction'),
});

export const pauseSchema = z.object({
  fromDate: z.string().min(1, 'Start date is required'),
  toDate: z.string().min(1, 'End date is required'),
  reason: z.string().optional(),
}).refine(
  (data) => new Date(data.toDate) >= new Date(data.fromDate),
  { message: 'End date must be on or after start date', path: ['toDate'] }
);

export const planDaySchema = z.object({
  weekday: z.number().min(0).max(6),
  litres: z
    .number()
    .min(0, 'Litres cannot be negative')
    .max(5, 'Maximum 5 litres per day')
    .multipleOf(0.5, 'Use 0.5 litre steps'),
});

export const planSchema = z.object({
  productId: z.string().min(1, 'Please select a milk type'),
  days: z.array(planDaySchema).length(7, 'Plan must have all 7 days'),
});

export const productUpdateSchema = z.object({
  pricePerLitre: z
    .number({ invalid_type_error: 'Enter a valid price' })
    .min(10, 'Price must be at least Rs 10')
    .max(500, 'Price cannot exceed Rs 500'),
});

export const waterOptionSchema = z.object({
  sizeLabel: z.string().trim().min(2, 'Enter a size, such as 20 L jar').max(80),
  price: z
    .number({ invalid_type_error: 'Enter a valid price' })
    .min(1, 'Price must be at least ₹1')
    .max(100000, 'Price cannot exceed ₹100,000'),
});

export const waterOrderSchema = z.object({
  waterOptionId: z.string().min(1, 'Choose a water size'),
  quantity: z.number().int().min(1, 'Order at least one container').max(20, 'Maximum 20 containers per order'),
  deliveryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid delivery date')
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00+05:30`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    }, 'Choose a valid delivery date'),
  address: z.string().trim().min(5, 'Enter a delivery address').max(250, 'Address is too long'),
  note: z.string().trim().max(300, 'Note is too long').optional(),
});

export const dairyProductOptionSchema = z.object({
  category: z.enum(['GHEE', 'PANEER'], 'Choose ghee or paneer'),
  displayName: z.string().trim().min(2, 'Enter a product name').max(100, 'Product name is too long'),
  description: z.string().trim().max(800, 'Product description is too long').default(''),
  imageUrl: z.string().trim().max(500, 'Image path is too long').default('').refine(
    (value) => !value || (
      (value.startsWith('/images/products/') || value.startsWith('/uploads/')) &&
      !value.startsWith('//') && !value.includes('..')
    ),
    'Choose an image from the DoodhWala product library'
  ),
  packLabel: z.string().trim().min(2, 'Enter a pack size, such as 500 g jar').max(80),
  price: z.number().min(1, 'Price must be at least ₹1').max(100000, 'Price cannot exceed ₹100,000'),
  stockQuantity: z.number().int().min(0, 'Stock cannot be negative').max(100000).nullable().default(null),
  deliveryAvailable: z.boolean().default(true),
  archived: z.boolean().default(false),
});

export const dairyProductOrderSchema = z.object({
  optionId: z.string().min(1, 'Choose a product pack'),
  pinCode: z.string().regex(/^\d{6}$/, 'Find and select a valid six-digit PIN code'),
  quantity: z.number().int().min(1, 'Order at least one pack').max(20, 'Maximum 20 packs per order'),
  deliveryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid delivery date')
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00+05:30`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    }, 'Choose a valid delivery date'),
  address: z.string().trim().min(5, 'Enter a delivery address').max(250, 'Address is too long'),
  note: z.string().trim().max(300, 'Note is too long').optional(),
});

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  area: z.string().min(2, 'Area is required'),
  address: z.string().min(5, 'Address too short'),
});

export const milkBatchSchema = z.object({
  sourceFarm: z.string().trim().min(2).max(120),
  milkVariety: z.string().trim().min(2).max(80),
  collectionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  packagingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  temperatureC: z.number().min(-5).max(20).nullable().optional(),
  qualityInfo: z.string().trim().max(500).optional(),
  isDemonstration: z.boolean().optional(),
}).refine((value) => value.packagingDate >= value.collectionDate, {
  message: 'Packaging date must be on or after collection date',
  path: ['packagingDate'],
});

export const deliveryPartnerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian phone number'),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  area: z.string().trim().min(2).max(100),
});

export const deliveryAssignmentSchema = z.object({
  deliveryId: z.string().min(1),
  driverId: z.string().min(1),
});

export const deliveryOutcomeSchema = z.object({
  assignmentId: z.string().min(1),
  status: z.enum(['DELIVERED', 'FAILED']),
  failureReason: z.string().trim().max(300).optional(),
}).refine((value) => value.status !== 'FAILED' || (value.failureReason || '').length >= 3, {
  message: 'Add a short reason for the failed delivery',
  path: ['failureReason'],
});

export const serviceAreaSchema = z.object({
  pinCode: z.string().regex(/^\d{6}$/, 'Enter a six-digit PIN code'),
  areaName: z.string().trim().min(2).max(120),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(4).max(120),
  message: z.string().trim().min(10).max(2000),
});

export const bottleReturnSchema = z.object({
  bottleCount: z.number().int().min(1).max(100),
  note: z.string().trim().max(300).optional(),
});

