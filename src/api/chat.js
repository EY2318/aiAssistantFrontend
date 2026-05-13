import request from '@/utils/request'

export function getModels() {
  return request({
    url: '/chat/models',
    method: 'get'
  })
}

export function generateSessionId() {
  return request({
    url: '/chat/session-id',
    method: 'post'
  })
}

export function getSessions(page = 1, pageSize = 20) {
  return request({
    url: '/chat/sessions',
    method: 'get',
    params: { page, pageSize }
  })
}

export function getSessionHistory(sessionId) {
  return request({
    url: sessionId ? `/chat/sessions/${sessionId}` : '/chat/sessions',
    method: 'get'
  })
}

export function deleteSessionMemory(sessionId) {
  return request({
    url: sessionId ? `/chat/memory/${sessionId}` : '/chat/memory',
    method: 'delete'
  })
}

export function cancelStream(streamId) {
  return request({
    url: `/chat/cancel/${streamId}`,
    method: 'post'
  })
}

export function streamChat(sessionId, data) {
  const url = sessionId ? `/chat/stream/${sessionId}` : '/chat/stream'

  const params = new URLSearchParams()
  if (data.model) params.append('model', data.model)
  if (data.enableSearch !== undefined) params.append('enableSearch', data.enableSearch)

  const fullUrl = params.toString() ? `/api${url}?${params.toString()}` : `/api${url}`

  const eventListeners = {}
  let streamEnded = false

  const streamObj = {
    onmessage: null,
    onerror: null,
    ondone: null,

    addEventListener(eventType, handler) {
      eventListeners[eventType] = handler
    },

    close() {},

    async send() {
      try {
        const response = await fetch(fullUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
          },
          credentials: 'include',
          body: JSON.stringify({ message: data.message })
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let currentEvent = { type: 'message', data: [] }

        while (true) {
          const { done, value } = await reader.read()

          if (done) {
            if (buffer.trim()) {
              parseLineIntoEvent(buffer.trim(), currentEvent)
            }
            if (currentEvent.data.length > 0) {
              dispatchEvent(currentEvent, streamObj, eventListeners)
            }
            notifyStreamEnd(streamObj, eventListeners)
            break
          }

          buffer += decoder.decode(value, { stream: true })

          const lines = buffer.split(/\r?\n/)
          buffer = lines.pop() || ''

          for (const line of lines) {
            const trimmed = line.trim()

            if (trimmed === '') {
              if (currentEvent.data.length > 0) {
                dispatchEvent(currentEvent, streamObj, eventListeners)
                currentEvent = { type: 'message', data: [] }
              }
              continue
            }

            parseLineIntoEvent(trimmed, currentEvent)
          }
        }
      } catch (error) {
        safeCall(streamObj.onerror, { data: error.message })
        safeCall(eventListeners['error'], { data: error.message })
      }
    }
  }

  function notifyStreamEnd(streamObj, eventListeners) {
    if (streamEnded) return
    streamEnded = true
    safeCall(streamObj.ondone)
    safeCall(eventListeners['done'], { data: null })
  }

  return streamObj
}

function parseLineIntoEvent(line, currentEvent) {
  const colonIndex = line.indexOf(':')
  if (colonIndex === -1) return

  const field = line.substring(0, colonIndex)
  let value = line.substring(colonIndex + 1)
  if (value.startsWith(' ')) {
    value = value.substring(1)
  }

  if (field === 'event') {
    currentEvent.type = value.trim()
  } else if (field === 'data') {
    currentEvent.data.push(value)
  }
}

function dispatchEvent(event, streamObj, eventListeners) {
  const data = event.data.join('\n')

  if (event.type === 'message') {
    safeCall(streamObj.onmessage, { data })
  } else if (event.type === 'done') {
    safeCall(streamObj.ondone)
    safeCall(eventListeners['done'], { data })
  } else if (event.type === 'error') {
    safeCall(streamObj.onerror, { data })
    safeCall(eventListeners['error'], { data })
  }
}

function safeCall(fn, arg) {
  if (typeof fn === 'function') {
    try {
      fn(arg)
    } catch (e) {
      console.error('Stream callback error:', e)
    }
  }
}
