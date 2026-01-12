<template>
  <div class="knowledge-view">
    <div class="knowledge-header">
      <h2>知识库</h2>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索知识库所有内容"
        prefix-icon="Search"
        style="width: 300px"
        @input="handleSearch"
      />
    </div>

    <div class="knowledge-content">
      <!-- 全局知识库 -->
      <div class="knowledge-group">
        <div class="group-header">
          <span class="group-icon">😊</span>
          <span class="group-name">公共知识库</span>
          <span class="group-meta">{{ globalDocs.length }}篇 · {{ getUpdateTime(globalDocs) }}</span>
        </div>
        <div v-if="globalDocs.length > 0" class="documents-grid">
          <div 
            v-for="doc in globalDocs" 
            :key="doc.id"
            class="document-card"
            @click="handleDocumentClick(doc)"
          >
            <el-icon class="document-icon" :class="getFileIconClass(doc.fileType)">
              <component :is="getFileIcon(doc.fileType)" />
            </el-icon>
            <span class="document-name">{{ doc.fileName }}</span>
          </div>
        </div>
        <div v-else class="empty-state">
          <el-icon class="empty-icon"><Box /></el-icon>
          <p>知识库为空</p>
        </div>
      </div>

      <!-- 私有知识库 -->
      <div class="knowledge-group">
        <div class="group-header">
          <span class="group-icon">📁</span>
          <span class="group-name">我的文档</span>
          <span class="group-meta">{{ privateDocs.length }}篇 · {{ getUpdateTime(privateDocs) }}</span>
          <el-dropdown trigger="hover" @command="handleUploadCommand" :teleported="false">
            <span class="upload-trigger">
              <el-icon><MoreFilled /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu class="custom-dropdown-menu">
                <el-dropdown-item command="file">
                  <el-icon><UploadFilled /></el-icon>
                  上传文件
                </el-dropdown-item>
                <el-dropdown-item command="text">
                  <el-icon><Document /></el-icon>
                  输入文本
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div v-if="privateDocs.length > 0" class="documents-grid">
          <div 
            v-for="doc in privateDocs" 
            :key="doc.id"
            class="document-card"
            @click="handleDocumentClick(doc)"
          >
            <el-icon class="document-icon" :class="getFileIconClass(doc.fileType)">
              <component :is="getFileIcon(doc.fileType)" />
            </el-icon>
            <span class="document-name">{{ doc.fileName }}</span>
          </div>
        </div>
        <div v-else class="empty-state">
          <el-icon class="empty-icon"><Box /></el-icon>
          <p>知识库为空</p>
        </div>
      </div>
    </div>

    <!-- 上传对话框 -->
    <el-dialog
      v-model="showUploadDialog"
      title="上传文档"
      width="500px"
    >
      <el-tabs v-model="uploadType">
        <el-tab-pane label="上传文件" name="file">
          <el-upload
            drag
            :auto-upload="false"
            :on-change="handleFileChange"
            :limit="10"
            multiple
            accept=".txt,.md,.pdf"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              拖拽文件到此处或 <em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 TXT、Markdown、PDF 格式，单个文件最大 10MB
              </div>
            </template>
          </el-upload>
        </el-tab-pane>
        <el-tab-pane label="直接输入文本" name="text">
          <el-input
            v-model="textContent"
            type="textarea"
            :rows="10"
            placeholder="请输入文本内容..."
          />
          <el-input
            v-model="textFileName"
            placeholder="文件名（例如：document.txt）"
            style="margin-top: 10px"
          />
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpload" :loading="uploading">
          上传
        </el-button>
      </template>
    </el-dialog>

    <!-- 文档操作对话框 -->
    <el-dialog
      v-model="showDocumentDialog"
      :title="selectedDocument?.fileName"
      width="600px"
    >
      <div class="document-info">
        <p><strong>文件类型:</strong> {{ selectedDocument?.fileType }}</p>
        <p><strong>文件大小:</strong> {{ formatFileSize(selectedDocument?.fileSize) }}</p>
        <p><strong>上传时间:</strong> {{ selectedDocument?.createdAt }}</p>
      </div>
      <template #footer>
        <el-button @click="handleDownload">
          <el-icon><Download /></el-icon>
          下载
        </el-button>
        <el-button type="danger" @click="handleDelete">
          <el-icon><Delete /></el-icon>
          删除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useKnowledgeStore } from '@/stores/knowledge'
import { useUserStore } from '@/stores/user'
import { getDocumentList, getGlobalDocumentList, uploadDocument, uploadBatchDocuments, uploadTextContent, downloadDocument, deleteDocument } from '@/api/documents'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Box, UploadFilled, Download, Delete, Document, Picture, MoreFilled } from '@element-plus/icons-vue'

const knowledgeStore = useKnowledgeStore()

const showUploadDialog = ref(false)
const showDocumentDialog = ref(false)
const uploadType = ref('file')
const uploading = ref(false)
const selectedDocument = ref(null)
const searchKeyword = ref('')
const textContent = ref('')
const textFileName = ref('')
const uploadFiles = ref([])

const globalDocs = computed(() => {
  return knowledgeStore.globalKnowledge.filter(doc => {
    if (!searchKeyword.value) return true
    return doc.fileName.toLowerCase().includes(searchKeyword.value.toLowerCase())
  })
})

const privateDocs = computed(() => {
  return knowledgeStore.privateKnowledge.filter(doc => {
    if (!searchKeyword.value) return true
    return doc.fileName.toLowerCase().includes(searchKeyword.value.toLowerCase())
  })
})

onMounted(async () => {
  // 检查登录状态，只有已登录用户才能加载文档
  const userStore = useUserStore()
  if (userStore.isLoggedIn) {
    await loadDocuments()
  }
})

const loadDocuments = async () => {
  try {
    // 只获取用户自己的文档列表，其中包含了用户私有文档和全局文档
    const privateList = await getDocumentList()
    
    // 从用户文档列表中分离私有文档和全局文档
    knowledgeStore.setPrivateKnowledge(privateList.filter(doc => !doc.isGlobal))
    knowledgeStore.setGlobalKnowledge(privateList.filter(doc => doc.isGlobal))
  } catch (error) {
    // 错误已在 request.js 中处理
  }
}

const handleSearch = () => {
  // 搜索逻辑已在 computed 中实现
}

const getUpdateTime = (docs) => {
  if (docs.length === 0) return '无更新'
  const latestDoc = docs.reduce((latest, doc) => {
    return new Date(doc.updatedAt) > new Date(latest.updatedAt) ? doc : latest
  })
  return new Date(latestDoc.updatedAt).toLocaleDateString('zh-CN')
}

const getFileIcon = (fileType) => {
  if (fileType?.includes('pdf')) return Picture
  return Document
}

const getFileIconClass = (fileType) => {
  if (fileType?.includes('pdf')) return 'pdf-icon'
  return 'text-icon'
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const handleFileChange = (file) => {
  uploadFiles.value.push(file.raw)
}

const handleUploadCommand = (command) => {
  if (command === 'file') {
    uploadType.value = 'file'
  } else if (command === 'text') {
    uploadType.value = 'text'
  }
  showUploadDialog.value = true
}

const handleUpload = async () => {
  uploading.value = true
  try {
    if (uploadType.value === 'file') {
      if (uploadFiles.value.length === 0) {
        ElMessage.warning('请选择文件')
        return
      }
      
      if (uploadFiles.value.length === 1) {
        const formData = new FormData()
        formData.append('file', uploadFiles.value[0])
        await uploadDocument(formData)
      } else {
        const formData = new FormData()
        uploadFiles.value.forEach(file => {
          formData.append('files', file)
        })
        await uploadBatchDocuments(formData)
      }
    } else {
      if (!textContent.value || !textFileName.value) {
        ElMessage.warning('请输入文本内容和文件名')
        return
      }
      await uploadTextContent({
        content: textContent.value,
        fileName: textFileName.value
      })
    }
    
    ElMessage.success('上传成功')
    showUploadDialog.value = false
    uploadFiles.value = []
    textContent.value = ''
    textFileName.value = ''
    await loadDocuments()
} catch (error) {
    // 错误已在 request.js 中处理
  } finally {
    uploading.value = false
  }
}

const handleDocumentClick = (doc) => {
  selectedDocument.value = doc
  showDocumentDialog.value = true
}

const handleDownload = async () => {
  if (!selectedDocument.value) return
  
  try {
    const blob = await downloadDocument(selectedDocument.value.id)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = selectedDocument.value.fileName
    a.click()
    URL.revokeObjectURL(url)
    ElMessage.success('下载成功')
  } catch (error) {
    // 错误已在 request.js 中处理
  }
}

const handleDelete = async () => {
  if (!selectedDocument.value) return
  
  try {
    await ElMessageBox.confirm('确定要删除此文档吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteDocument(selectedDocument.value.id)
    ElMessage.success('删除成功')
    showDocumentDialog.value = false
    
    if (selectedDocument.value.isGlobal) {
      knowledgeStore.removeDocumentFromGlobal(selectedDocument.value.id)
    } else {
      knowledgeStore.removeDocumentFromPrivate(selectedDocument.value.id)
    }
  } catch (error) {
    if (error !== 'cancel') {
      // 错误已在 request.js 中处理
    }
  }
}
</script>

<style scoped>
.knowledge-view {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  background: #fff;
  overflow: hidden;
}

.knowledge-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
  flex-shrink: 0;
}

.knowledge-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.knowledge-content {
  flex: 1;
  overflow-y: auto;
}

.knowledge-group {
  margin-bottom: 30px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.group-icon {
  font-size: 24px;
}

.group-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.group-meta {
  margin-left: auto;
  font-size: 14px;
  color: #888;
}

.upload-trigger {
  margin-left: 8px;
  padding: 4px 6px;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
  display: inline-flex;
  align-items: center;
}

.upload-trigger:hover {
  background-color: #f5f5f5;
}

.upload-trigger .el-icon {
  font-size: 16px;
  color: #606266;
}

/* 自定义下拉菜单样式 */
.custom-dropdown-menu {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 4px 0;
}

.custom-dropdown-menu .el-dropdown-menu__item {
  padding: 8px 16px;
  border-radius: 4px;
  margin: 2px 4px;
}

.custom-dropdown-menu .el-dropdown-menu__item:hover {
  background-color: #f5f7fa;
}

.documents-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 16px;
  padding-left: 34px;
}

.document-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.document-card:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.document-icon {
  font-size: 48px;
  margin-bottom: 8px;
}

.document-icon.pdf-icon {
  color: #ff5252;
}

.document-icon.text-icon {
  color: #409eff;
}

.document-name {
  font-size: 12px;
  color: #333;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: #f8f8f8;
  border-radius: 12px;
  margin-left: 34px;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 12px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.document-info p {
  margin: 10px 0;
  color: #606266;
}
</style>