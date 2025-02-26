import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MessageSquare, Reply, Search, X } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import { buttonClasses } from '@/components/ui/Button';
import { useAdminMessages, useMarkMessageRead } from '@/hooks/useAdmin';
import { formatDateTime, initials } from '@/utils/format';

export default function AdminMessages() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);

  const { data, isLoading, isFetching } = useAdminMessages({ page, limit: 10 });
  const markRead = useMarkMessageRead();
  const messages = data?.data || [];
  const pagination = data?.pagination || { page: 1, total: 0, totalPages: 1 };

  useEffect(() => {
    document.title = 'Messages — Dine Market Admin';
  }, []);

  useEffect(() => {
    setExpanded(null);
  }, [page]);

  const query = search.trim().toLowerCase();
  const filtered = query
    ? messages.filter((message) =>
        [message.name, message.email, message.subject, message.message]
          .join(' ')
          .toLowerCase()
          .includes(query)
      )
    : messages;

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Messages</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {pagination.total} {pagination.total === 1 ? 'message' : 'messages'} from the contact form
          </p>
        </div>
        <Link to="/contact" target="_blank" rel="noreferrer" className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          <Mail className="h-3.5 w-3.5" /> Open contact form
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-ink/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this page…"
              aria-label="Search messages on this page"
              className="admin-input pl-10 pr-9"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition hover:bg-paper-100 hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-ink-muted">
            {isFetching && !isLoading ? <Spinner className="h-4 w-4" /> : null}
            Showing {filtered.length} of {messages.length} on this page
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-2xl border border-ink/10 p-4">
                <div className="h-3.5 w-40 rounded bg-paper-200" />
                <div className="mt-2 h-3 w-60 rounded bg-paper-200" />
                <div className="mt-3 h-3 w-full rounded bg-paper-200" />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={MessageSquare}
              title="No messages yet"
              description="Contact form submissions will appear here. Share your store and start the conversation."
              className="border-none bg-transparent"
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium">No messages match “{search}” on this page.</p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-2 text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Clear search
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-ink/5">
            {filtered.map((message) => {
              const isOpen = expanded === message.id;
              return (
                <li key={message.id} className="px-5 py-4 sm:px-6">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper-100 text-[11px] font-bold text-ink-muted">
                      {initials(message.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <p className="text-sm font-semibold">{message.name}</p>
                        <a
                          href={`mailto:${message.email}`}
                          className="text-[11px] text-ink-muted transition hover:text-ink"
                        >
                          {message.email}
                        </a>
                        <span className="text-[10px] text-ink-muted/70">
                          {formatDateTime(message.createdAt)}
                        </span>
                        {!message.isRead ? (
                          <span className="rounded-full bg-accent/25 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-accent-dark">
                            New
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 text-sm font-medium">{message.subject}</p>
                      <p className={isOpen ? 'mt-2 text-xs leading-6 text-ink-muted' : 'mt-1 line-clamp-2 text-xs leading-6 text-ink-muted'}>
                        {message.message}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setExpanded(isOpen ? null : message.id);
                            if (!isOpen && !message.isRead) {
                              markRead.mutate(message.id);
                            }
                          }}
                          className="text-[11px] font-semibold text-ink-muted underline underline-offset-2 transition hover:text-ink"
                        >
                          {isOpen ? 'Show less' : 'Read full message'}
                        </button>
                        <a
                          href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                          className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-2.5 py-1 text-[10px] font-semibold transition hover:border-ink"
                        >
                          <Reply className="h-3 w-3" /> Reply
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-ink/10 px-5 py-4 sm:flex-row">
          <p className="text-[11px] text-ink-muted">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}
