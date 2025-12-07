import { z } from 'zod';

export const loginSchema = z.object({
  id: z.preprocess((val) => parseInt(val as string, 10), z.number()),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters long' }),
});

export const userSchema = z.object({
  id: z.preprocess((val) => parseInt(val as string, 10), z.number()).optional(),
  prenom: z
    .string()
    .max(255, { message: 'First name must be at most 255 characters long' })
    .nullable(),
  nom: z
    .string()
    .max(255, { message: 'Last name must be at most 255 characters long' })
    .nullable(),
  email: z.string().email({ message: 'Invalid email address' }),
  adresse: z
    .string()
    .max(255, { message: 'Address must be at most 255 characters long' })
    .nullable(),
  residence_administrative: z
    .string()
    .max(255, { message: 'Residence must be at most 255 characters long' })
    .nullable(),
  mobile: z
    .string()
    .max(255, { message: 'Mobile must be at most 255 characters long' })
    .nullable(),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters long' }),
  isAdmin: z.boolean().default(false).optional(),
  created_at: z
    .preprocess((val) => new Date(val as string), z.date())
    .optional(),
  updated_at: z
    .preprocess((val) => new Date(val as string), z.date())
    .optional(),
  desactivated_at: z
    .preprocess(
      (val) => (val ? new Date(val as string) : null),
      z.date().nullable(),
    )
    .optional(),
});

export type UserSchema = z.infer<typeof userSchema>;

export const resultatRechargeEnum = z.enum(['Traite', 'NonTraite']);

export const reclamationSchema = z.object({
  id: z.preprocess((val) => parseInt(val as string, 10), z.number()).optional(),
  date_reclamation: z
    .preprocess((val) => new Date(val as string), z.date())
    .optional(),
  id_user: z.preprocess((val) => parseInt(val as string, 10), z.number()),
  msisdn_client: z.string(),
  numero_serie: z.string(),
  resultat_recharge: resultatRechargeEnum.default('NonTraite'),
});

export type ReclamationSchema = z.infer<typeof reclamationSchema>;

export const carteRechargeSchema = z.object({
  id: z.preprocess((val) => parseInt(val as string, 10), z.number()).optional(),
  code_recharge: z
    .string()
    .max(255, { message: 'Code must be at most 255 characters long' }),
  numero_serie: z.string(),
  destinationMSISDN: z.preprocess(
    (val) => parseInt(val as string, 10),
    z.number(),
  ),
  usage_date: z.preprocess((val) => new Date(val as string), z.date()),
  voucher_status: z
    .string()
    .max(255, { message: 'Status must be at most 255 characters long' }),
  montant: z.preprocess((val) => parseFloat(val as string), z.number()),
});

export type CarteRechargeSchema = z.infer<typeof carteRechargeSchema>;

export const DashboardTableSearchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  per_page: z.coerce.number().default(10),
  globalFilter: z.string().optional(),
  sort: z.string().optional(),
  email: z.string().optional(),
  title: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  operator: z.enum(['and', 'or']).optional(),
});
