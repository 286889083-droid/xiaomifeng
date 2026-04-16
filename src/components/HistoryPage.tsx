import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Printer, ChevronRight, Loader2, BookX, ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import ReactMarkdown from "react-markdown";

interface QuestionRecord {
  id: string;
  originalText: string;
  knowledgePoint: string;
  generatedQuestions: any[];
  createdAt: any;
  imageUrl?: string;
}

export function HistoryPage({ user }: { user: any }) {
  const [records, setRecords] = useState<QuestionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [printing, setPrinting] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<QuestionRecord | null>(null);

  useEffect(() => {
    if (!user) return;
    const loadLocalData = () => {
      const localData = JSON.parse(localStorage.getItem(`history_${user.uid}`) || "[]");
      // Sort by date desc
      const sortedData = localData.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setRecords(sortedData);
      setLoading(false);
    };

    loadLocalData();
  }, [user]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === records.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(records.map((r) => r.id));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const localData = JSON.parse(localStorage.getItem(`history_${user.uid}`) || "[]");
      const newData = localData.filter((r: any) => r.id !== id);
      localStorage.setItem(`history_${user.uid}`, JSON.stringify(newData));
      setRecords(newData);
      toast.success("已删除");
    } catch (error) {
      console.error(error);
      toast.error("删除失败");
    }
  };

  const generatePDF = async () => {
    if (selectedIds.length === 0) return;
    setPrinting(true);
    try {
      const doc = new jsPDF("p", "mm", "a4");
      const selectedRecords = records.filter((r) => selectedIds.includes(r.id));

      for (let i = 0; i < selectedRecords.length; i++) {
        const record = selectedRecords[i];
        if (i > 0) doc.addPage();

        const container = document.createElement("div");
        container.style.width = "800px";
        container.style.padding = "40px";
        container.style.background = "white";
        container.className = "font-sans";
        container.innerHTML = `
          <div style="border-bottom: 2px solid #1a73e8; padding-bottom: 10px; margin-bottom: 20px;">
            <h1 style="color: #1a73e8; font-size: 24px; margin: 0;">错题练习卷 - ${record.knowledgePoint}</h1>
            <p style="color: #5f6368; font-size: 12px; margin-top: 5px;">生成时间: ${new Date(record.createdAt).toLocaleString()}</p>
          </div>
          <div style="margin-bottom: 30px;">
            <h2 style="font-size: 18px; color: #202124; border-left: 4px solid #1a73e8; padding-left: 10px; margin-bottom: 15px;">一、原题回顾</h2>
            <div style="font-size: 16px; line-height: 1.6; color: #202124; background: #f8f9fa; padding: 15px; border-radius: 8px;">
              ${record.originalText}
            </div>
          </div>
          <div>
            <h2 style="font-size: 18px; color: #202124; border-left: 4px solid #f29900; padding-left: 10px; margin-bottom: 15px;">二、举一反三变式练习</h2>
            ${record.generatedQuestions.map((q, idx) => `
              <div style="margin-bottom: 25px; border: 1px solid #dadce0; border-radius: 8px; padding: 15px;">
                <div style="font-weight: bold; color: #5f6368; font-size: 14px; margin-bottom: 10px;">题目 ${idx + 1}</div>
                <div style="font-size: 16px; line-height: 1.6; margin-bottom: 15px;">${q.question}</div>
                <div style="background: #e6f4ea; padding: 10px; border-radius: 4px; font-size: 14px; color: #1e8e3e; margin-bottom: 10px;">
                  <strong>正确答案：</strong> ${q.answer}
                </div>
                <div style="background: #fef7e0; padding: 10px; border-radius: 4px; font-size: 14px; color: #f29900;">
                  <strong>易错分析：</strong> ${q.analysis}
                </div>
              </div>
            `).join("")}
          </div>
        `;

        document.body.appendChild(container);
        const canvas = await html2canvas(container, { scale: 2 });
        const imgData = canvas.toDataURL("image/png");
        const imgWidth = 210;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        doc.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
        document.body.removeChild(container);
      }

      doc.save(`错题练习_${new Date().toLocaleDateString()}.pdf`);
      toast.success("PDF 已生成并下载");
    } catch (error) {
      console.error(error);
      toast.error("生成 PDF 失败");
    } finally {
      setPrinting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-text-secondary">加载错题本...</p>
      </div>
    );
  }

  if (viewingRecord) {
    return (
      <div className="animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="mb-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => setViewingRecord(null)} className="text-text-secondary hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回错题本
          </Button>
          <div className="rounded-full bg-warning-light px-4 py-1 text-xs font-bold text-accent">
            {viewingRecord.knowledgePoint}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
          <div className="rounded-xl border border-border-main bg-white p-5 shadow-sm">
            <h3 className="mb-4 text-sm font-bold text-text-secondary uppercase tracking-wider">原题回顾</h3>
            {viewingRecord.imageUrl && (
              <img src={viewingRecord.imageUrl} alt="Original" className="mb-4 w-full rounded-lg border border-border-main" />
            )}
            <div className="rounded-lg bg-primary-light p-4 text-sm leading-relaxed text-text-main">
              {viewingRecord.originalText}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="px-1 text-sm font-bold text-text-secondary uppercase tracking-wider">举一反三变式</h3>
            {viewingRecord.generatedQuestions.map((q, i) => (
              <Card key={i} className="border-border-main shadow-sm">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <div className="text-[15px] leading-relaxed text-text-main">{q.question}</div>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-3 text-xs">
                    <div className="mb-1 font-bold text-emerald-700">【正确答案】</div>
                    <div className="text-emerald-800">{q.answer}</div>
                  </div>
                  <div className="rounded-lg bg-warning-light p-3 text-xs">
                    <div className="mb-1 font-bold text-accent">【易错点解析】</div>
                    <div className="prose prose-slate prose-xs text-text-main">
                      <ReactMarkdown>{q.analysis}</ReactMarkdown>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-6 rounded-full bg-slate-100 p-8 text-slate-300">
          <BookX className="h-16 w-16" />
        </div>
        <h3 className="text-xl font-bold text-text-main">暂无错题记录</h3>
        <p className="mt-2 text-text-secondary">快去拍照识别你的第一道错题吧！</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-border-main pb-4">
        <div className="flex items-center gap-3">
          <Checkbox id="select-all" checked={selectedIds.length === records.length} onCheckedChange={selectAll} className="border-border-main data-[state=checked]:bg-primary" />
          <label htmlFor="select-all" className="text-sm font-semibold text-text-secondary">
            全选 ({selectedIds.length}/{records.length})
          </label>
        </div>
        <Button
          onClick={generatePDF}
          disabled={printing || selectedIds.length === 0}
          className="bg-primary hover:bg-blue-700"
        >
          {printing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Printer className="mr-2 h-4 w-4" />}
          导出 PDF
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {records.map((record) => (
          <Card key={record.id} className="group relative border-border-main shadow-sm transition-all hover:shadow-md">
            <div className="absolute left-3 top-4 z-10">
              <Checkbox checked={selectedIds.includes(record.id)} onCheckedChange={() => toggleSelect(record.id)} className="border-border-main data-[state=checked]:bg-primary" />
            </div>
            <CardHeader className="pl-10 pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="line-clamp-1 text-sm font-bold text-primary">
                  {record.knowledgePoint}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => { e.stopPropagation(); handleDelete(record.id); }}
                  className="h-7 w-7 text-slate-300 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="text-[10px] text-text-secondary">
                {new Date(record.createdAt).toLocaleDateString()}
              </div>
            </CardHeader>
            <CardContent className="pl-10">
              <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
                {record.originalText}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                  3 个变式题
                </span>
                <Button variant="ghost" size="sm" onClick={() => setViewingRecord(record)} className="h-8 text-xs text-primary hover:bg-primary-light">
                  查看详情
                  <ChevronRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
