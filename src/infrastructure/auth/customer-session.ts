import { env } from 'cloudflare:workers'
import { getChatGPTUser } from './chatgpt'
import { d1Customers } from '../d1/customer-repository'

export async function customerSession() {
  return { repo: d1Customers(env.DB), user: await getChatGPTUser() }
}
