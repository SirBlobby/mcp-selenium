import type * as z from 'zod';
import type { browserOptionsSchema } from '../core/schemas.js';

export type BrowserOptions = NonNullable<z.output<typeof browserOptionsSchema>>;
