import { z } from 'zod';

export const createServiceSchema = z.object({
  title: z.string().trim().min(2, 'Title is required'),
  category: z.enum(['Maintenance', 'Brakes & Tires', 'Diagnostics']).optional().default('Maintenance'),
  description: z.string().trim().optional().default(''),
  durationMinutes: z.coerce.number().int().min(15).max(1440).default(30),
  price: z.coerce.number().min(0).default(0),
  isActive: z.boolean().optional().default(true),
});
