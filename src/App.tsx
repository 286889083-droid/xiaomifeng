/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { auth, signIn, signOut } from "./firebase";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { OCRPage } from "./components/OCRPage";
import { HistoryPage } from "./components/HistoryPage";
import { LogIn, LogOut, Camera, BookOpen, User as UserIcon } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ocr");

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user: any) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-app">
        <div className="animate-pulse text-text-secondary">加载中...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg-app font-sans text-text-main">
      <header className="sticky top-0 z-10 h-16 border-b border-border-main bg-white px-6">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 8h-1V3H6v5H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zM8 5h8v3H8V5zm8 14H8v-4h8v4zm2-4v-2H6v2H4v-4c0-.55.45-1 1-1h14c.55 0 1 .45 1 1v4h-2z" />
              <circle cx="18" cy="11.5" r="1" />
            </svg>
            <span className="text-xl font-semibold">错题举一反三打印机</span>
          </div>

          {user && (
            <nav className="flex h-full gap-8">
              <button
                onClick={() => setActiveTab("ocr")}
                className={`flex h-full items-center border-b-3 px-1 text-sm font-medium transition-all ${
                  activeTab === "ocr" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-main"
                }`}
              >
                错题识别
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className={`flex h-full items-center border-b-3 px-1 text-sm font-medium transition-all ${
                  activeTab === "history" ? "border-primary text-primary" : "border-transparent text-text-secondary hover:text-text-main"
                }`}
              >
                错题本
              </button>
            </nav>
          )}

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-text-secondary">{user.displayName}</span>
                <img src={user.photoURL || "https://picsum.photos/seed/user/32/32"} alt="User" className="h-8 w-8 rounded-full border border-border-main" />
                <Button variant="ghost" size="icon" onClick={signOut} className="text-text-secondary hover:text-primary">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button onClick={signIn} className="bg-primary hover:bg-blue-700">
                <LogIn className="mr-2 h-4 w-4" />
                登录
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-6">
        {!user ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-8 rounded-2xl bg-primary-light p-8 text-primary">
              <BookOpen className="h-16 w-16" />
            </div>
            <h2 className="mb-4 text-2xl font-bold">专业错题学习工具</h2>
            <p className="mb-10 max-w-md text-text-secondary">
              拍照识别错题，基于知识点智能生成举一反三题目，并提供历史错题本与PDF打印功能。
            </p>
            <Button onClick={signIn} size="lg" className="bg-primary px-10 hover:bg-blue-700">
              立即登录开始使用
            </Button>
          </div>
        ) : (
          <div className="h-full">
            {activeTab === "ocr" ? <OCRPage user={user} /> : <HistoryPage user={user} />}
          </div>
        )}
      </main>
      <Toaster position="top-center" />
    </div>
  );
}

