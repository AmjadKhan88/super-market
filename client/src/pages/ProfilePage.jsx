import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Camera,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '@/components/layout/PageHeader';
import AccountNav from '@/components/account/AccountNav';
import NewsletterForm from '@/components/forms/NewsletterForm';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { selectUser } from '@/features/auth/authSlice';
import { useLogout, useUpdateProfile } from '@/hooks/useAuth';
import { useUploadImages } from '@/hooks/useAdmin';
import { cn } from '@/utils/cn';
import { formatDate, initials } from '@/utils/format';

export default function ProfilePage() {
  const user = useSelector(selectUser);
  const navigate = useNavigate();
  const logout = useLogout();
  const uploadImages = useUploadImages();
  const updateProfile = useUpdateProfile();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);

  useEffect(() => {
    document.title = 'My Profile — Dine Market';
  }, []);

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const handleNameSubmit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Your name must be at least 2 characters');
      return;
    }
    setNameError('');
    updateProfile.mutate({ name: trimmed });
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Please choose an image smaller than 5 MB');
      return;
    }

    setAvatarBusy(true);
    try {
      const response = await uploadImages.mutateAsync({ files: [file], type: 'avatar' });
      const uploaded = response.data.files[0];
      await updateProfile.mutateAsync({
        avatarUrl: uploaded.url,
        avatarPublicId: uploaded.publicId,
      });
    } catch {
      // The mutation hooks surface their own error toasts.
    } finally {
      setAvatarBusy(false);
    }
  };

  const removeAvatar = () => {
    updateProfile.mutate({ avatarUrl: null, avatarPublicId: null });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const memberSince = formatDate(user?.createdAt);

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title="Profile & settings"
        description="Keep your details up to date and manage how we stay in touch."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'My profile' }]}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-muted">
          <BadgeCheck className="h-4 w-4 text-accent-dark" />
          {user?.role === 'admin' ? 'Administrator' : 'Dine Market member'}
        </span>
      </PageHeader>

      <section className="container-page py-8 sm:py-10 lg:py-12">
        <div className="border-b border-ink/10 pb-6">
          <AccountNav />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)] lg:gap-10">
          <div className="space-y-4">
            <div className="rounded-3xl border border-ink/10 bg-white p-6 text-center">
              <div className="relative mx-auto h-28 w-28">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-full w-full rounded-full border border-ink/10 object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-3xl font-bold text-white">
                    {initials(user?.name)}
                  </div>
                )}

                {avatarBusy ? (
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/50 text-white">
                    <Spinner className="h-6 w-6" />
                  </span>
                ) : null}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarBusy}
                  className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-accent text-ink shadow-card transition hover:bg-accent/90 disabled:opacity-60"
                  aria-label="Upload profile photo"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              <h2 className="mt-4 font-display text-xl font-bold">{user?.name}</h2>
              <p className="mt-0.5 text-xs text-ink-muted">{user?.email}</p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={avatarBusy}
                  className={buttonClasses({ variant: 'outline', size: 'sm' })}
                >
                  {avatarBusy ? <Spinner className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
                  {avatarBusy ? 'Uploading…' : 'Change photo'}
                </button>
                {user?.avatarUrl ? (
                  <button
                    type="button"
                    onClick={removeAvatar}
                    disabled={updateProfile.isPending}
                    className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'text-danger' })}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                ) : null}
              </div>
              <p className="mt-3 text-[11px] text-ink-muted">JPG, PNG or WEBP. Up to 5 MB.</p>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Account details
              </h3>
              <ul className="mt-4 space-y-3.5 text-sm">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">Email</p>
                    <p className="truncate font-medium">{user?.email}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">Account type</p>
                    <p className="font-medium capitalize">{user?.role}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent-dark" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">Member since</p>
                    <p className="font-medium">{memberSince}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-paper-100 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="h-4 w-4 text-accent-dark" /> Your privacy matters
              </p>
              <p className="mt-2 text-xs leading-6 text-ink-muted">
                We only use your details to fulfil orders and improve your experience. Read our{' '}
                <Link to="/privacy-policy" className="font-semibold text-ink underline underline-offset-2">
                  privacy policy
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
              <h2 className="font-display text-xl font-bold">Personal information</h2>
              <p className="mt-1 text-xs text-ink-muted">
                This is how your name appears on orders and correspondence.
              </p>

              <form onSubmit={handleNameSubmit} className="mt-5" noValidate>
                <label htmlFor="profileName" className="field-label">
                  Full name
                </label>
                <input
                  id="profileName"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError('');
                  }}
                  aria-invalid={Boolean(nameError)}
                  className={cn('input', nameError && 'border-danger/60 focus:border-danger')}
                />
                {nameError ? <p className="mt-1.5 text-xs font-medium text-danger">{nameError}</p> : null}

                <div className="mt-4">
                  <label htmlFor="profileEmail" className="field-label">
                    Email address
                  </label>
                  <input
                    id="profileEmail"
                    type="email"
                    value={user?.email || ''}
                    readOnly
                    className="input bg-paper-50 text-ink-muted"
                  />
                  <p className="mt-1.5 text-[11px] text-ink-muted">
                    Need to change your email? Please contact support — this keeps your order history secure.
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={updateProfile.isPending || name.trim() === user?.name}
                    className={buttonClasses({ size: 'md' })}
                  >
                    {updateProfile.isPending ? <Spinner className="h-4 w-4" /> : null}
                    Save changes
                  </button>
                  <span className="text-[11px] text-ink-muted">Updates apply immediately.</span>
                </div>
              </form>
            </section>

            <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-100 text-accent-dark">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-bold">Password & security</h2>
                  <p className="mt-1 text-xs leading-5 text-ink-muted">
                    Choose a strong, unique password. We will email you a secure link to reset it.
                  </p>
                  <Link to="/forgot-password" className={buttonClasses({ variant: 'outline', size: 'sm', className: 'mt-3' })}>
                    Reset password <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
              <h2 className="font-display text-lg font-bold">Newsletter</h2>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                Early access to new arrivals, private sales and studio notes — no noise, just the good stuff.
              </p>
              <NewsletterForm className="mt-4 max-w-full" />
            </section>

            <section className="flex flex-col items-start justify-between gap-3 rounded-3xl border border-ink/10 bg-paper-100 p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h2 className="font-display text-lg font-bold">Sign out</h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Your bag stays saved on this device for when you return.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className={buttonClasses({ variant: 'outline', size: 'sm', className: 'shrink-0 text-danger' })}
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
