/**
 * Feedback Component
 * Modern editorial student testimonials with Solar Blue & Orange modal
 */

import { FormEvent, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface Testimonial {
  id: string
  authUserId: string | null
  initials: string
  name: string
  affiliation: string
  feedback: string
  rating: number
}

const FEEDBACK_STORAGE_KEY = 'uniride-feedback-fallback'

const buildInitials = (name: string) => {
  const nameParts = name.trim().split(/\s+/).filter(Boolean)
  return nameParts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U'
}

const readFallbackFeedback = (): Testimonial[] => {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed
      .filter((item): item is Record<string, unknown> => item && typeof item === 'object')
      .map((item) => ({
        id: typeof item.id === 'string' ? item.id : `local-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        authUserId: typeof item.authUserId === 'string' ? item.authUserId : null,
        initials: typeof item.initials === 'string' && item.initials.trim() ? item.initials : buildInitials(typeof item.name === 'string' ? item.name : 'Student'),
        name: typeof item.name === 'string' ? item.name : 'Student',
        affiliation: typeof item.affiliation === 'string' ? item.affiliation : 'SLIIT Student',
        feedback: typeof item.feedback === 'string' ? item.feedback : '',
        rating: Number(item.rating) >= 1 && Number(item.rating) <= 5 ? Number(item.rating) : 5,
      }))
      .filter((item) => item.feedback.trim().length > 0)
  } catch {
    return []
  }
}

const persistFallbackFeedback = (feedback: Testimonial[]) => {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedback))
  } catch {
    // Ignore storage failures so the feedback form still works in the browser session.
  }
}

function TestimonialCard({ testimonial, canEdit, onEdit }: {
  testimonial: Testimonial
  canEdit: boolean
  onEdit: (testimonial: Testimonial) => void
}) {
  return (
    <article className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-7 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-card">
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div className="inline-flex items-center gap-0.5 rounded-full bg-orange-50 px-3 py-1 ring-1 ring-orange-200/70">
            {[...Array(testimonial.rating)].map((_, i) => (
              <span key={i} className="text-sm text-orange-500">
                ★
              </span>
            ))}
          </div>
          <span className="font-serif text-4xl leading-none text-blue-100 select-none" aria-hidden="true">
            “
          </span>
        </div>

        <p className="mb-7 text-[15px] leading-relaxed text-slate-700">
          "{testimonial.feedback}"
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-orange-500 shadow-sm">
            <span className="text-xs font-extrabold text-white">{testimonial.initials}</span>
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#0F1D40]">{testimonial.name}</p>
            <p className="truncate text-xs font-medium text-slate-500">{testimonial.affiliation}</p>
          </div>
        </div>
        {canEdit && (
          <button
            type="button"
            className="rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
            onClick={() => onEdit(testimonial)}
          >
            Edit
          </button>
        )}
      </div>
    </article>
  )
}

export function Feedback() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [rating, setRating] = useState(5)
  const [isSaving, setIsSaving] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [authUserId, setAuthUserId] = useState<string | null>(null)
  const [editingFeedback, setEditingFeedback] = useState<Testimonial | null>(null)

  const loadRecentFeedback = async () => {
    const fallbackFeedback = readFallbackFeedback()

    if (!supabase) {
      setTestimonials(fallbackFeedback.slice(0, 3))
      setLoadError(fallbackFeedback.length === 0 ? 'Feedback is temporarily unavailable.' : '')
      setIsLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('feedback')
      .select('id, auth_user_id, student_name, feedback, rating')
      .order('created_at', { ascending: false })
      .limit(3)

    if (error) {
      const localFeedback = readFallbackFeedback()
      setTestimonials(localFeedback.slice(0, 3))
      setLoadError(localFeedback.length === 0 ? 'We could not load feedback right now.' : '')
      setIsLoading(false)
      return
    }

    const recentFeedback = (data || []).map((item) => {
      const initials = buildInitials(item.student_name)

      return {
        id: item.id,
        authUserId: item.auth_user_id,
        initials,
        name: item.student_name,
        affiliation: 'SLIIT Student',
        feedback: item.feedback,
        rating: item.rating,
      }
    })

    const feedbackToDisplay = [...recentFeedback, ...fallbackFeedback.filter((fallback) => !recentFeedback.some((item) => item.id === fallback.id))].slice(0, 3)
    setTestimonials(feedbackToDisplay)
    setLoadError('')
    setIsLoading(false)
  }

  useEffect(() => {
    if (!supabase) {
      loadRecentFeedback()
      return
    }

    const client = supabase
    client.auth.getUser().then(({ data }) => setAuthUserId(data.user?.id ?? null))
    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      setAuthUserId(session?.user?.id ?? null)
    })

    loadRecentFeedback()
    return () => authListener.subscription.unsubscribe()
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError('')

    const formData = new FormData(event.currentTarget)
    setIsSaving(true)

    const studentName = String(formData.get('studentName') || '').trim()
    const feedbackText = String(formData.get('feedback') || '').trim()
    const fallbackEntry = {
      id: editingFeedback?.id || `local-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      authUserId: null,
      initials: buildInitials(studentName),
      name: studentName,
      affiliation: 'SLIIT Student',
      feedback: feedbackText,
      rating,
    }

    const saveFallbackFeedback = (entry: Testimonial) => {
      const existing = readFallbackFeedback()
      const merged = editingFeedback
        ? existing.map((item) => (item.id === entry.id ? entry : item))
        : [entry, ...existing].slice(0, 6)
      persistFallbackFeedback(merged)
      setTestimonials(merged.slice(0, 3))
    }

    if (!supabase) {
      setIsSaving(false)
      saveFallbackFeedback(fallbackEntry)
      if (editingFeedback) {
        closeForm()
      } else {
        setIsSubmitted(true)
      }
      return
    }

    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError) {
      setIsSaving(false)
      console.error('Could not identify the signed-in student:', userError)
      saveFallbackFeedback(fallbackEntry)
      if (editingFeedback) {
        closeForm()
      } else {
        setIsSubmitted(true)
      }
      return
    }

    const currentUserId = userData.user?.id ?? null
    if (!currentUserId) {
      setIsSaving(false)
      setSubmitError('Please sign in before submitting or editing feedback.')
      return
    }

    if (editingFeedback && editingFeedback.authUserId !== currentUserId) {
      setIsSaving(false)
      setSubmitError('You can only edit feedback submitted from your signed-in account.')
      return
    }

    const feedbackData = {
      student_name: studentName,
      feedback: feedbackText,
      rating,
    }
    const query = editingFeedback
      ? supabase
        .from('feedback')
        .update(feedbackData)
        .eq('id', editingFeedback.id)
        .eq('auth_user_id', currentUserId)
        .select('id')
      : supabase
        .from('feedback')
        .insert({ ...feedbackData, auth_user_id: currentUserId })
    const { data: savedFeedback, error } = await query

    setIsSaving(false)

    if (error || (editingFeedback && !savedFeedback?.length)) {
      const errorMessage = error?.message || 'No feedback row was updated.'
      console.error('Could not save feedback:', error || errorMessage)
      const fallbackSavedEntry = {
        ...fallbackEntry,
        authUserId: currentUserId,
      }
      saveFallbackFeedback(fallbackSavedEntry)
      if (editingFeedback) {
        closeForm()
      } else {
        setIsSubmitted(true)
      }
      return
    }

    await loadRecentFeedback()
    if (editingFeedback) {
      closeForm()
    } else {
      setIsSubmitted(true)
    }
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setIsSubmitted(false)
    setRating(5)
    setSubmitError('')
    setEditingFeedback(null)
  }

  const openEditForm = (testimonial: Testimonial) => {
    setEditingFeedback(testimonial)
    setRating(testimonial.rating)
    setSubmitError('')
    setIsSubmitted(false)
    setIsFormOpen(true)
  }

  return (
    <section id="feedback" className="relative bg-[#F6F8FC] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center sm:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-700">
            Student Voices
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F1D40] sm:text-4xl lg:text-5xl">
            What Students Say About UniRide
          </h2>
          <p className="mt-4 text-base text-slate-600 sm:text-lg">
            Hear from real SLIIT students about their UniRide experience.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading && (
            <p className="col-span-full rounded-2xl border border-slate-200 bg-white py-10 text-center text-sm text-slate-500">
              Loading recent feedback...
            </p>
          )}
          {!isLoading && loadError && (
            <p className="col-span-full rounded-2xl border border-slate-200 bg-white py-10 text-center text-sm text-slate-500">
              {loadError}
            </p>
          )}
          {!isLoading && !loadError && testimonials.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white py-10 text-center text-sm text-slate-500">
              No feedback has been submitted yet.
            </p>
          )}
          {!isLoading && !loadError && testimonials.map((testimonial) => (
            <TestimonialCard
              key={testimonial.id}
              testimonial={testimonial}
              canEdit={Boolean(authUserId && testimonial.authUserId === authUserId)}
              onEdit={openEditForm}
            />
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center sm:mt-16">
          <p className="mb-5 text-sm font-medium text-slate-600">
            Join 2,000+ students already using UniRide for convenient campus travel.
          </p>
          <button
            className="inline-flex items-center gap-2 rounded-full bg-[#0F1D40] px-8 py-3.5 text-sm font-extrabold text-white shadow-cobalt transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600"
            onClick={() => setIsFormOpen(true)}
          >
            Add Your Feedback
            <span aria-hidden="true" className="text-orange-400">★</span>
          </button>
        </div>
      </div>

      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#091229]/65 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => event.target === event.currentTarget && closeForm()}
        >
          <section
            className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-form-title"
          >
            <button
              type="button"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-slate-50 text-xl leading-none text-slate-500 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
              onClick={closeForm}
              aria-label="Close feedback form"
            >
              ×
            </button>

            {isSubmitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-600">
                  ✓
                </div>
                <h2 id="feedback-form-title" className="mb-2 text-2xl font-extrabold text-[#0F1D40]">
                  Thank you for your feedback
                </h2>
                <p className="mb-6 text-sm text-slate-600">
                  Your experience helps us make UniRide better for everyone.
                </p>
                <button
                  type="button"
                  className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-3 text-sm font-bold text-white shadow-solar transition hover:brightness-105"
                  onClick={closeForm}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6 pr-8">
                  <p className="inline-block rounded-full bg-orange-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-orange-600 ring-1 ring-orange-200">
                    Student feedback
                  </p>
                  <h2 id="feedback-form-title" className="mt-3 text-2xl font-extrabold tracking-tight text-[#0F1D40]">
                    {editingFeedback ? 'Edit your feedback' : 'Share your experience'}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    {editingFeedback ? 'Update your experience with UniRide.' : 'Tell us how UniRide is working for you.'}
                  </p>
                </div>

                <form key={editingFeedback?.id ?? 'new-feedback'} className="grid gap-5" onSubmit={handleSubmit}>
                  <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                    Student name
                    <input
                      className="min-h-12 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                      name="studentName"
                      placeholder="Enter your name"
                      defaultValue={editingFeedback?.name}
                      required
                    />
                  </label>
                  <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                    Feedback
                    <textarea
                      className="min-h-28 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                      name="feedback"
                      placeholder="What do you think about UniRide?"
                      defaultValue={editingFeedback?.feedback}
                      required
                    />
                  </label>
                  <fieldset className="grid gap-2">
                    <legend className="text-xs font-bold uppercase tracking-wider text-slate-600">Rating</legend>
                    <div className="flex gap-1.5" aria-label={`${rating} out of 5 stars selected`}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          className={`grid h-10 w-10 place-items-center rounded-xl border text-xl transition ${
                            value <= rating
                              ? 'border-orange-300 bg-orange-50 text-orange-500'
                              : 'border-slate-200 bg-slate-50 text-slate-300 hover:border-orange-200 hover:text-orange-400'
                          }`}
                          onClick={() => setRating(value)}
                          aria-label={`${value} star${value === 1 ? '' : 's'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  {submitError && <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700" role="alert">{submitError}</p>}
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-sm font-extrabold text-white shadow-solar transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? 'Saving feedback...' : editingFeedback ? 'Save changes' : 'Submit feedback'}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </section>
  )
}
