import React, { useEffect, useState } from 'react';

type Weather = {
  temp?: number;
  humidity?: number;
  wind?: number;
  description?: string;
};

function TrialRow({ trial }: { trial: { id: number; params: string; status: string; score?: number } }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center text-xs font-semibold text-muted-foreground">T{trial.id}</div>
        <div className="flex flex-col">
          <div className="font-medium">{trial.params}</div>
          <div className="text-xs text-muted-foreground">{trial.status}</div>
        </div>
      </div>
      <div className="font-mono text-sm">{trial.score !== undefined ? `${(trial.score * 100).toFixed(1)}%` : '—'}</div>
    </div>
  );
}

export default function TrainingAnimation({
  weather,
  onComplete,
}: {
  weather?: Weather | null;
  onComplete?: (metrics: { accuracy: number; auc?: number }) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('Initializing');
  const [trials, setTrials] = useState<Array<{ id: number; params: string; status: string; score?: number }>>([]);

  useEffect(() => {
    let mounted = true;

    const humidity = weather?.humidity ?? 50;
    const duration = Math.max(4000, 12000 - Math.floor(humidity) * 40);
    const steps = 80;
    let i = 0;

    // seed some trial candidates
    const seed = Array.from({ length: 6 }).map((_, idx) => ({
      id: idx + 1,
      params: `lr=${(0.01 + Math.random() * 0.2).toFixed(3)}, n=${50 + Math.round(Math.random() * 450)}`,
      status: 'queued',
    }));
    setTrials(seed);

    const interval = setInterval(() => {
      if (!mounted) return;
      i += 1;
      const pct = Math.min(100, Math.round((i / steps) * 100));
      setProgress(pct);

      // phases with trial/error feel
      if (pct < 20) setPhase('Loading dataset');
      else if (pct < 45) setPhase('Preparing features');
      else if (pct < 75) setPhase('Hyperparameter search');
      else setPhase('Final evaluation');

      // occasionally run a trial
      if (Math.random() > 0.7 && trials.length > 0) {
        setTrials((prev) => {
          const copy = prev.slice();
          const idx = Math.floor(Math.random() * copy.length);
          const t = copy[idx];
          const status = Math.random() > 0.5 ? 'running' : 'failed';
          const score = status === 'running' || status === 'failed' ? undefined : undefined;
          copy[idx] = { ...t, status };
          return copy;
        });
      }

      // simulate finishing trials towards the end
      if (pct > 60 && Math.random() > 0.6) {
        setTrials((prev) => prev.map((t) => ({ ...t, status: 'complete', score: 0.6 + Math.random() * 0.25 })));
      }

      if (i >= steps) {
        clearInterval(interval);
        const finalAccuracy = Math.round((0.7 + Math.random() * 0.15) * 10000) / 10000;
        if (onComplete) onComplete({ accuracy: finalAccuracy, auc: Math.min(1, finalAccuracy + 0.05) });
        setTrials((prev) => prev.map((t) => ({ ...t, status: 'complete', score: 0.6 + Math.random() * 0.25 })));
      }
    }, duration / steps);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weather]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Training (live demo)</h3>
          <p className="text-sm text-muted-foreground">Trial-and-error hyperparameter search visualization</p>
        </div>
        <div className="text-sm text-muted-foreground">Phase: {phase}</div>
      </div>

      <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
        <div
          className="h-3 bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">Progress</div>
          <div className="text-2xl font-bold">{progress}%</div>
        </div>
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">Weather influence</div>
          <div className="text-sm">
            {weather ? (
              <>
                <strong>{Math.round((weather.temp ?? 0) * 10) / 10}°C</strong>, {Math.round((weather.humidity ?? 0))}% humidity
              </>
            ) : (
              <span className="text-muted-foreground">No weather selected</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {trials.map((t) => (
          <div key={t.id} className="rounded p-3 bg-background border">
            <TrialRow trial={t} />
          </div>
        ))}
      </div>
    </div>
  );
}
