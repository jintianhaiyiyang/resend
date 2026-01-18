'use client';

import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      to: formData.get('to'),
      subject: formData.get('subject'),
      htmlContent: formData.get('htmlContent'),
    };

    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      // 修复图1的关键：始终确保渲染的是 string 而不是 object
      if (!res.ok || result.error) {
        const errorMsg = result.error?.message || '发送失败，请检查配置';
        setStatus({ type: 'error', msg: typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg) });
      } else {
        setStatus({ type: 'success', msg: `发送成功！ID: ${result.data.id}` });
        (e.target as HTMLFormElement).reset();
      }
    } catch (err) {
      setStatus({ type: 'error', msg: '网络请求失败，请检查后端运行状态' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">Resend 邮件发送器</h1>
        <p className="text-sm text-gray-500 text-center mb-8">Next.js + Node.js 安全版</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">收件人</label>
            <input name="to" type="email" required placeholder="your-email@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition" />
            <p className="text-[10px] text-amber-600 mt-1">⚠️ 沙盒模式：只能发送给你自己注册 Resend 的邮箱</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">主题</label>
            <input name="subject" type="text" required placeholder="输入邮件主题"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">HTML 正文</label>
            <textarea name="htmlContent" required rows={4} placeholder="<h1>Hello!</h1>"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" />
          </div>

          <button type="submit" disabled={loading}
            className={`w-full py-3 rounded-lg text-white font-semibold transition ${
              loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'
            }`}>
            {loading ? '正在处理...' : '发送邮件'}
          </button>
        </form>

        {status && (
          <div className={`mt-6 p-4 rounded-lg text-sm border ${
            status.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            {status.msg}
          </div>
        )}
      </div>
    </main>
  );
}