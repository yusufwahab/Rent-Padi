import { useParams } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useTitle } from '@/lib/useTitle'
import { ConversationList } from './ConversationList'
import { Thread } from './Thread'
import { MessageCircle } from 'lucide-react'

export default function MessagesPage() {
  const { id } = useParams()
  useTitle('Messages')
  return (
    <div className="lg:container-page lg:py-6">
      <div className="h-dvh overflow-hidden bg-white lg:h-[calc(100dvh-72px-48px)] lg:min-h-[520px] lg:rounded-card lg:border lg:border-border">
        <div className="grid h-full lg:grid-cols-[360px_1fr]">
          <div
            className={cn(
              'min-h-0 overflow-y-auto border-r border-border',
              id ? 'hidden lg:block' : 'block pb-20 lg:pb-0',
            )}
          >
            <ConversationList activeId={id} />
          </div>
          <div className={cn('min-h-0', id ? 'block' : 'hidden lg:block')}>
            {id ? (
              <Thread key={id} id={id} />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-muted">
                <MessageCircle className="size-10 text-navy" aria-hidden />
                <p className="font-semibold text-ink">Select a conversation</p>
                <p>Pick a conversation on the left to read and reply.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
