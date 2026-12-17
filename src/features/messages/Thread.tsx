import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCheck,
  Copy,
  ImagePlus,
  Reply,
  Send,
  Trash2,
  X,
} from 'lucide-react'
import { services } from '@/services'
import type { Message } from '@/types'
import { Avatar } from '@/components/ui/Avatar'
import { Img } from '@/components/ui/Img'
import { Skeleton, ErrorState } from '@/components/ui/States'
import { useToast } from '@/components/ui/Toast'
import { useSession } from '@/app/session'
import { dayLabel, formatNaira, formatTime, periodLabel } from '@/lib/format'
import { validatePhoto } from '@/lib/photos'
import { cn } from '@/lib/cn'

interface Outgoing {
  tempId: string
  body: string
  image: string | null
  replyToId: string | null
  createdAt: string
}

export function Thread({ id }: { id: string }) {
  const { user } = useSession()
  const qc = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const convo = useQuery({
    queryKey: ['messages', 'conversation', id],
    queryFn: () => services.messages.conversation(id),
    retry: false,
  })
  const msgs = useQuery({
    queryKey: ['messages', 'thread', id],
    queryFn: () => services.messages.messages(id),
    refetchInterval: 3000,
  })
  const [draft, setDraft] = useState('')
  const [image, setImage] = useState<string | null>(null)
  const [replyTo, setReplyTo] = useState<Message | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [failed, setFailed] = useState<Outgoing[]>([])
  const [uploading, setUploading] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const unread = msgs.data?.some((m) => m.senderId !== user?.id && !m.readAt) ?? false

  useEffect(() => {
    if (!unread) return
    services.messages.markRead(id).then(() => {
      qc.invalidateQueries({ queryKey: ['messages'] })
    })
  }, [unread, id, qc])
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [msgs.data?.length, failed.length])

  const send = useMutation({
    mutationFn: (o: Pick<Outgoing, 'body' | 'image' | 'replyToId'>) =>
      services.messages.send(id, o),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] }),
  })
  const doSend = (o: Outgoing) => {
    send.mutate(o, {
      onSuccess: () => setFailed((f) => f.filter((x) => x.tempId !== o.tempId)),
      onError: () => setFailed((f) => (f.some((x) => x.tempId === o.tempId) ? f : [...f, o])),
    })
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.trim() && !image) return
    doSend({
      tempId: crypto.randomUUID(),
      body: draft,
      image,
      replyToId: replyTo?.id ?? null,
      createdAt: new Date().toISOString(),
    })
    setDraft('')
    setImage(null)
    setReplyTo(null)
  }
  const remove = useMutation({
    mutationFn: services.messages.remove,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] })
      toast('Message deleted')
    },
    onError: () => toast('Could not delete message', 'error'),
  })
  const pick = async (f: File | undefined) => {
    if (!f) return
    const err = validatePhoto(f)
    if (err) return toast(err, 'error')
    setUploading(true)
    try {
      setImage(await services.media.upload(f))
    } catch {
      toast('Could not attach photo', 'error')
    } finally {
      setUploading(false)
    }
  }

  if (convo.isError)
    return (
      <div className="p-6">
        <ErrorState
          message="This conversation could not be found."
          onRetry={() => navigate('/messages')}
        />
      </div>
    )
  const c = convo.data
  const byId = new Map((msgs.data ?? []).map((m) => [m.id, m]))
  const ownIds = (msgs.data ?? []).filter((m) => m.senderId === user?.id && !m.deletedAt)
  const lastOwn = ownIds[ownIds.length - 1]?.id
  let lastDay = ''

  return (
    <div className="flex h-full flex-col bg-cream">
      <header className="flex items-center gap-3 border-b border-border bg-white px-3 py-2.5">
        <Link
          to="/messages"
          aria-label="Back to messages"
          className="flex size-11 items-center justify-center rounded-full hover:bg-black/5 lg:hidden"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        {c ? (
          <>
            <Avatar name={c.counterpart.name} size={40} />
            <div className="min-w-0">
              <h1 className="truncate font-semibold">{c.counterpart.name}</h1>
              <p className="truncate text-sm text-muted">{c.property.title}</p>
            </div>
          </>
        ) : (
          <Skeleton className="h-10 w-48" />
        )}
      </header>

      {c && (
        <Link
          to={`/properties/${c.property.id}`}
          className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-border bg-white p-2.5 hover:bg-band/50"
        >
          {c.property.cover && (
            <Img
              src={c.property.cover.src}
              alt=""
              width={64}
              height={64}
              className="size-14 rounded-lg object-cover"
            />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{c.property.title}</p>
            <p className="truncate text-sm text-muted">
              {c.property.area}, {c.property.city}
            </p>
            <p className="text-sm font-semibold text-navy">
              {formatNaira(c.property.price)}{' '}
              <span className="font-normal text-muted">{periodLabel(c.property.pricePeriod)}</span>
            </p>
          </div>
        </Link>
      )}

      <div
        className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4"
        aria-live="polite"
        aria-label="Conversation"
      >
        {msgs.isPending && <Skeleton className="h-12 w-2/3" />}
        {msgs.isError && <ErrorState onRetry={() => msgs.refetch()} />}
        {msgs.data?.length === 0 && failed.length === 0 && (
          <p className="py-10 text-center text-muted">Say hello to start the conversation.</p>
        )}
        {msgs.data?.map((m) => {
          const mine = m.senderId === user?.id
          const day = dayLabel(m.createdAt)
          const sep = day !== lastDay
          lastDay = day
          const quoted = m.replyToId ? byId.get(m.replyToId) : null
          const open = selected === m.id
          return (
            <div key={m.id}>
              {sep && <p className="my-3 text-center text-xs font-medium text-muted">{day}</p>}
              <div className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-label={`${mine ? 'Your' : 'Their'} message${m.deletedAt ? ' (deleted)' : ''}: ${m.body || 'photo'}. Show actions`}
                  onClick={() => !m.deletedAt && setSelected(open ? null : m.id)}
                  className={cn(
                    'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-left text-[15px] leading-5',
                    mine
                      ? 'rounded-br-md bg-navy text-white'
                      : 'rounded-bl-md bg-white text-ink shadow-card',
                    m.deletedAt && 'italic opacity-70',
                  )}
                >
                  {m.isAutoReply && (
                    <span className="mb-1 block text-xs font-semibold text-orange-ink">
                      Automatic demo reply
                    </span>
                  )}
                  {quoted && !m.deletedAt && (
                    <span
                      className={cn(
                        'mb-1.5 block rounded-lg border-l-4 px-2 py-1 text-sm',
                        mine ? 'border-orange bg-white/15' : 'border-navy bg-band',
                      )}
                    >
                      {quoted.deletedAt ? 'Message deleted' : quoted.body || 'Photo'}
                    </span>
                  )}
                  {m.deletedAt ? (
                    'This message was deleted'
                  ) : (
                    <>
                      {m.image && (
                        <Img
                          src={m.image}
                          alt="Attached photo"
                          width={240}
                          height={180}
                          className="mb-1.5 max-h-52 w-full rounded-lg object-cover"
                        />
                      )}
                      {m.body && <span className="whitespace-pre-wrap break-words">{m.body}</span>}
                    </>
                  )}
                </button>
                {open && (
                  <div
                    role="toolbar"
                    aria-label="Message actions"
                    className="mt-1 flex gap-1 rounded-xl bg-white p-1 shadow-card"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTo(m)
                        setSelected(null)
                      }}
                      className="flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm hover:bg-band"
                    >
                      <Reply className="size-4" aria-hidden />
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(m.body)
                          toast('Copied')
                        } catch {
                          toast('Could not copy', 'error')
                        }
                        setSelected(null)
                      }}
                      disabled={!m.body}
                      className="flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm hover:bg-band disabled:opacity-50"
                    >
                      <Copy className="size-4" aria-hidden />
                      Copy
                    </button>
                    {mine && (
                      <button
                        type="button"
                        onClick={() => {
                          remove.mutate(m.id)
                          setSelected(null)
                        }}
                        className="flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-danger hover:bg-red-50"
                      >
                        <Trash2 className="size-4" aria-hidden />
                        Delete
                      </button>
                    )}
                  </div>
                )}
                <p className="mt-0.5 flex items-center gap-1 px-1 text-xs text-muted">
                  {formatTime(m.createdAt)}
                  {mine &&
                    m.id === lastOwn &&
                    !m.deletedAt &&
                    (m.readAt ? (
                      <>
                        <CheckCheck className="size-3.5 text-message" aria-hidden />
                        Read
                      </>
                    ) : (
                      <>
                        <Check className="size-3.5" aria-hidden />
                        Sent
                      </>
                    ))}
                </p>
              </div>
            </div>
          )
        })}
        {failed.map((f) => (
          <div key={f.tempId} className="flex flex-col items-end">
            <p className="max-w-[82%] rounded-2xl rounded-br-md bg-navy/70 px-3.5 py-2.5 text-[15px] text-white">
              {f.body || 'Photo'}
            </p>
            <p role="alert" className="mt-1 flex items-center gap-2 text-xs text-danger">
              <AlertCircle className="size-4" aria-hidden />
              Not sent.
              <button
                type="button"
                onClick={() => doSend(f)}
                className="min-h-8 font-semibold underline"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setFailed((x) => x.filter((y) => y.tempId !== f.tempId))}
                className="min-h-8 underline"
              >
                Discard
              </button>
            </p>
          </div>
        ))}
        <div ref={bottom} />
      </div>

      <form onSubmit={submit} className="pb-safe border-t border-border bg-white p-3">
        {replyTo && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border-l-4 border-navy bg-band px-3 py-1.5 text-sm">
            <span className="truncate">Replying to: {replyTo.body || 'Photo'}</span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              aria-label="Cancel reply"
              className="flex size-8 items-center justify-center"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}
        {image && (
          <div className="mb-2 flex items-center gap-2">
            <Img
              src={image}
              alt="Photo to send"
              width={64}
              height={64}
              className="size-16 rounded-lg object-cover"
            />
            <button
              type="button"
              onClick={() => setImage(null)}
              className="min-h-11 px-2 text-sm underline"
            >
              Remove photo
            </button>
          </div>
        )}
        <div className="flex items-end gap-2">
          <input
            ref={file}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-label="Attach a photo"
            tabIndex={-1}
            onChange={(e) => {
              pick(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <button
            type="button"
            onClick={() => file.current?.click()}
            disabled={uploading}
            aria-label="Attach a photo"
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-navy hover:bg-band"
          >
            <ImagePlus className="size-5" aria-hidden />
          </button>
          <label className="flex-1">
            <span className="sr-only">Message</span>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={1}
              placeholder="Write a message"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
              className="max-h-32 min-h-11 w-full resize-none rounded-2xl border border-border px-4 py-2.5 text-base focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/30"
            />
          </label>
          <button
            type="submit"
            aria-label="Send message"
            disabled={send.isPending || (!draft.trim() && !image)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy text-white disabled:opacity-50"
          >
            <Send className="size-5" aria-hidden />
          </button>
        </div>
      </form>
    </div>
  )
}
