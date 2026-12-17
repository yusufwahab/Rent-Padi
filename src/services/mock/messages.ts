import type { Conversation, ConversationSummary, Message } from '@/types'
import type { MessagesService } from '../types'
import { commit, db, newId, requireUser, run, ServiceError } from './db'

const AUTO_REPLY =
  'Automatic demo reply: thanks for your message. In a real app the agent would answer you personally.'

function mine(userId: string): Conversation[] {
  return db().conversations.filter((c) => c.renterId === userId || c.agentId === userId)
}

function summarise(c: Conversation, userId: string): ConversationSummary {
  const d = db()
  const p = d.properties.find((x) => x.id === c.propertyId)
  const otherId = c.renterId === userId ? c.agentId : c.renterId
  const other = d.users.find((u) => u.id === otherId)
  const agent = d.agents.find((a) => a.userId === otherId)
  const msgs = d.messages
    .filter((m) => m.conversationId === c.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  return {
    ...c,
    property: {
      id: p?.id ?? c.propertyId,
      title: p?.title ?? 'Property no longer available',
      area: p?.area ?? '',
      city: p?.city ?? '',
      price: p?.price ?? 0,
      pricePeriod: p?.pricePeriod ?? null,
      cover: p?.images.find((i) => i.isCover) ?? p?.images[0] ?? null,
    },
    counterpart: {
      id: otherId,
      name:
        agent?.displayName ?? `${other?.firstName ?? 'Unknown'} ${other?.lastName ?? ''}`.trim(),
    },
    lastMessage: msgs[msgs.length - 1] ?? null,
    unread: msgs.filter((m) => m.senderId !== userId && !m.readAt && !m.deletedAt).length,
  }
}

function assertParticipant(id: string, userId: string): Conversation {
  const c = db().conversations.find((x) => x.id === id)
  if (!c || (c.renterId !== userId && c.agentId !== userId)) {
    throw new ServiceError('Conversation not found.', 'not_found')
  }
  return c
}

export const messages: MessagesService = {
  conversations: () =>
    run(() => {
      const u = requireUser()
      return mine(u.id)
        .map((c) => summarise(c, u.id))
        .sort((a, b) =>
          (b.lastMessage?.createdAt ?? '').localeCompare(a.lastMessage?.createdAt ?? ''),
        )
    }),

  conversation: (id) =>
    run(() => {
      const u = requireUser()
      return summarise(assertParticipant(id, u.id), u.id)
    }),

  messages: (id) =>
    run(() => {
      const u = requireUser()
      assertParticipant(id, u.id)
      return db()
        .messages.filter((m) => m.conversationId === id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    }),

  start: (propertyId) =>
    run(() => {
      const u = requireUser()
      const d = db()
      const p = d.properties.find((x) => x.id === propertyId)
      if (!p) throw new ServiceError('This property is not available.', 'not_found')
      if (p.agentId === u.id) throw new ServiceError('This is your own listing.', 'forbidden')
      let c = d.conversations.find((x) => x.propertyId === propertyId && x.renterId === u.id)
      if (!c) {
        c = { id: newId('c'), propertyId, renterId: u.id, agentId: p.agentId }
        d.conversations.push(c)
        commit()
      }
      return c.id
    }),

  send: (conversationId, input) =>
    run(() => {
      const u = requireUser()
      const c = assertParticipant(conversationId, u.id)
      const body = input.body.trim()
      if (!body && !input.image) throw new ServiceError('Write a message first.', 'empty')
      const d = db()
      const msg: Message = {
        id: newId('m'),
        conversationId,
        senderId: u.id,
        body,
        image: input.image ?? null,
        replyToId: input.replyToId ?? null,
        readAt: null,
        deletedAt: null,
        createdAt: new Date().toISOString(),
      }
      d.messages.push(msg)
      const recipient = c.renterId === u.id ? c.agentId : c.renterId
      d.notifications.push({
        id: newId('n'),
        userId: recipient,
        type: 'message',
        payload: {
          title: `New message from ${u.firstName} ${u.lastName}`.trim(),
          body: body || 'Sent a photo',
          href: `/messages/${c.id}`,
        },
        readAt: null,
        createdAt: msg.createdAt,
      })
      // One short automatic reply from the agent side, clearly labelled.
      const asRenter = c.renterId === u.id
      const alreadyReplied = d.messages.some((m) => m.conversationId === c.id && m.isAutoReply)
      if (asRenter && !alreadyReplied) {
        setTimeout(() => {
          const reply: Message = {
            id: newId('m'),
            conversationId: c.id,
            senderId: c.agentId,
            body: AUTO_REPLY,
            image: null,
            replyToId: null,
            readAt: null,
            deletedAt: null,
            createdAt: new Date().toISOString(),
            isAutoReply: true,
          }
          db().messages.push(reply)
          commit()
        }, 2500)
      }
      commit()
      return msg
    }),

  remove: (messageId) =>
    run(() => {
      const u = requireUser()
      const m = db().messages.find((x) => x.id === messageId)
      if (!m || m.senderId !== u.id)
        throw new ServiceError('You can only delete your own messages.', 'forbidden')
      m.deletedAt = new Date().toISOString()
      m.body = ''
      m.image = null
      commit()
    }),

  markRead: (conversationId) =>
    run(() => {
      const u = requireUser()
      assertParticipant(conversationId, u.id)
      const now = new Date().toISOString()
      let changed = false
      for (const m of db().messages) {
        if (m.conversationId === conversationId && m.senderId !== u.id && !m.readAt) {
          m.readAt = now
          changed = true
        }
      }
      if (changed) commit()
    }),

  unreadCount: () =>
    run(() => {
      const u = requireUser()
      const ids = new Set(mine(u.id).map((c) => c.id))
      return db().messages.filter(
        (m) => ids.has(m.conversationId) && m.senderId !== u.id && !m.readAt && !m.deletedAt,
      ).length
    }),
}
