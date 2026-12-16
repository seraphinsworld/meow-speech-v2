import type { MouseEvent } from 'react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '../../infrastructure/http/api_client'
import './practice_calendar.css'

type Activity = { today: string; streak: number; days: Record<string, number> }
function useActivity(userId: number, isStudent: boolean, open: boolean) {
  return useQuery({
    queryKey: ['practice-activity', isStudent ? 'admin' : 'account', userId],
    queryFn: async ({ signal }) =>
      (await apiRequest<{ data: Activity }>(
        isStudent ? `/admin/students/${userId}/activity` : '/account/activity',
        { signal }
      )).data,
    enabled: !isStudent || open,
    refetchInterval: 60_000,
  })
}

function Bonsai() {
  return <svg viewBox="0 0 32 32" width="25" height="25" aria-hidden="true">
    <path d="M16 24c-1-6 2-7 4-11m-3 6-5-5" fill="none" stroke="#e5cea0" strokeWidth="2" strokeLinecap="round" />
    <path d="M4 13c0-3 4-5 7-3 2-3 7-2 8 1 4-1 8 0 9 3 0 2-6 3-10 2-4 2-14 1-14-3ZM12 7c1-3 6-5 9-2 4-1 7 1 7 3-3 2-13 2-16-1Z" fill="#a8bd96" />
    <path d="M8 24h16l-2 5H10z" fill="#e5cea0" />
  </svg>
}

const monthFormat = new Intl.DateTimeFormat('fr-BE', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dayFormat = new Intl.DateTimeFormat('fr-BE', { dateStyle: 'long', timeZone: 'UTC' })

function calendarMonths(today: Date) {
  const endMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 6, 1))
  const daysInMonth = (month: Date) => new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate()
  const months = []
  for (let month = new Date(Date.UTC(2025, 0, 1)); month <= endMonth;
    month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1))) {
    const length = month.getTime() === endMonth.getTime()
      ? Math.min(today.getUTCDate(), daysInMonth(month)) : daysInMonth(month)
    months.push({ month, length })
  }
  return months
}

function isOutsideDialog(event: MouseEvent<HTMLDialogElement>) {
  const { top, bottom, left, right } = event.currentTarget.getBoundingClientRect()
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom
}

export function PracticeCalendar({ userId, variant = 'settings', studentName }: {
  userId: number
  variant?: 'badge' | 'settings'
  studentName?: string
}) {
  const [open, setOpen] = useState(false)
  const { data, isError } = useActivity(userId, studentName !== undefined, open)
  const titleId = useId()
  const backdropPressed = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const scrollport = useRef<HTMLDivElement>(null)
  const openingDay = useRef<HTMLSpanElement>(null)
  const todayKey = data?.today
  useLayoutEffect(() => {
    const el = dialog.current
    if (open && el && !el.open) el.showModal()
    if (!open && el?.open) el.close()
  }, [open])
  useLayoutEffect(() => {
    if (open && scrollport.current) {
      scrollport.current.scrollTop = openingDay.current?.offsetTop ?? 0
    }
  }, [open, todayKey])
  const today = todayKey ? new Date(todayKey + 'T00:00:00Z') : null
  const months = today ? calendarMonths(today) : []
  const previousMonth = today && Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1)
  return <>
    <button className={variant === 'badge' ? 'practice-badge' : 'practice-badge practice-settings'}
      type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
      aria-label={variant === 'badge' ? (data
        ? `${data.streak} jour(s) d’entraînement consécutif(s) : ouvrir le calendrier` : 'Ouvrir le calendrier') : undefined}>
      <Bonsai />{variant === 'badge' ? data?.streak ?? '–' : studentName !== undefined ? 'Calendrier d’activité' : 'Mon calendrier d’entraînement'}
    </button>
    <dialog className="practice-dialog" ref={dialog} onClose={() => setOpen(false)} aria-labelledby={titleId}
      onPointerDown={(event) => {
        backdropPressed.current = event.target === event.currentTarget && isOutsideDialog(event)
      }}
      onClick={(event) => {
        if (backdropPressed.current && event.target === event.currentTarget && isOutsideDialog(event)) setOpen(false)
        backdropPressed.current = false
      }}>
      <header className="practice-toolbar">
        <h2 id={titleId}><Bonsai /> {studentName !== undefined ? `Activité · ${studentName}` : 'Mes entraînements'}</h2>
        <button type="button" onClick={() => setOpen(false)} aria-label="Fermer">×</button>
      </header>
      {data && today ? <>
        <p><strong>{data.streak}</strong> {data.streak === 1 ? 'jour consécutif' : 'jours consécutifs'}</p>
        <div className="practice-months" ref={scrollport} tabIndex={0} role="region" aria-label="Mois du calendrier">
          {months.map(({ month, length }) => {
            const leadingBlanks = (month.getUTCDay() + 6) % 7
            const penultimateRowStart = (Math.floor((leadingBlanks + length - 1) / 7) - 1) * 7 - leadingBlanks
            const isPreviousMonth = month.getTime() === previousMonth
            return <section key={month.toISOString()}>
              <h3 className="practice-month">{monthFormat.format(month)}</h3>
              <div className="practice-grid">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => <span key={day}>{day}</span>)}
                {Array.from({ length: leadingBlanks }, (_, i) => <span key={`blank-${i}`} />)}
                {Array.from({ length }, (_, i) => {
                  const date = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), i + 1))
                  const key = date.toISOString().slice(0, 10)
                  const successes = data.days[key]
                  const detail = key > data.today ? 'à venir' : successes === undefined ? 'pas d’entraînement' : successes === 0 ? 'entraînement sans réussite' : `${successes} leçon(s) réussie(s)`
                  const label = `${dayFormat.format(date)} : ${detail}`
                  return <span key={key} className="practice-day" data-tier={Math.min(successes ?? 0, 5)}
                    ref={isPreviousMonth && i === penultimateRowStart ? openingDay : undefined}
                    data-inactive={key < data.today && successes === undefined}
                    data-future={key > data.today} aria-current={key === data.today ? 'date' : undefined}
                    title={label} aria-label={label}>{i + 1}{successes === 0 && <i aria-hidden="true" />}</span>
                })}
              </div>
            </section>
          })}
        </div>
      </> : <p role="status">{isError ? 'Calendrier indisponible.' : 'Chargement du calendrier…'}</p>}
    </dialog>
  </>
}
