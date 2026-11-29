'use client'
import { useState, useEffect } from 'react'
import type { BriefingContent } from '@/app/api/groups/[id]/coach/briefing/route'
import { AWARD_CATEGORIES, isValidAwardKey } from '@/lib/awards'
import { initials } from '@/lib/utils'

interface Member {
  athlete_id: number
  name: string
  profile_pic: string | null
}

interface Props {
  groupId: string
  members: Member[]
  initialBriefing?: BriefingContent | null
}


function Avatar({ name, pic }: { name: string; pic: string | null }) {
  if (pic) {
    return <img src={pic} alt={name} className="w-8 h-8 rounded-full object-cover" />
  }
  return (
    <div className="w-8 h-8 rounded-full bg-[#f97316]/20 flex items-center justify-center text-[#f97316] font-bold text-xs">
      {initials(name)}
    </div>
  )
}

function ShoutoutCard({ shoutout, members }: { shoutout: BriefingContent['shoutouts'][0]; members: Member[] }) {
  const firstName = shoutout.athlete_name.split(' ')[0]
  const member = members.find(m => m.athlete_id === shoutout.athlete_id)
    ?? members.find(m => m.name.split(' ')[0].toLowerCase() === firstName.toLowerCase())
  const emoji = isValidAwardKey(shoutout.award_key) ? AWARD_CATEGORIES[shoutout.award_key].emoji : '🏆'
  return (
    <div className="bg-[#111] border border-[#2a2a2a] rounded-xl p-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="relative">
          {member && <Avatar name={member.name} pic={member.profile_pic} />}
          <span className="absolute -bottom-1 -right-1 text-base leading-none">{emoji}</span>
        </div>
        <div>
          <div className="font-bold text-sm text-white">{shoutout.athlete_name}</div>
          <div className="text-[10px] font-bold text-[#f97316] uppercase tracking-wide">{shoutout.award_label}</div>
        </div>
      </div>
      <p className="text-[#9ca3af] text-xs leading-relaxed">{shoutout.caption}</p>
    </div>
  )
}

/** The week's awards (from the group briefing). Renders nothing until there are any. */
export default function GroupAwards({ groupId, members, initialBriefing }: Props) {
  const [briefing, setBriefing] = useState<BriefingContent | null>(initialBriefing?.edition ? initialBriefing : null)

  async function fetchBriefing() {
    try {
      const res = await fetch(`/api/groups/${groupId}/coach/briefing`)
      if (!res.ok) return
      const data = await res.json()
      setBriefing(data.briefing)
    } catch {
      // Keep whatever we already have.
    }
  }

  useEffect(() => {
    fetchBriefing()
    const refresh = () => { void fetchBriefing() }
    window.addEventListener('rundash:refresh', refresh)
    return () => window.removeEventListener('rundash:refresh', refresh)
  }, [groupId])

  if (!briefing || briefing.shoutouts.length === 0) return null
  const recap = briefing.edition?.mode === 'recap'

  return (
    <div className="fade-up">
      <h2 className="font-display font-bold text-base text-[#6b7280] uppercase tracking-widest mb-4">
        {recap ? 'Last week\u2019s awards' : 'Awards race · so far'}
      </h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {briefing.shoutouts.map((s, i) => (
          <ShoutoutCard key={i} shoutout={s} members={members} />
        ))}
      </div>
    </div>
  )
}
