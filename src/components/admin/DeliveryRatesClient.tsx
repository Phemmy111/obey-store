'use client'

import { useState } from 'react'
import { Loader2, Check, Plus, Trash2 } from 'lucide-react'
import { saveDeliveryRates } from '@/app/admin/settings/actions'
import type { DeliveryRate } from '@/lib/site-settings'

interface EditableRate {
  state: string
  feeNaira: string
}

export function DeliveryRatesClient({ initialRates }: { initialRates: DeliveryRate[] }) {
  const [rates, setRates] = useState<EditableRate[]>(
    initialRates.map((r) => ({ state: r.state, feeNaira: String(r.feeKobo / 100) }))
  )
  const [newState, setNewState] = useState('')
  const [newFee, setNewFee] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRateChange = (idx: number, field: keyof EditableRate, value: string) => {
    setRates((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)))
    setSaved(false)
    setError(null)
  }

  const persistRates = async (nextRates: EditableRate[]) => {
    setIsSaving(true)
    setSaved(false)
    setError(null)

    const payload: DeliveryRate[] = nextRates
      .map((r) => ({
        state: r.state.trim(),
        feeKobo: Math.round((parseFloat(r.feeNaira) || 0) * 100),
      }))
      .filter((r) => r.state !== '')

    const result = await saveDeliveryRates(payload)
    setIsSaving(false)

    if (result.success) {
      setSaved(true)
    } else {
      setError(result.error || 'Failed to save delivery rates')
    }
  }

  const handleAddState = async () => {
    const trimmed = newState.trim()
    if (!trimmed) {
      setError('Please enter a state or location name.')
      return
    }
    if (rates.some((r) => r.state.toLowerCase() === trimmed.toLowerCase())) {
      setError(`"${trimmed}" is already in the list.`)
      return
    }
    const feeVal = parseFloat(newFee)
    if (Number.isNaN(feeVal) || feeVal < 0) {
      setError('Please enter a valid delivery price.')
      return
    }
    const nextRates = [...rates, { state: trimmed, feeNaira: String(feeVal) }]
    setRates(nextRates)
    setNewState('')
    setNewFee('')
    await persistRates(nextRates)
  }

  const handleRemove = async (idx: number) => {
    const nextRates = rates.filter((_, i) => i !== idx)
    setRates(nextRates)
    if (nextRates.length > 0) {
      await persistRates(nextRates)
    } else {
      setSaved(false)
      setError(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    let nextRates = [...rates]

    const trimmed = newState.trim()
    if (trimmed) {
      const feeVal = parseFloat(newFee)
      if (Number.isNaN(feeVal) || feeVal < 0) {
        setError('Please enter a valid delivery price for the new location.')
        return
      }
      if (!nextRates.some((r) => r.state.toLowerCase() === trimmed.toLowerCase())) {
        nextRates = [...nextRates, { state: trimmed, feeNaira: String(feeVal) }]
        setRates(nextRates)
        setNewState('')
        setNewFee('')
      }
    }

    if (nextRates.length === 0) {
      setError('Please add at least one delivery location.')
      return
    }
    await persistRates(nextRates)
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 mt-12">
      <div className="bg-white border border-[#E8E5DF] rounded-xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#0D0D0D]">Delivery Locations &amp; Prices</h2>
          <p className="text-sm text-[#7A7069] mt-1">
            Add states or delivery zones and configure the shipping price shown at checkout.
          </p>
        </div>

        <div className="space-y-3">
          {rates.map((rate, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <input
                type="text"
                value={rate.state}
                onChange={(e) => handleRateChange(idx, 'state', e.target.value)}
                placeholder="State / Location"
                className="flex-1 border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
              />
              <div className="flex items-center gap-2 sm:w-48">
                <span className="text-sm font-semibold text-[#7A7069]">₦</span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={rate.feeNaira}
                  onChange={(e) => handleRateChange(idx, 'feeNaira', e.target.value)}
                  placeholder="3000"
                  className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                title="Remove location"
                className="p-2.5 rounded-md border border-[#E8E5DF] text-red-600 hover:bg-red-50 flex items-center justify-center transition"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Add new location row */}
        <div className="border-t border-[#E8E5DF] pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7A7069] mb-2.5">
            Add New State / Location
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              type="text"
              value={newState}
              onChange={(e) => setNewState(e.target.value)}
              placeholder="e.g. Kano, Enugu, Port Harcourt"
              className="flex-1 border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
            <div className="flex items-center gap-2 sm:w-48">
              <span className="text-sm font-semibold text-[#7A7069]">₦</span>
              <input
                type="number"
                min="0"
                step="50"
                value={newFee}
                onChange={(e) => setNewFee(e.target.value)}
                placeholder="5000"
                className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
              />
            </div>
            <button
              type="button"
              onClick={handleAddState}
              className="px-4 py-2.5 rounded-md bg-[#F5F4F0] hover:bg-[#E8E5DF] text-[#0D0D0D] font-bold text-sm flex items-center justify-center gap-1.5 transition"
            >
              <Plus size={16} /> Add
            </button>
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#0D0D0D] hover:bg-[#1A1F26] text-white px-6 py-2.5 rounded-md font-bold text-sm flex items-center gap-2 transition disabled:opacity-50"
        >
          {isSaving && <Loader2 size={16} className="animate-spin" />}
          Save Delivery Rates
        </button>

        {saved && (
          <span className="text-sm text-green-600 font-medium flex items-center gap-1">
            <Check size={16} /> Saved
          </span>
        )}
      </div>
    </form>
  )
}
