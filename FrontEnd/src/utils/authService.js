import api from "./api";

const AuthService = {
  login: async (username, password) => {
    try {
      const res = await api.post("/auth/login", { username, password });

      if (res.data.success) {
        const token = res.data.access_token;
        const user = res.data.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        return { success: true, user, token };
      }
      return { success: false, message: res.data.message };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || "Login gagal" };
    }
  },

  register: async (data) => {
    try {
      const res = await api.post("/auth/register", data);

      if (res.data.success) {
        const token = res.data.access_token;
        const user = res.data.data;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        return { success: true, user, token };
      }
      return { success: false, message: "Register gagal" };
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete api.defaults.headers.common["Authorization"];
    window.location.href = "/";
  },

  getToken: () => localStorage.getItem("token"),

  getUser: () => {
    const userStr = localStorage.getItem("user");
    if (!userStr || userStr === "undefined") return null;

    try {
      return JSON.parse(userStr);
    } catch (error) {
      localStorage.removeItem("user");
      return null;
    }
  },

  init: () => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    let user = null;

    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    if (userStr && userStr !== "undefined") {
      try {
        user = JSON.parse(userStr);
      } catch (e) {
        localStorage.removeItem("user");
      }
    }

    return { token, user };
  },

  saveUser: (user, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  },
};

export default AuthService;
