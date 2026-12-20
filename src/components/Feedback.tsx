/**
 * Feedback Component
 * Student testimonials section
 * Features: 3 testimonial cards with avatar initials, name, affiliation, feedback, and star rating
 * Responsive: grid layout that adapts to screen size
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
    <div className="bg-white border border-neutral-border rounded-xl p-6 sm:p-8 hover:border-primary-blue hover:shadow-lg transition-all duration-300">
      {/* Star Rating */}
      <div className="flex gap-1 mb-4">
        {[...Array(testimonial.rating)].map((_, i) => (
          <span key={i} className="text-accent-orange text-lg">
            ★
          </span>
        ))}
      </div>

      {/* Feedback Text */}
      <p className="text-neutral-main-text mb-6 leading-relaxed italic">
        "{testimonial.feedback}"
      </p>

      {/* Avatar and Student Info */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          {/* Avatar Circle with Initials */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-blue to-primary-dark-blue">
            <span className="text-sm font-bold text-white">{testimonial.initials}</span>
          </div>

          {/* Student Name and Affiliation */}
          <div className="min-w-0">
            <p className="truncate font-semibold text-neutral-main-text">{testimonial.name}</p>
            <p className="truncate text-sm text-neutral-secondary-text">{testimonial.affiliation}</p>
          </div>
        </div>
        {canEdit && (
          <button
            type="button"
            className="rounded-lg border border-primary-blue px-3 py-2 text-sm font-semibold text-primary-blue transition hover:bg-primary-blue hover:text-white"
            onClick={() => onEdit(testimonial)}
          >
            Edit
          </button>
        )}
      </div>
    </div>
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
    <section
      id="feedback"
      className="relative py-16 sm:py-20 lg:py-28 bg-gradient-to-b from-white to-neutral-background"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-main-text mb-4">
            What Students Say About UniRide
          </h2>
          <p className="text-lg sm:text-xl text-neutral-secondary-text">
            Hear from real SLIIT students about their UniRide experience.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {isLoading && (
            <p className="col-span-full text-center text-neutral-secondary-text">Loading recent feedback...</p>
          )}
          {!isLoading && loadError && (
            <p className="col-span-full text-center text-neutral-secondary-text">{loadError}</p>
          )}
          {!isLoading && !loadError && testimonials.length === 0 && (
            <p className="col-span-full text-center text-neutral-secondary-text">No feedback has been submitted yet.</p>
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
        <div className="mt-12 sm:mt-16 text-center">
          <p className="text-neutral-secondary-text mb-6">
            Join 2,000+ students already using UniRide for convenient campus travel.
          </p>
          <button
            className="px-8 py-3 bg-gradient-to-r from-primary-blue to-primary-dark-blue text-white font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200"
            onClick={() => setIsFormOpen(true)}
          >
            Add Your Feedback
          </button>
        </div>
      </div>

      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4"
          role="presentation"
          onMouseDown={(event) => event.target === event.currentTarget && closeForm()}
        >
          <section
            className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-2xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-form-title"
          >
            <button
              type="button"
              className="absolute right-4 top-4 text-2xl leading-none text-slate-400 hover:text-slate-700"
              onClick={closeForm}
              aria-label="Close feedback form"
            >
              ×
            </button>

            {isSubmitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-green-100 text-2xl font-bold text-green-600">
                  ✓
                </div>
                <h2 id="feedback-form-title" className="mb-2 text-2xl font-bold text-neutral-main-text">
                  Thank you for your feedback
                </h2>
                <p className="mb-6 text-sm text-neutral-secondary-text">
                  Your experience helps us make UniRide better for everyone.
                </p>
                <button type="button" className="rounded-lg bg-primary-blue px-6 py-3 font-semibold text-white hover:bg-primary-dark-blue" onClick={closeForm}>
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6 pr-8">
                  <p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary-blue">Student feedback</p>
                  <h2 id="feedback-form-title" className="text-2xl font-bold text-neutral-main-text">
                    {editingFeedback ? 'Edit your feedback' : 'Share your experience'}
                  </h2>
                  <p className="mt-2 text-sm text-neutral-secondary-text">
                    {editingFeedback ? 'Update your experience with UniRide.' : 'Tell us how UniRide is working for you.'}
                  </p>
                </div>

                <form key={editingFeedback?.id ?? 'new-feedback'} className="grid gap-5" onSubmit={handleSubmit}>
                  <label className="grid gap-2 text-sm font-semibold text-slate-700">
                    Student name
                    <input
                      className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/20"
                      name="studentName"
                      placeholder="Enter your name"
                      defaultValue={editingFeedback?.name}
                      required
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-semibold text-slate-700">
                    Feedback
                    <textarea
                      className="min-h-28 resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm font-normal outline-none focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/20"
                      name="feedback"
                      placeholder="What do you think about UniRide?"
                      defaultValue={editingFeedback?.feedback}
                      required
                    />
                  </label>
                  <fieldset className="grid gap-2">
                    <legend className="text-sm font-semibold text-slate-700">Rating</legend>
                    <div className="flex gap-1" aria-label={`${rating} out of 5 stars selected`}>
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          className={`text-2xl ${value <= rating ? 'text-accent-orange' : 'text-slate-300'} hover:text-accent-orange`}
                          onClick={() => setRating(value)}
                          aria-label={`${value} star${value === 1 ? '' : 's'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  {submitError && <p className="text-sm text-red-600" role="alert">{submitError}</p>}
                  <button type="submit" disabled={isSaving} className="rounded-lg bg-primary-blue py-3 font-semibold text-white hover:bg-primary-dark-blue disabled:cursor-not-allowed disabled:opacity-60">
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
