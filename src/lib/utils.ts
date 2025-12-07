import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { z, ZodObject } from 'zod';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getZodDefaultValues(
  schema: any,
  columnsToExclude: string[] = [],
  data?: any,
): z.infer<typeof schema> {
  const isDateField = (key: string) =>
    [
      'created_at',
      'updated_at',
      'desactivated_at',
      'date_reclamation',
      'usage_date',
    ].includes(key);

  const shouldExclude = (key: string) => columnsToExclude.includes(key);

  if (data) {
    return Object.keys(data).reduce(
      (acc, key) => {
        if (shouldExclude(key)) return acc;

        acc[key] = isDateField(key)
          ? new Date(data[key]).toISOString().slice(0, 16)
          : data[key];
        return acc;
      },
      {} as z.infer<typeof schema>,
    );
  } else if (schema instanceof ZodObject) {
    return Object.keys(schema.shape)
      .filter((key) => key !== 'id' && !shouldExclude(key))
      .reduce(
        (acc, key) => {
          acc[key as keyof z.infer<typeof schema>] = '' as z.infer<
            typeof schema
          >[keyof z.infer<typeof schema>];
          return acc;
        },
        {} as z.infer<typeof schema>,
      );
  } else {
    return {} as z.infer<typeof schema>;
  }
}

export function formatDate(
  date: Date | string | number,
  opts: Intl.DateTimeFormatOptions = {},
) {
  return new Intl.DateTimeFormat('en-US', {
    month: opts.month ?? 'long',
    day: opts.day ?? 'numeric',
    year: opts.year ?? 'numeric',
    ...opts,
  }).format(new Date(date));
}

/**
 * Stole this from the @radix-ui/primitive
 * @see https://github.com/radix-ui/primitives/blob/main/packages/core/primitive/src/primitive.tsx
 */
export function composeEventHandlers<E>(
  originalEventHandler?: (event: E) => void,
  ourEventHandler?: (event: E) => void,
  { checkForDefaultPrevented = true } = {},
) {
  return function handleEvent(event: E) {
    originalEventHandler?.(event);

    if (
      checkForDefaultPrevented === false ||
      !(event as unknown as Event).defaultPrevented
    ) {
      return ourEventHandler?.(event);
    }
  };
}
