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
    <div className="mx-auto w-full space-y-8 px-4 py-8 sm:px-8 lg:px-14 lg:py-12 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E6EC] pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#056CB8]">
            Intelligent Assistant
          </p>
          <h1 className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-[#010101]">
            <Sparkles className="h-6 w-6 text-[#F0483E]" />
            RoadConnect AI
          </h1>
          <p className="mt-1 text-sm text-[#5C626E]">
            Ask in plain English — recommendations are grounded in verified RoadConnect listings.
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
      <div className="flex min-h-[420px] flex-col justify-between space-y-4 rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-zoho-card">
        <div className="max-h-[540px] space-y-4 overflow-y-auto pr-1">
          {turns.length === 0 ? (
            <div className="space-y-5 py-10 text-center">
              <p className="text-sm font-medium text-[#5C626E]">
                Try one of these questions to get started:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] px-4 py-2 text-xs font-medium text-[#010101] transition hover:border-[#056CB8] hover:bg-[#E0EDFD]/60"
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
                      ? 'bg-[#1F1F1F] text-[#E7FE54]'
                      : 'border border-[#E3E3E3] bg-[#F6F8EA] text-[#171717]'
                  }`}
                >
                  {turn.content}
                </div>

                {turn.disclaimer && (
                  <p className="mt-1 text-[11px] text-[#5C626E]">{turn.disclaimer}</p>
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
            <div className="animate-pulse text-xs font-medium text-[#5C626E]">
              RoadConnect AI is searching nearby verified providers...
            </div>
          )}

          {error && (
            <div className="rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3 text-xs text-[#E42527]">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2 border-t border-[#E3E6EC] pt-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your travel need or vehicle problem..."
            className="flex-1 rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-4 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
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
