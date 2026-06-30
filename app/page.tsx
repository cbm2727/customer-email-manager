"use client";

import { useState, useEffect, useCallback } from "react";

interface Email {
  _id: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  content: string;
  status: "unread" | "read" | "replied";
  priority: "low" | "medium" | "high";
  createdAt: string;
}

const STATUS_LABELS: Record<string, string> = {
  unread: "未读",
  read: "已读",
  replied: "已回复",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "低",
  medium: "中",
  high: "高",
};

const STATUS_COLORS: Record<string, string> = {
  unread: "bg-blue-100 text-blue-800",
  read: "bg-gray-100 text-gray-700",
  replied: "bg-green-100 text-green-800",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Home() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    subject: "",
    content: "",
    priority: "medium",
  });

  const showNotification = (type: "success" | "error", msg: string) => {
    setNotification({ type, msg });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterStatus !== "all") params.set("status", filterStatus);
    if (searchQuery) params.set("search", searchQuery);
    const res = await fetch(`/api/emails?${params.toString()}`);
    const data = await res.json();
    if (data.success) setEmails(data.data);
    setLoading(false);
  }, [filterStatus, searchQuery]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      showNotification("success", "邮件已添加");
      setForm({ customerName: "", customerEmail: "", subject: "", content: "", priority: "medium" });
      setShowForm(false);
      fetchEmails();
    } else {
      showNotification("error", "添加失败，请重试");
    }
    setSubmitting(false);
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/emails/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (data.success) {
      showNotification("success", "状态已更新");
      if (selectedEmail?._id === id) setSelectedEmail(data.data);
      fetchEmails();
    }
  };

  const deleteEmail = async (id: string) => {
    if (!confirm("确认删除这封邮件吗？")) return;
    const res = await fetch(`/api/emails/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      showNotification("success", "邮件已删除");
      if (selectedEmail?._id === id) setSelectedEmail(null);
      fetchEmails();
    }
  };

  const openEmail = async (email: Email) => {
    setSelectedEmail(email);
    if (email.status === "unread") {
      await updateStatus(email._id, "read");
    }
  };

  const unreadCount = emails.filter((e) => e.status === "unread").length;

  return (
    <div className="flex flex-col h-screen">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
            邮
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">客户邮件管理系统</h1>
            {unreadCount > 0 && (
              <p className="text-xs text-blue-600">{unreadCount} 封未读邮件</p>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + 新建邮件
        </button>
      </header>

      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
            notification.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {notification.msg}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100 space-y-3">
            <input
              type="text"
              placeholder="搜索客户名、邮箱或主题..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <div className="flex gap-1 flex-wrap">
              {["all", "unread", "read", "replied"].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterStatus === s
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {s === "all" ? "全部" : STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
                加载中...
              </div>
            ) : emails.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <p className="text-sm">暂无邮件</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="mt-2 text-blue-600 text-sm hover:underline"
                >
                  添加第一封邮件
                </button>
              </div>
            ) : (
              emails.map((email) => (
                <div
                  key={email._id}
                  onClick={() => openEmail(email)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedEmail?._id === email._id ? "bg-blue-50 border-l-4 border-l-blue-600" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className={`font-medium text-sm ${email.status === "unread" ? "text-gray-900" : "text-gray-600"}`}>
                      {email.customerName}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${PRIORITY_COLORS[email.priority]}`}>
                      {PRIORITY_LABELS[email.priority]}
                    </span>
                  </div>
                  <p className={`text-sm truncate mb-1 ${email.status === "unread" ? "font-semibold text-gray-800" : "text-gray-600"}`}>
                    {email.subject}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[email.status]}`}>
                      {STATUS_LABELS[email.status]}
                    </span>
                    <span className="text-xs text-gray-400">{formatDate(email.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {selectedEmail ? (
            <div className="max-w-3xl mx-auto p-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-start justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900 flex-1 pr-4">
                      {selectedEmail.subject}
                    </h2>
                    <div className="flex gap-2 flex-shrink-0">
                      <span className={`text-xs px-2 py-1 rounded-full ${PRIORITY_COLORS[selectedEmail.priority]}`}>
                        优先级: {PRIORITY_LABELS[selectedEmail.priority]}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[selectedEmail.status]}`}>
                        {STATUS_LABELS[selectedEmail.status]}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium text-gray-700">发件人：</span>{selectedEmail.customerName}</p>
                    <p><span className="font-medium text-gray-700">邮箱：</span>{selectedEmail.customerEmail}</p>
                    <p><span className="font-medium text-gray-700">时间：</span>{formatDate(selectedEmail.createdAt)}</p>
                  </div>
                </div>

                <div className="p-6">
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">{selectedEmail.content}</p>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-3">
                  {selectedEmail.status !== "replied" && (
                    <button
                      onClick={() => updateStatus(selectedEmail._id, "replied")}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      标记为已回复
                    </button>
                  )}
                  {selectedEmail.status === "read" && (
                    <button
                      onClick={() => updateStatus(selectedEmail._id, "unread")}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      标记为未读
                    </button>
                  )}
                  <button
                    onClick={() => deleteEmail(selectedEmail._id)}
                    className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-200"
                  >
                    删除邮件
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <div className="text-6xl mb-4">📧</div>
              <p className="text-lg font-medium">选择一封邮件查看详情</p>
              <p className="text-sm mt-1">或点击右上角「新建邮件」添加</p>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">新建邮件记录</h3>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">客户姓名 *</label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="张三"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">客户邮箱 *</label>
                  <input
                    required
                    type="email"
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="example@email.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">主题 *</label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="邮件主题"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">优先级</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="low">低</option>
                  <option value="medium">中</option>
                  <option value="high">高</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">邮件内容 *</label>
                <textarea
                  required
                  rows={5}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
                  placeholder="邮件正文内容..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  {submitting ? "保存中..." : "保存邮件"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
