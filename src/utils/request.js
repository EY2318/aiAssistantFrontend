import axios from "axios";
import { useUserStore } from "@/stores/user";
import { ElMessage } from "element-plus";

const baseURL = "/api";

const request = axios.create({
  baseURL,
  timeout: 30000,
  withCredentials: true, // 启用 credentials 以支持 Cookie 认证
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    // 双保险认证：Cookie + Authorization 请求头
    // 后端优先使用 Cookie，如果 Cookie 不存在则使用 Authorization
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`;
    }
    console.log("请求发送:", {
      url: config.url,
      method: config.method,
      hasToken: !!config.headers.Authorization,
      token: userStore.token ? userStore.token.substring(0, 20) + "..." : "无",
      baseURL: config.baseURL,
    });
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code !== 200) {
      ElMessage.error(res.message || "请求失败");
      return Promise.reject();
    }
    return res.data;
  },
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const userStore = useUserStore();
      // 尝试刷新 Token（401 和 403 都可能是 token 无效导致）
      try {
        const refreshResponse = await axios.post(
          baseURL + "/auth/refresh",
          {},
          {
            headers: {
              Authorization: `Bearer ${userStore.refreshToken}`,
            },
          },
        );
        if (refreshResponse.data.code === 200) {
          const { accessToken, refreshToken } = refreshResponse.data.data;
          userStore.setToken(accessToken, refreshToken);
          // 重新发送原请求
          error.config.headers.Authorization = `Bearer ${accessToken}`;
          return request(error.config);
        }
      } catch (refreshError) {
        userStore.clearToken();
        ElMessage.error("登录已过期，请重新登录");
        window.dispatchEvent(new CustomEvent("auth-expired"));
      }
    } else {
      ElMessage.error(error.response?.data?.message || "网络错误");
    }
    return Promise.reject();
  },
);

export default request;
