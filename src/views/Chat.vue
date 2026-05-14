<template>
  <div class="chat-container">
    <!-- 登录弹窗 -->
    <el-dialog
      v-model="showLoginDialog"
      title="登录"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form :model="loginForm" :rules="loginRules" ref="loginFormRef">
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="用户名"
            prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="handleLogin"
            :loading="loginLoading"
            style="width: 100%"
          >
            登录
          </el-button>
          <div style="text-align: center; margin-top: 10px">
            <el-button link @click="switchToRegister">注册账号</el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!-- 注册弹窗 -->
    <el-dialog
      v-model="showRegisterDialog"
      title="注册"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form
        :model="registerForm"
        :rules="registerRules"
        ref="registerFormRef"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="用户名"
            prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            show-password
          />
        </el-form-item>
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
            prefix-icon="Lock"
            show-password
            @keyup.enter="handleRegister"
          />
        </el-form-item>
        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            placeholder="邮箱"
            prefix-icon="Message"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="handleRegister"
            :loading="registerLoading"
            style="width: 100%"
          >
            注册
          </el-button>
          <div style="text-align: center; margin-top: 10px">
            <el-button link @click="switchToLogin">返回登录</el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-dialog>
    <!-- 侧边栏 -->
    <div
      class="sidebar"
      :class="{ collapsed: appStore.sidebarCollapsed }"
      @mouseenter="appStore.setSidebarCollapsed(false)"
      @mouseleave="appStore.setSidebarCollapsed(true)"
    >
      <!-- 知识库按钮 -->
      <div class="sidebar-item" @click="switchToKnowledge">
        <el-icon class="sidebar-icon"><Reading /></el-icon>
        <span class="sidebar-text">知识库</span>
      </div>

      <!-- 会话列表 -->
      <div class="sessions-container">
        <div
          v-for="session in chatStore.sessions"
          :key="session.sessionId"
          class="session-item"
          :class="{ active: chatStore.currentSessionId === session.sessionId }"
          @click="selectSession(session.sessionId)"
        >
          <el-icon class="session-icon"><ChatDotRound /></el-icon>
          <span class="session-text">{{ session.title || "未命名会话" }}</span>
          <el-dropdown
            trigger="click"
            @command="(cmd) => handleSessionCommand(cmd, session.sessionId)"
          >
            <el-icon class="session-more"><MoreFilled /></el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="export">导出对话</el-dropdown-item>
                <el-dropdown-item command="delete">删除会话</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>

      <!-- 新建会话按钮 -->
      <div class="sidebar-item new-session" @click="createNewSession">
        <el-icon class="sidebar-icon"><Plus /></el-icon>
        <span class="sidebar-text">新建会话</span>
      </div>

      <!-- 用户管理按钮 -->
      <div class="sidebar-item user-management" @click="handleUserManagement">
        <el-icon class="sidebar-icon"><User /></el-icon>
        <span class="sidebar-text">用户管理</span>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 聊天模式 -->
      <div v-if="appStore.currentMode === 'chat'" class="chat-mode">
        <!-- 聊天消息区域 -->
        <div class="chat-area" ref="chatAreaRef">
          <div v-if="chatStore.messages.length === 0" class="empty-chat">
            <el-icon class="empty-icon"><ChatLineRound /></el-icon>
            <p>开始新的对话吧！</p>
          </div>
          <div v-else class="messages-list">
            <div
              v-for="(message, index) in chatStore.messages"
              :key="index"
              class="message-item"
              :class="message.type.toLowerCase()"
            >
              <div class="message-content">
                <div class="message-role">
                  {{ message.type === "USER" ? "用户" : "AI" }}
                </div>
                <div class="message-text">
                  <template
                    v-if="
                      message.type === 'AI' &&
                      index === chatStore.messages.length - 1 &&
                      isStreaming &&
                      !message.content
                    "
                  >
                    <el-icon class="is-loading"><Loading /></el-icon>
                    <span>AI 正在思考...</span>
                  </template>
                  <template v-else-if="message.type === 'AI' && message.content">
                    <span class="ai-content">{{ message.content }}</span>
                    <el-icon v-if="index === chatStore.messages.length - 1 && isStreaming" class="is-loading cursor-blink"><Loading /></el-icon>
                  </template>
                  <template v-else>
                    {{ message.content }}
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 输入区域 -->
        <div class="input-area">
          <div class="input-wrapper">
            <div class="input-box">
              <el-input
                v-model="userInput"
                type="textarea"
                :rows="1"
                placeholder="和 AI 说点什么..."
                @keydown.enter.prevent="handleSendMessage"
                resize="none"
                class="message-input"
              />
              <div class="input-actions">
                <el-button
                  :class="[
                    'search-btn',
                    { 'is-success': chatStore.enableSearch },
                  ]"
                  @click="chatStore.setEnableSearch(!chatStore.enableSearch)"
                >
                  <el-icon><Search /></el-icon>
                  联网搜索
                </el-button>
                <el-dropdown trigger="click">
                  <el-button class="model-btn">
                    {{ chatStore.currentModel || "选择模型" }}
                    <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item
                        v-for="model in chatStore.availableModels"
                        :key="model.name"
                        @click="selectModel(model.name)"
                      >
                        {{ model.name }}
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
                <el-button
                  type="primary"
                  @click="handleSendMessage"
                  :loading="isStreaming"
                  class="send-btn"
                  :disabled="!userInput.trim()"
                >
                  <el-icon><Promotion /></el-icon>
                </el-button>
              </div>
            </div>
            <div class="input-footer">
              <span class="footer-text">内容由 AI 生成，仅供参考</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 知识库模式 -->
      <div v-else class="knowledge-mode">
        <KnowledgeView />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from "vue";
import { useAppStore } from "@/stores/app";
import { useChatStore } from "@/stores/chat";
import { useUserStore } from "@/stores/user";
import {
  getModels,
  generateSessionId,
  getSessions,
  getSessionHistory,
  deleteSessionMemory,
  streamChat,
} from "@/api/chat";
import { logout, login, register } from "@/api/auth";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Reading,
  ChatDotRound,
  Plus,
  User,
  MoreFilled,
  ChatLineRound,
  Promotion,
  ArrowDown,
  Search,
} from "@element-plus/icons-vue";
import KnowledgeView from "@/components/KnowledgeView.vue";

const appStore = useAppStore();
const chatStore = useChatStore();
const userStore = useUserStore();

const chatAreaRef = ref(null);
const userInput = ref("");
const isStreaming = ref(false);
let eventSource = null;

const extractUserMessage = (content) => {
  if (!content) return content;
  try {
    const parsed = JSON.parse(content);
    if (parsed.message) return parsed.message;
  } catch (e) {
    const separatorIndex = content.indexOf("\n\n");
    if (separatorIndex !== -1) {
      try {
        const parsed = JSON.parse(content.substring(0, separatorIndex));
        if (parsed.message) return parsed.message;
      } catch (e2) {
        // ignore
      }
    }
  }
  return content;
};

// 登录弹窗相关
const showLoginDialog = ref(false);
const showRegisterDialog = ref(false);
const loginFormRef = ref(null);
const registerFormRef = ref(null);
const loginLoading = ref(false);
const registerLoading = ref(false);

const loginForm = reactive({
  username: "",
  password: "",
});

const registerForm = reactive({
  username: "",
  password: "",
  confirmPassword: "",
  email: "",
});

const loginRules = {
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
};

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error("两次输入的密码不一致"));
  } else {
    callback();
  }
};

const registerRules = {
  username: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    {
      min: 3,
      max: 50,
      message: "用户名长度在 3 到 50 个字符",
      trigger: "blur",
    },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    {
      min: 6,
      max: 100,
      message: "密码长度在 6 到 100 个字符",
      trigger: "blur",
    },
  ],
  confirmPassword: [
    { required: true, message: "请确认密码", trigger: "blur" },
    { validator: validateConfirmPassword, trigger: "blur" },
  ],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: "email", message: "请输入正确的邮箱格式", trigger: "blur" },
  ],
};

onMounted(async () => {
  if (!userStore.isLoggedIn) {
    showLoginDialog.value = true;
  } else {
    await loadModels();
    await loadSessions();
  }
  window.addEventListener('auth-expired', onAuthExpired);
});

onUnmounted(() => {
  window.removeEventListener('auth-expired', onAuthExpired);
});

const onAuthExpired = () => {
  showLoginDialog.value = true;
};

// 登录方法
const handleLogin = async () => {
  if (!loginFormRef.value) return;

  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loginLoading.value = true;
      try {
        const res = await login(loginForm);
        userStore.setToken(res.accessToken, res.refreshToken);
        ElMessage.success("登录成功");
        showLoginDialog.value = false;
        // 登录成功后加载数据
        await loadModels();
        await loadSessions();
        // 自动生成一个新的会话 ID
        await createNewSession();
      } catch (error) {
        // 错误已在 request.js 中处理
      } finally {
        loginLoading.value = false;
      }
    }
  });
};

// 注册方法
const handleRegister = async () => {
  if (!registerFormRef.value) return;

  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      registerLoading.value = true;
      try {
        const res = await register({
          username: registerForm.username,
          password: registerForm.password,
          email: registerForm.email,
        });
        userStore.setToken(res.accessToken, res.refreshToken);
        ElMessage.success("注册成功");
        showRegisterDialog.value = false;
        // 注册成功后加载数据
        await loadModels();
        await loadSessions();
      } catch (error) {
        // 错误已在 request.js 中处理
      } finally {
        registerLoading.value = false;
      }
    }
  });
};

// 切换到注册
const switchToRegister = () => {
  showLoginDialog.value = false;
  showRegisterDialog.value = true;
  // 清空表单
  loginForm.username = "";
  loginForm.password = "";
};

// 切换到登录
const switchToLogin = () => {
  showRegisterDialog.value = false;
  showLoginDialog.value = true;
  // 清空表单
  registerForm.username = "";
  registerForm.password = "";
  registerForm.confirmPassword = "";
  registerForm.email = "";
};

const loadModels = async () => {
  try {
    console.log("加载模型，当前 Token:", userStore.token);
    const models = await getModels();
    chatStore.setAvailableModels(models);
    if (models.length > 0) {
      chatStore.setCurrentModel(models[0].name);
    }
  } catch (error) {
    // 错误已在 request.js 中处理
  }
};

const loadSessions = async () => {
  try {
    const data = await getSessions(1, 20);

    // 解析会话列表中每个会话的 title 字段
    const parsedSessions = (data.data || []).map((session) => {
      if (session.title) {
        const extracted = extractUserMessage(session.title);
        if (extracted !== session.title) {
          return { ...session, title: extracted };
        }
      }
      return session;
    });

    chatStore.setSessions(parsedSessions);
  } catch (error) {
    // 错误已在 request.js 中处理
  }
};

const switchToKnowledge = () => {
  appStore.setMode("knowledge");
};

const createNewSession = async () => {
  try {
    const sessionId = await generateSessionId();
    chatStore.setCurrentSessionId(sessionId);
    chatStore.clearMessages();
    appStore.setMode("chat");
    await loadSessions();
  } catch (error) {
    // 错误已在 request.js 中处理
  }
};

const selectSession = async (sessionId) => {
  try {
    chatStore.setCurrentSessionId(sessionId);
    const messages = await getSessionHistory(sessionId);

    // 解析用户消息中的 JSON 内容
    const parsedMessages = messages.map(msg => {
      if (msg.type === 'USER') {
        const extracted = extractUserMessage(msg.content)
        if (extracted !== msg.content) {
          return { ...msg, content: extracted }
        }
      }
      return msg
    })
    
    chatStore.setMessages(parsedMessages);
    appStore.setMode("chat");
    scrollToBottom();
  } catch (error) {
    // 错误已在 request.js 中处理
  }
};

const handleSessionCommand = async (command, sessionId) => {
  if (command === "delete") {
    try {
      await ElMessageBox.confirm("确定要删除此会话吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      });
      await deleteSessionMemory(sessionId);
      chatStore.removeSession(sessionId);
      if (chatStore.currentSessionId === sessionId) {
        chatStore.clearMessages();
        chatStore.setCurrentSessionId(null);
      }
      ElMessage.success("删除成功");
    } catch (error) {
      if (error !== "cancel") {
        // 错误已在 request.js 中处理
      }
    }
  } else if (command === "export") {
    exportConversation(sessionId);
  }
};

const exportConversation = async (sessionId) => {
  try {
    const messages = await getSessionHistory(sessionId);

    // 解析用户消息中的 JSON 内容
    const parsedMessages = messages.map((msg) => {
      if (msg.type === "USER") {
        const extracted = extractUserMessage(msg.content);
        if (extracted !== msg.content) {
          return { ...msg, content: extracted };
        }
      }
      return msg;
    });

    const content = parsedMessages
      .map((m) => `${m.type}: ${m.content}`)
      .join("\n\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `conversation_${sessionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    ElMessage.success("导出成功");
  } catch (error) {
    // 错误已在 request.js 中处理
  }
};

const selectModel = (modelName) => {
  chatStore.setCurrentModel(modelName);
};

const handleSendMessage = async () => {
  if (!userInput.value.trim()) return;
  if (isStreaming.value) return;

  const message = userInput.value.trim();
  userInput.value = "";

  // 添加用户消息
  chatStore.addMessage({ type: "USER", content: message });
  scrollToBottom();

  // 添加 AI 消息占位
  chatStore.addMessage({ type: "AI", content: "" });
  isStreaming.value = true;

  try {
    // 如果没有会话 ID，先创建一个
    let sessionId = chatStore.currentSessionId;
    if (!sessionId) {
      sessionId = await generateSessionId();
      chatStore.setCurrentSessionId(sessionId);
    }

    // 创建 SSE 连接
    eventSource = streamChat(sessionId, {
      message,
      model: chatStore.currentModel,
      enableSearch: chatStore.enableSearch,
    });

    // 设置事件处理器
    eventSource.onmessage = (event) => {
      if (event.data) {
        chatStore.appendToLastMessage(event.data)
        scrollToBottom()
      }
    }

    eventSource.ondone = () => {
      isStreaming.value = false
      scrollToBottom()
      loadSessions()
    }

    eventSource.onerror = () => {
      isStreaming.value = false
      ElMessage.error("发送消息失败")
    }

    // 发送请求
    eventSource.send();
  } catch (error) {
    isStreaming.value = false;
    // 错误已在 request.js 中处理
  }
};

const scrollToBottom = async () => {
  await nextTick();
  if (chatAreaRef.value) {
    chatAreaRef.value.scrollTop = chatAreaRef.value.scrollHeight;
  }
};

const handleUserManagement = async () => {
  if (!userStore.isLoggedIn) {
    showLoginDialog.value = true;
    return;
  }
  try {
    await ElMessageBox.confirm(`确定要退出登录吗？`, "退出登录", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    await logout();
    userStore.clearToken();
    ElMessage.success("已退出登录");
    showLoginDialog.value = true;
  } catch (error) {
    // 用户取消操作
  }
};
</script>

<style scoped>
.chat-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: row;
  min-height: 0;
}

.sidebar {
  width: 200px;
  background: #f5f7fa;
  border-right: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  padding: 10px 0;
  transition: width 0.3s ease;
  flex-shrink: 0;
  min-height: 0;
  overflow-y: auto;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
  white-space: nowrap;
  overflow: hidden;
}

.sidebar-item:hover {
  background-color: #e6f7ff;
}

.sidebar-icon {
  font-size: 20px;
  color: #409eff;
  flex-shrink: 0;
}

.sidebar-text {
  margin-left: 10px;
  color: #333;
  font-size: 14px;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.sidebar.collapsed .sidebar-text {
  opacity: 0;
  width: 0;
}

.sessions-container {
  flex: 1;
  overflow-y: auto;
  padding: 10px 0;
}

.session-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.session-item:hover {
  background-color: #f0f9ff;
}

.session-item.active {
  background-color: #e6f7ff;
  border-right: 3px solid #409eff;
}

.session-icon {
  font-size: 16px;
  color: #606266;
  flex-shrink: 0;
}

.session-text {
  margin-left: 10px;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  color: #333;
}

.session-more {
  opacity: 0;
  transition: opacity 0.2s;
  padding: 2px;
}

.session-item:hover .session-more {
  opacity: 1;
}

.new-session {
  margin-top: auto;
  border-top: 1px solid #e4e7ed;
  color: #409eff;
}

.user-management {
  border-top: 1px solid #e4e7ed;
  color: #606266;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
  height: 100%;
}

.chat-mode {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  height: 100%;
}

.chat-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #fff;
  min-height: 0;
  max-height: 100%;
  height: 100%;
}

.empty-chat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #909399;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.messages-list {
  max-width: 800px;
  margin: 0 auto;
  min-height: 0; /* 确保 flex 子元素能正确收缩 */
}

.message-item {
  margin-bottom: 20px;
}

.message-item.user {
  display: flex;
  justify-content: flex-end;
}

.message-item.ai {
  display: flex;
  justify-content: flex-start;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  position: relative;
}

.message-item.user .message-content {
  background: #409eff;
  color: white;
}

.message-item.ai .message-content {
  background: #f4f4f5;
  color: #333;
}

.message-role {
  font-size: 12px;
  margin-bottom: 4px;
  opacity: 0.8;
}

.message-text {
  white-space: pre-wrap;
  word-wrap: break-word;
  line-height: 1.6;
}

.input-area {
  padding: 20px 40px;
  background: #fff;
  flex-shrink: 0;
  flex-basis: auto; /* 确保输入区域基于内容高度 */
}

.input-wrapper {
  max-width: 95%;
  margin: 0 auto;
}

.input-box {
  border: none;
  border-radius: 12px;
  padding: 16px 20px;
  background: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.2s;
}

.input-box:hover {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12);
}

.message-input {
  border: none;
  padding: 0;
  font-size: 14px;
}

.message-input :deep(.el-textarea__inner) {
  border: none;
  padding: 0;
  box-shadow: none;
  resize: none;
  font-size: 14px;
  line-height: 1.6;
}

.message-input :deep(.el-textarea__inner):focus {
  box-shadow: none;
}

.input-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.search-btn {
  font-size: 14px;
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  transition: all 0.2s;
  background: #f0f0f0;
  color: #606266;
  height: 32px;
}

.search-btn.is-success {
  background: #f0fff0 !important;
  color: #00c853 !important;
  border: none !important;
}

.search-btn:hover {
  background: #e8f5e9 !important;
}

.model-btn {
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 6px;
}

.send-btn {
  padding: 6px 16px;
  border-radius: 6px;
  margin-left: auto;
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-footer {
  text-align: center;
  margin-top: 12px;
}

.footer-text {
  font-size: 12px;
  color: #999;
}

.knowledge-mode {
  flex: 1;
  overflow: hidden;
}

.cursor-blink {
  margin-left: 2px;
  font-size: 14px;
  vertical-align: middle;
}
</style>
