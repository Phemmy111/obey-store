import { redirect } from 'next/navigation'
import { loadAiAgentState } from './actions'
import { AiAgentClient } from './AiAgentClient'

export default async function AiAgentPage() {
  const state = await loadAiAgentState()
  if (!state) redirect('/onboarding')

  return (
    <div className="p-6 md:p-10">
      <AiAgentClient
        storeName={state.store.name}
        storeSlug={state.store.slug}
        initialSettings={state.settings}
        businessConfigured={state.businessConfigured}
        secretConfigured={state.secretConfigured}
      />
    </div>
  )
}
