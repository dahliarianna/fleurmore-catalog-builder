import type { ComponentType } from 'react'
import { template as orderConfirmedTemplate } from './order-confirmed'
import { template as inProductionTemplate } from './in-production'
import { template as shippedTemplate } from './shipped'
import { template as depositReleasedTemplate } from './deposit-released'
import { template as contactReceivedTemplate } from './contact-received'
import { template as contactAlertTemplate } from './contact-alert'


export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'order-confirmed': orderConfirmedTemplate,
  'in-production': inProductionTemplate,
  shipped: shippedTemplate,
  'deposit-released': depositReleasedTemplate,
  'contact-received': contactReceivedTemplate,
  'contact-alert': contactAlertTemplate,
}

