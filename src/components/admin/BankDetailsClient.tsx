'use client'

import { useState } from 'react'
import { Loader2, Check } from 'lucide-react'
import { saveBankDetails } from '@/app/admin/settings/actions'
import type { BankDetails } from '@/lib/site-settings'

export function BankDetailsClient({ initialDetails }: { initialDetails: BankDetails }) {
  const [form, setForm] = useState<BankDetails>(initialDetails)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (field: keyof BankDetails, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setSaved(false)
    setError(null)

    const result = await saveBankDetails(form)
    setIsSaving(false)

    if (result.success) {
      setSaved(true)
    } else {
      setError(result.error || 'Failed to save bank details')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 mt-12">
      <div className="bg-white border border-[#E8E5DF] rounded-xl p-6 shadow-sm space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#0D0D0D]">Bank Transfer Account Details</h2>
          <p className="text-sm text-[#7A7069] mt-1">
            Shown to customers who choose Direct Transfer on the checkout confirmation page.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Bank Name</label>
            <input
              type="text"
              value={form.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
              placeholder="e.g. GTBank, Access Bank, OPay"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Account Number</label>
            <input
              type="text"
              value={form.accountNumber}
              onChange={(e) => handleChange('accountNumber', e.target.value)}
              placeholder="e.g. 0123456789"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm font-mono focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Account Name</label>
            <input
              type="text"
              value={form.accountName}
              onChange={(e) => handleChange('accountName', e.target.value)}
              placeholder="Your Business Name"
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-[#0D0D0D] mb-1.5">Transfer Instructions</label>
            <textarea
              rows={2}
              value={form.instructions}
              onChange={(e) => handleChange('instructions', e.target.value)}
              placeholder="Please use your Order Reference as the transfer narration..."
              className="w-full border border-[#E8E5DF] rounded-md p-2.5 text-sm focus:outline-none focus:border-[#B8882C]"
            />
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
          Save Bank Details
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
