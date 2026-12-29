import type { CustomerRepository } from '../../application/customer'

// Only the original Sites host can attest a ChatGPT identity and bind D1.
// Guest checkout uses the shared pricing rules and never writes account data.
async function unavailable(): Promise<never> {
  throw new Error('Account storage is only available on the account site')
}
const repo: CustomerRepository = {
  load: unavailable,
  saveOrder: unavailable,
  setSaved: unavailable,
  cancelOrder: unavailable,
}
export async function customerSession() {
  return { repo, user: null }
}
