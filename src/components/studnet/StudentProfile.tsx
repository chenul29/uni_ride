import { ChangeEvent, FormEvent, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

type StudentProfileRecord = {
  id: string
  full_name: string
  email: string
  photo_url: string | null
  created_at: string
}

export default function StudentProfile() {
  const [profile, setProfile] = useState<StudentProfileRecord | null>(null)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadProfile = async () => {
      if (!supabase) {
        setError('Supabase is not configured.')
        setLoading(false)
        return
      }

      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError || !authData.user) {
        window.location.replace('/student/login')
        return
      }

      const { data, error: profileError } = await supabase
        .from('students')
        .select('id, full_name, email, photo_url, created_at')
        .eq('auth_user_id', authData.user.id)
        .maybeSingle()

      if (!active) return
      if (profileError) {
        setError(profileError.message)
      } else if (!data) {
        setError('Student profile could not be found for this account.')
      } else {
        const student = data as StudentProfileRecord
        setProfile(student)
        setFullName(student.full_name)
        setAvatarUrl(student.photo_url || '')
      }
      setLoading(false)
    }

    void loadProfile()
    return () => {
      active = false
    }
  }, [])

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setProfileMessage('')
    const normalizedName = fullName.trim()
    if (normalizedName.length < 2 || !profile || !supabase) {
      setError('Enter a name with at least two characters.')
      return
    }

    setSavingProfile(true)
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError || !authData.user) {
        throw authError || new Error('Please sign in again to update your profile.')
      }

      const { data, error: updateError } = await supabase
        .from('students')
        .update({ full_name: normalizedName })
        .eq('auth_user_id', authData.user.id)
        .select('id, full_name, email, photo_url, created_at')
        .maybeSingle()
      if (updateError) throw updateError
      if (!data) {
        throw new Error('No student row was updated. Run supabase/student_profile_setup.sql in the Supabase SQL Editor, then try again.')
      }

      const savedProfile = data as StudentProfileRecord
      setProfile(savedProfile)
      setFullName(savedProfile.full_name)

      const { error: metadataError } = await supabase.auth.updateUser({ data: { full_name: savedProfile.full_name } })
      setProfileMessage(
        metadataError
          ? 'Name saved to the student database. The account display name could not be synced: ' + metadataError.message
          : 'Name updated in your student profile and account.',
      )
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save your name. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  const uploadPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    setError('')
    setProfileMessage('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Choose an image smaller than 3 MB.')
      return
    }
    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setUploadingPhoto(true)
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) {
      setUploadingPhoto(false)
      setError(authError?.message || 'Please sign in again to upload a photo.')
      return
    }

    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const photoPath = `${authData.user.id}/profile.${extension}`
    const { error: uploadError } = await supabase.storage
      .from('student-profile-photos')
      .upload(photoPath, file, { upsert: true, contentType: file.type, cacheControl: '3600' })
    if (uploadError) {
      setUploadingPhoto(false)
      const message = uploadError.message.toLowerCase()
      setError(
        message.includes('bucket') || message.includes('row-level security') || message.includes('permission')
          ? `Photo storage is not configured or permission was denied. Run supabase/student_profile_setup.sql in the Supabase SQL Editor. Details: ${uploadError.message}`
          : uploadError.message,
      )
      return
    }

    const { data: publicUrlData } = supabase.storage.from('student-profile-photos').getPublicUrl(photoPath)
    const nextAvatarUrl = `${publicUrlData.publicUrl}?updated=${Date.now()}`
    const { data: updatedProfile, error: profileError } = await supabase
      .from('students')
      .update({ photo_url: nextAvatarUrl })
      .eq('auth_user_id', authData.user.id)
      .select('id, full_name, email, photo_url, created_at')
      .maybeSingle()
    setUploadingPhoto(false)
    if (profileError || !updatedProfile) {
      setError(profileError?.message || 'The photo uploaded, but its URL could not be saved to your student record. Run supabase/student_profile_setup.sql in Supabase.')
      return
    }
    setProfile(updatedProfile as StudentProfileRecord)
    setAvatarUrl(nextAvatarUrl)
    setProfileMessage('Profile photo updated.')
  }

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setPasswordMessage('')
    const form = event.currentTarget
    const formData = new FormData(form)
    const newPassword = String(formData.get('newPassword') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')
    if (newPassword.length < 8) {
      setError('Your new password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.')
      return
    }
    if (!supabase) {
      setError('Supabase is not configured.')
      return
    }

    setSavingPassword(true)
    try {
      const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword })
      if (passwordError) {
        const message = passwordError.message.toLowerCase()
        setError(
          message.includes('same_password') || message.includes('different from the old password')
            ? 'Supabase rejected this password as one you have used before. Choose a password you have never used on this account.'
            : passwordError.message,
        )
        return
      }
      form.reset()
      setPasswordMessage('Password changed successfully.')
    } catch (passwordError) {
      setError(passwordError instanceof Error ? passwordError.message : 'Could not change the password. Please try again.')
    } finally {
      setSavingPassword(false)
    }
  }

  const initials = (profile?.full_name || 'Student')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <main className="min-h-screen bg-[#F6F8FC] pb-16">
      {/* Top Solar Navy Banner */}
      <div
        className="relative overflow-hidden px-4 pb-20 pt-8 text-white sm:px-6 lg:px-8"
        style={{
          background:
            'radial-gradient(circle at 86% 24%, rgba(249, 115, 22, 0.34) 0%, transparent 45%), linear-gradient(125deg, #091229 0%, #0F1D40 58%, #1D4ED8 100%)',
        }}
      >
        <div className="mx-auto max-w-4xl">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            ← UniRide dashboard
          </a>
          <header className="mt-7">
            <span className="inline-block rounded-full border border-orange-400/35 bg-orange-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-orange-200">
              Student account
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Your profile</h1>
            <p className="mt-2 text-sm text-blue-100/90">Manage your personal details and account security.</p>
          </header>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-12 max-w-4xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-soft">
            Loading profile...
          </div>
        ) : !profile ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700" role="alert">
            {error || 'Profile unavailable.'}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.2fr)]">
            {/* Left Identity Card */}
            <section className="h-fit rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-7">
              <div className="flex flex-col items-center text-center">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`${profile.full_name} profile`}
                    className="h-24 w-24 rounded-3xl border-4 border-orange-100 object-cover shadow-sm"
                  />
                ) : (
                  <div
                    className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-blue-600 to-orange-500 text-2xl font-extrabold text-white shadow-cobalt"
                    aria-label="No profile photo"
                  >
                    {initials}
                  </div>
                )}
                <h2 className="mt-4 text-xl font-extrabold text-[#0F1D40]">{profile.full_name}</h2>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-blue-600">SLIIT Student</p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-bold text-orange-600 ring-1 ring-orange-200 transition hover:bg-orange-500 hover:text-white">
                  {uploadingPhoto ? 'Uploading...' : 'Change photo'}
                  <input type="file" accept="image/*" className="sr-only" onChange={uploadPhoto} disabled={uploadingPhoto} />
                </label>
              </div>

              <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100 pt-2">
                <div className="flex justify-between gap-4 py-3 text-xs">
                  <dt className="font-semibold text-slate-500">Student ID</dt>
                  <dd className="break-all text-right font-mono font-bold text-[#0F1D40]">{profile.id}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3 text-xs">
                  <dt className="font-semibold text-slate-500">Email</dt>
                  <dd className="break-all text-right font-semibold text-[#0F1D40]">{profile.email}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3 text-xs">
                  <dt className="font-semibold text-slate-500">Member since</dt>
                  <dd className="text-right font-mono font-semibold text-[#0F1D40]">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Right Settings Forms */}
            <div className="space-y-6">
              <form onSubmit={saveProfile} className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-7">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F1D40]">Personal details</h2>
                  <p className="mt-1 text-xs text-slate-500">Update the name shown on your account and tickets.</p>
                </div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Full name
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </label>
                <button
                  type="submit"
                  disabled={savingProfile || fullName.trim() === profile.full_name}
                  className="rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 text-xs font-extrabold text-white shadow-solar transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {savingProfile ? 'Saving...' : 'Save profile'}
                </button>
                {profileMessage && (
                  <p className="text-xs font-semibold text-emerald-700" role="status">
                    {profileMessage}
                  </p>
                )}
                {error && (
                  <p className="text-xs font-semibold text-red-700" role="alert">
                    {error}
                  </p>
                )}
              </form>

              <form onSubmit={changePassword} className="space-y-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-7">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F1D40]">Change password</h2>
                  <p className="mt-1 text-xs text-slate-500">Choose a new password with at least 8 characters.</p>
                </div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  New password
                  <input
                    name="newPassword"
                    required
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Confirm new password
                  <input
                    name="confirmPassword"
                    required
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </label>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-xs font-extrabold text-blue-700 transition hover:bg-blue-600 hover:text-white disabled:cursor-wait disabled:opacity-50"
                >
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </form>
            </div>
          </div>
        )}
        {error && profile && (
          <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700" role="alert">
            {error}
          </p>
        )}
        {(profileMessage || passwordMessage) && (
          <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800" role="status">
            {passwordMessage || profileMessage}
          </p>
        )}
      </div>
    </main>
  )
}
