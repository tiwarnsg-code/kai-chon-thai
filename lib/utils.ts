import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
  }).format(price)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatRelativeTime(date: string): string {
  const now = new Date()
  const then = new Date(date)
  const diff = now.getTime() - then.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'เมื่อกี้'
  if (mins < 60) return `${mins} นาทีที่แล้ว`
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`
  if (days < 7) return `${days} วันที่แล้ว`
  return formatDate(date)
}

export const BREEDS = [
  'ไก่เหลืองหางขาว',
  'ไก่เขียวหางดำ',
  'ไก่แดงหางดำ',
  'ไก่ประดู่หางดำ',
  'ไก่ชนพม่า',
  'ไก่ชนลาว',
  'ไก่ชนเขมร',
  'ไก่พม่า',
  'ไก่ลูกผสม',
  'อื่นๆ',
]

export const FORUM_CATEGORIES = [
  { value: 'general', label: 'ทั่วไป' },
  { value: 'buy_sell', label: 'ซื้อขาย' },
  { value: 'technique', label: 'เทคนิคการเลี้ยง' },
  { value: 'event', label: 'กิจกรรม/ประกวด' },
  { value: 'other', label: 'อื่นๆ' },
]
