/* The Services menu: the service pages, and what each industry desk
   answers (the copy of the original menus). */
import { IChat, IBox, IKey, IWrench, IClock, IRocket } from '@/components/icons/Icons'

export const SERVICES = [
  ['ecommerce', IBox, 'Ecommerce & Shopify', 'Orders, returns and every channel, in your name'],
  ['property', IKey, 'Property management', 'Leasing, after-hours calls and maintenance triage'],
  ['software', IWrench, 'Software development', 'The systems several of our clients run on'],
  ['pilot', IRocket, 'Pilot week', 'One real queue, five days, reported daily'],
]
/* what each industry desk answers: the copy of the original menus. The
   last field is the section of that industry's page that covers it, so
   each row opens there rather than at the top of the page, and the rows
   run in the order the sections do */
export const MENUS = [
  { key: 'ecommerce', label: 'Ecommerce & Shopify', head: 'What we answer for stores', items: [
    [IClock, 'Peak and overflow cover', 'Sales, launches and the week before a holiday', 'hours'],
    [IChat, 'Every channel', 'Email, live chat, Instagram and Facebook DMs, WhatsApp, phone', 'stack'],
    [IBox, 'Order and delivery questions', 'Where is it, when does it land, why has it not moved', 'handle'],
    [IChat, 'Returns and exchanges', 'Handled to your policy, not improvised', 'hard'],
  ] },
  { key: 'property', label: 'Property management', head: 'What we answer for property teams', items: [
    [IClock, 'After-hours line', 'Nights, weekends and holidays, with no voicemail', 'problem'],
    [IBox, 'Logged in your software', 'Every call written up in your PMS before morning', 'software'],
    [IChat, 'Maintenance triage', 'Emergency or not \u2014 decided against your rules, then dispatched', 'get'],
    [IKey, 'Leasing inquiries', 'Captured, qualified and booked into your calendar', 'journey'],
  ] },
]
