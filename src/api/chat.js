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
  
  // 构建 URL 参数
  const params = new URLSearchParams()
  if (data.model) params.append('model', data.model)
  if (data.enableSearch !== undefined) params.append('enableSearch', data.enableSearch)
  
  const fullUrl = params.toString() ? `/api${url}?${params.toString()}` : `/api${url}`
  
  // 创建事件监听器存储
  const eventListeners = {}
  
  // 返回一个对象，包含 send 方法和 close 方法
  const streamObj = {
    onmessage: null,
    onerror: null,
    
    // 实现 addEventListener 方法
    addEventListener(eventType, handler) {
      eventListeners[eventType] = handler
    },
    
    // 实现 close 方法
    close() {
      // 不需要做任何操作
    },
    
    // 发送请求
    async send() {
      try {
        const response = await fetch(fullUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
          },
          credentials: 'include', // 启用 credentials 以支持 Cookie 认证
          body: JSON.stringify({ message: data.message })
        })
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let currentEvent = null
        
        while (true) {
          const { done, value } = await reader.read()
          
          if (done) {
            break
          }
          
          // 解码数据
          buffer += decoder.decode(value, { stream: true })
          
          // 处理 SSE 格式的事件
          const lines = buffer.split('\n')
          buffer = lines.pop() || '' // 保留最后一个不完整的行
          
          for (const line of lines) {
            if (line.trim() === '') {
              // 空行表示事件结束，重置 currentEvent
              currentEvent = null
              continue
            }
            
            if (line.startsWith('event: ')) {
              currentEvent = line.substring(7).trim()
            } else if (line.startsWith('data: ')) {
              const eventData = line.substring(6)
              const eventType = currentEvent || 'message'
              
              if (eventType === 'message') {
                // 直接通过 onmessage 回调传递数据
                if (streamObj.onmessage) {
                  streamObj.onmessage({ data: eventData })
                }
              } else if (eventType === 'done' && eventListeners['done']) {
                try {
                  const parsedData = JSON.parse(eventData)
                  eventListeners['done']({ data: parsedData })
                } catch (e) {
                  eventListeners['done']({ data: eventData })
                }
              } else if (eventType === 'error') {
                if (eventListeners['error']) {
                  eventListeners['error']({ data: eventData })
                }
                if (streamObj.onerror) {
                  streamObj.onerror({ data: eventData })
                }
              }
              
              // 不要在这里重置 currentEvent，等待空行
            }
          }
        }
      } catch (error) {
        if (streamObj.onerror) {
          streamObj.onerror({ data: error.message })
        }
      }
    }
  }
  
  return streamObj
}