import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const subscribeSchema = z.object({
  email: z.string().trim().email().max(255),
  source: z.string().trim().max(50).optional(),
})

export const subscribeEmail = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => subscribeSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

    const { error } = await supabaseAdmin
      .from('email_subscribers')
      .upsert(
        { email: data.email.toLowerCase(), source: data.source ?? 'welcome_popup' },
        { onConflict: 'email', ignoreDuplicates: true }
      )

    if (error) {
      console.error('subscribeEmail failed', error.message)
      return { ok: false as const }
    }

    return { ok: true as const }
  })
