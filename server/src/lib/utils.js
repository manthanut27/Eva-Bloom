import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// shadcn/ui helper
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// Format price as Indian Rupees
export function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

// Format date as: 15 Mar 2026
export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  }).format(new Date(date))
}
