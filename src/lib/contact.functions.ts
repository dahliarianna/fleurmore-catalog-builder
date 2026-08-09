import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

const contactSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(80),
  lastName: z.string().trim().max(80).optional().default(''),
  email: z.string().trim().email('Enter a valid email address').max(255),
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal('')),
  topic: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(1, 'Message is required').max(2000),
})

export const submitContactMessage = createServerFn({ method: 'POST' })
  .validator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const [{ supabaseAdmin }, { sendTemplateEmail }] = await Promise.all([
      import('@/integrations/supabase/client.server'),
      import('@/lib/email-templates/send-email'),
    ])

    const eventDate = data.eventDate ? data.eventDate : null
    const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ')

    const { data: row, error } = await supabaseAdmin
      .from('contact_messages')
      .insert({
        first_name: data.firstName,
        last_name: data.lastName || null,
        email: data.email.toLowerCase(),
        event_date: eventDate,
        topic: data.topic || null,
        message: data.message,
      })
      .select('id')
      .single()

    if (error) {
      console.error('submitContactMessage insert failed', error.message)
      return { ok: false as const }
    }

    const prettyDate = eventDate
      ? new Date(`${eventDate}T12:00:00`).toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : undefined

    try {
      await sendTemplateEmail('contact-received', data.email, {
        idempotencyKey: `contact-received-${row.id}`,
        templateData: {
          firstName: data.firstName,
          topic: data.topic || undefined,
          eventDate: prettyDate,
          message: data.message,
        },
      })
    } catch (err) {
      console.error('contact confirmation email failed', err)
    }

    try {
      await sendTemplateEmail('contact-alert', 'support@fleurmore.com', {
        idempotencyKey: `contact-alert-${row.id}`,
        templateData: {
          name: fullName,
          email: data.email,
          topic: data.topic || undefined,
          eventDate: prettyDate,
          message: data.message,
          submittedAt: new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' }),
        },
      })
    } catch (err) {
      console.error('contact studio alert email failed', err)
    }

    return { ok: true as const }
  })
