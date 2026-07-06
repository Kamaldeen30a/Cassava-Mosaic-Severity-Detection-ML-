"use client";

import { useState } from 'react';
import { predictDisease } from '@/lib/api';

type Result = {
  success?: boolean;
  grade?: string;
  severity_index?: number;
  confidence?: number;
  recommendation?: string;
};

export default function Home() {
  const [result, setResult] = useState<Result | null>(null);
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsLoading(true);
    setError('');

    try {
      const data = await predictDisease(file);
      setResult(data);
    } catch {
      setError('Prediction failed. Check that the FastAPI backend is running on port 8000.');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-6 py-10 text-slate-900 sm:px-8 lg:px-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <section className="overflow-hidden rounded-[2rem] border border-white/60 bg-white/80 shadow-soft backdrop-blur-xl">
          <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="relative p-8 sm:p-10 lg:p-14">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-900">
                Cassava Health Diagnostic
              </div>
              <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Minimalist disease screening for field-ready decisions.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                Upload a cassava leaf image to generate a fast triage result and a severity-aware recommendation from your local FastAPI model.
              </p>

              <div className="mt-10 rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center transition hover:border-emerald-300 hover:shadow-sm">
                  <div className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-900">
                    {isLoading ? 'Analyzing image...' : 'Upload image'}
                  </div>
                  <div>
                    <p className="text-lg font-medium text-slate-900">Drop a leaf image or click to browse</p>
                    <p className="mt-1 text-sm text-slate-500">PNG, JPG, and JPEG files are supported.</p>
                  </div>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                {fileName ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Selected file: <span className="font-medium text-slate-800">{fileName}</span>
                  </p>
                ) : null}
                {error ? <p className="mt-4 text-sm font-medium text-rose-600">{error}</p> : null}
              </div>
            </div>

            <aside className="border-t border-slate-200 bg-slate-50/80 p-8 sm:p-10 lg:border-l lg:border-t-0 lg:p-14">
              <div className="flex h-full flex-col justify-between gap-8">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                    Live inference
                  </p>
                  <div className="mt-4 rounded-3xl bg-slate-950 p-6 text-white shadow-xl">
                    <p className="text-sm text-slate-300">Backend bridge</p>
                    <p className="mt-2 text-2xl font-semibold">FastAPI at 127.0.0.1:8000</p>
                    <p className="mt-4 text-sm leading-6 text-slate-300">
                      The UI talks to a single prediction endpoint, so you can move the backend to cloud infrastructure by changing one constant in <span className="font-medium text-white">lib/api.ts</span>.
                    </p>
                  </div>
                </div>

                {result ? (
                  <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-800">
                      Diagnosis
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold text-slate-950">{result.grade}</h2>
                    <dl className="mt-5 grid gap-3 text-sm text-slate-600">
                      <div className="flex items-center justify-between gap-4">
                        <dt>Severity index</dt>
                        <dd className="font-medium text-slate-900">{result.severity_index}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <dt>Confidence</dt>
                        <dd className="font-medium text-slate-900">
                          {typeof result.confidence === 'number'
                            ? `${(result.confidence * 100).toFixed(1)}%`
                            : 'N/A'}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-5 text-sm leading-6 text-slate-600">
                      {result.recommendation}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600 shadow-sm">
                    Your diagnosis will appear here after upload. The layout is intentionally restrained so the result reads like a defense-ready dashboard rather than a demo form.
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
