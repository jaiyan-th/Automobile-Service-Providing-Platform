import { Plus, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LocationPicker } from '@/components/common/LocationPicker';
import { ProviderCard } from '@/components/common/ProviderCard';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { ProviderCard as ProviderCardType } from '@/types/api';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
  providers?: ProviderCardType[];
  disclaimer?: string;
}

const SUGGESTED_PROMPTS = [
  'Find a mechanic near me for a tyre puncture.',
  'I need a 7-seater car for a family trip.',
  'My car is not starting. What should I do?',
  'My vehicle cannot be repaired today. Help me continue my journey.',
];

export function AIAssistantPage() {
  const { i18n } = useTranslation();
  const { latitude, longitude } = useLocationStore();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setTurns((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiClient.post('/ai/chat', {
        message: trimmed,
        conversation_id: conversationId,
        latitude,
        longitude,
        language: i18n.language === 'ta' ? 'ta' : 'en',
      });
      setConversationId(res.data.conversation_id);
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.data.reply,
          providers: res.data.recommended_providers || [],
          disclaimer: res.data.disclaimer,
        },
      ]);
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || 'Unable to reach RoadConnect AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-brand-navy">
            <Sparkles className="h-6 w-6 text-brand-teal" />
            RoadConnect AI
          </h1>
          <p className="text-sm text-brand-muted">
            Ask in plain English or Tamil — recommendations are grounded in verified RoadConnect
            listings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <LocationPicker />
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setConversationId(null);
              setTurns([]);
              setError(null);
            }}
          >
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>
      </div>

      {/* Chat Window */}
      <div className="rounded-3xl border border-brand-border bg-white p-5 shadow-sm space-y-4 min-h-[420px] flex flex-col justify-between">
        <div className="space-y-4 overflow-y-auto max-h-[540px] pr-1">
          {turns.length === 0 ? (
            <div className="py-10 text-center space-y-5">
              <p className="text-sm font-medium text-brand-muted">
                Try one of these questions to get started:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-brand-border bg-slate-50 px-4 py-2 text-xs font-medium text-brand-text hover:border-brand-blue hover:bg-blue-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            turns.map((turn, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                    turn.role === 'user'
                      ? 'bg-brand-blue text-white'
                      : 'bg-slate-100 text-brand-text'
                  }`}
                >
                  {turn.content}
                </div>

                {turn.disclaimer && (
                  <p className="mt-1 text-[11px] text-brand-muted">{turn.disclaimer}</p>
                )}

                {turn.providers && turn.providers.length > 0 && (
                  <div className="mt-3 grid w-full gap-3 md:grid-cols-2">
                    {turn.providers.slice(0, 4).map((p) => (
                      <ProviderCard key={p.id} provider={p} />
                    ))}
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="text-xs font-medium text-brand-muted animate-pulse">
              RoadConnect AI is searching nearby verified providers...
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2 border-t border-slate-100 pt-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your travel need or vehicle problem..."
            className="flex-1 rounded-xl border border-brand-border bg-slate-50 px-4 py-2.5 text-sm focus:border-brand-blue focus:bg-white focus:outline-none"
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
