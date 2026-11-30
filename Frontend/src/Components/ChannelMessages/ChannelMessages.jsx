import React, { useEffect, useRef, useState } from 'react'
import { getChannelMessages, createChannelMessage } from '../../services/messageService'
import { getMemberColor, getInitial } from '../../utils/avatarColor'
import Alert from '../Alert/Alert'
import './ChannelMessages.css'

const MESSAGE_MAX_LENGTH = 4000

function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  const same_day = date.toDateString() === new Date().toDateString()

  return same_day
    ? date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
}

function ChannelMessages({ workspace_id, channel, refresh_counter }) {

  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)
  const [contenido, setContenido] = useState('')
  const list_ref = useRef(null)
  const last_channel_key = useRef(null)

  useEffect(
    () => {
      const channel_key = `${workspace_id}:${channel._id}`
      const channel_changed = last_channel_key.current !== channel_key
      last_channel_key.current = channel_key

      let active = true

      if (channel_changed) setMessages([])
      setLoading(true)
      setError(null)

      getChannelMessages(workspace_id, channel._id)
        .then(response => {
          if (active) setMessages(response.data.messages)
        })
        .catch(request_error => {
          if (active) setError(request_error.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })

      return () => {
        active = false
      }
    },
    [workspace_id, channel._id, refresh_counter]
  )

  useEffect(
    () => {
      if (list_ref.current) {
        list_ref.current.scrollTop = list_ref.current.scrollHeight
      }
    },
    [messages]
  )

  async function sendMessage() {
    if (!contenido.trim() || sending) return

    try {
      setSending(true)
      setError(null)
      const response = await createChannelMessage(workspace_id, channel._id, contenido)
      setMessages(prev => [...prev, response.data.message])
      setContenido('')
    }
    catch (request_error) {
      setError(request_error.message)
    }
    finally {
      setSending(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage()
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className='channel-messages'>
      <div className='channel-messages__list' ref={list_ref}>
        {loading && messages.length === 0 && <span className='channel-messages__hint'>Cargando mensajes…</span>}

        {!loading && error && <Alert type='error'>{error}</Alert>}

        {!loading && !error && messages.length === 0 && (
          <div className='channel-messages__empty'>
            <h2>Este es el comienzo del canal #{channel.nombre}</h2>
            <p>Enviá el primer mensaje.</p>
          </div>
        )}

        {messages.map(message => (
          <article key={message.message_id} className='channel-message'>
            <span
              className='channel-message__avatar'
              style={{ backgroundColor: getMemberColor(message.message_autor_nombre) }}
            >
              {getInitial(message.message_autor_nombre)}
            </span>
            <div className='channel-message__body'>
              <div className='channel-message__meta'>
                <span className='channel-message__author'>{message.message_autor_nombre}</span>
                <span className='channel-message__time'>{formatTime(message.message_fecha_creacion)}</span>
              </div>
              <p className='channel-message__content'>{message.message_contenido}</p>
            </div>
          </article>
        ))}
      </div>

      <form className='channel-composer' onSubmit={handleSubmit}>
        <textarea
          className='channel-composer__input'
          value={contenido}
          onChange={event => setContenido(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Enviar un mensaje a #${channel.nombre}`}
          maxLength={MESSAGE_MAX_LENGTH}
          rows={1}
        />
        <button
          type='submit'
          className='channel-composer__button'
          disabled={sending || !contenido.trim()}
        >
          {sending ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
    </div>
  )
}

export default ChannelMessages
