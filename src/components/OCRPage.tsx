import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { analyzeWrongQuestion, AnalysisResult } from "../services/geminiService";
import { Camera, Upload, Loader2, CheckCircle2, RefreshCcw, Save, BookOpen } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

export function OCRPage({ user }: { user: any }) {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setAnalyzing(true);
    try {
      const data = await analyzeWrongQuestion(image);
      setResult(data);
      toast.success("识别成功！");
    } catch (error) {
      console.error(error);
      toast.error("分析失败，请重试");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!result || !user) return;
    setSaving(true);
    try {
      const history = JSON.parse(localStorage.getItem(`history_${user.uid}`) || "[]");
      history.push({
        id: Date.now().toString(),
        imageUrl: image,
        originalText: result.originalText,
        knowledgePoint: result.knowledgePoint,
        generatedQuestions: result.generatedQuestions,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem(`history_${user.uid}`, JSON.stringify(history));
      toast.success("已保存到本地错题本");
      setImage(null);
      setResult(null);
    } catch (error) {
      console.error(error);
      toast.error("保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
      {/* Left Panel: Source & OCR */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-border-main bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-border-main bg-slate-50 px-5 py-4">
          <h2 className="text-base font-semibold">识别结果确认</h2>
          {analyzing && <span className="rounded bg-primary-light px-2 py-0.5 text-[10px] font-medium text-primary">正在识别...</span>}
          {result && <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">识别成功</span>}
        </div>
        
        <div className="flex-1 overflow-y-auto p-5">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="group relative mb-4 flex aspect-video cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border-main bg-slate-50 transition-all hover:bg-slate-100"
          >
            {image ? (
              <img src={image} alt="Uploaded" className="h-full w-full object-contain" />
            ) : (
              <>
                <Camera className="mb-2 h-8 w-8 text-text-secondary group-hover:text-primary" />
                <p className="text-xs text-text-secondary">点击拍照或上传图片</p>
              </>
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
              <Upload className="h-6 w-6 text-white" />
            </div>
          </div>
          <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />

          {result ? (
            <div className="space-y-4">
              <div>
                <div className="mb-2 inline-block rounded-full bg-warning-light px-3 py-1 text-[11px] font-bold text-accent">
                  {result.knowledgePoint}
                </div>
                <div className="rounded-lg bg-primary-light p-4 text-sm leading-relaxed text-text-main">
                  <div className="mb-2 text-[10px] font-bold text-primary uppercase tracking-wider">[原题文本]</div>
                  {result.originalText}
                </div>
              </div>
              <Button variant="outline" className="w-full border-dashed text-text-secondary" onClick={() => fileInputRef.current?.click()}>
                点击修正题目内容
              </Button>
            </div>
          ) : (
            image && (
              <Button onClick={handleAnalyze} disabled={analyzing} className="w-full bg-primary hover:bg-blue-700">
                {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
                开始识别并生成题目
              </Button>
            )
          )}
        </div>
      </div>

      {/* Right Panel: Generated Content */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-border-main bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-border-main bg-slate-50 px-5 py-4">
          <h2 className="text-base font-semibold">智能举一反三 (3道相似题)</h2>
          {result && (
            <Button variant="outline" size="sm" onClick={handleAnalyze} className="h-8 border-primary text-primary hover:bg-primary-light">
              重新生成
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!result ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-slate-100 p-6 text-slate-300">
                <BookOpen className="h-12 w-12" />
              </div>
              <p className="text-sm text-text-secondary">左侧上传错题后，AI 将在此生成变式练习</p>
            </div>
          ) : (
            <div className="space-y-6">
              {result.generatedQuestions.map((q, i) => (
                <div key={i} className="rounded-lg border border-border-main p-5 transition-shadow hover:shadow-sm">
                  <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-text-secondary">
                    <span>变式 {i + 1}: {i === 0 ? "梯度提升" : i === 1 ? "参数变形" : "综合应用"}</span>
                    <span>难度: {"★".repeat(3 + i)}</span>
                  </div>
                  <div className="mb-4 text-[15px] leading-relaxed text-text-main">
                    {q.question}
                  </div>
                  <div className="mb-3 rounded border-l-3 border-emerald-500 bg-emerald-50 p-3 text-xs text-emerald-800">
                    <strong className="text-emerald-700">正确答案：</strong> {q.answer}
                  </div>
                  <div className="rounded border-l-3 border-accent bg-slate-50 p-3 text-xs text-text-secondary">
                    <strong className="text-accent">易错分析：</strong>
                    <div className="prose prose-slate prose-xs mt-1">
                      <ReactMarkdown>{q.analysis}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {result && (
          <div className="flex items-center justify-between border-t border-border-main bg-white px-6 py-4">
            <div className="text-xs text-text-secondary">
              已生成 3 个变式题目，排版已自动优化
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => { setImage(null); setResult(null); }}>
                取消
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-primary hover:bg-blue-700">
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                保存到错题本
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
