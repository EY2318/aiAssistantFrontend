import request from '@/utils/request'

export function uploadDocument(formData) {
  return request({
    url: '/documents/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function uploadBatchDocuments(formData) {
  return request({
    url: '/documents/upload/batch',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export function uploadTextContent(data) {
  return request({
    url: '/documents/upload/text',
    method: 'post',
    data
  })
}

export function getDocumentList() {
  return request({
    url: '/documents/list',
    method: 'get'
  })
}

export function getGlobalDocumentList() {
  return request({
    url: '/documents/list/global',
    method: 'get'
  })
}

export function getDocumentInfo(id) {
  return request({
    url: `/documents/${id}`,
    method: 'get'
  })
}

export function downloadDocument(id) {
  return request({
    url: `/documents/${id}/download`,
    method: 'get',
    responseType: 'blob'
  })
}

export function deleteDocument(id) {
  return request({
    url: `/documents/${id}`,
    method: 'delete'
  })
}