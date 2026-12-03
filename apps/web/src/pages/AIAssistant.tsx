import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { BrandakSlot } from '../components/brand/BrandakSlot';
import { cn } from '../lib/cn';

type Message = {
  role: 'user' | 'assistant';
  text: string;
  links?: { id: string; title: string }[];
};

const SUGGESTIONS = ['Quelle innovation est la plus populaire ?', 'Parle-moi de la fusion', 'Les années 2030', 'Salle Espace'];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Bonjour ! Pose-moi une question sur les innovations du Museum 2046.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;

    setMessages((current) => [...current, { role: 'user', text }]);
    setPrompt('');
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      if (!response.ok) throw new Error('Assistant indisponible');

      const data = await response.json() as { answer?: string; message?: string; exhibits?: { id: string; title: string }[] };
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: data.answer ?? data.message ?? 'Je n’ai pas reçu de réponse.',
          links: data.exhibits,
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: error instanceof Error ? error.message : 'Une erreur est survenue.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // sans ça, le formulaire recharge la page et la conversation est perdue
    void ask(prompt);
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col px-6 py-12">
      <div className="flex items-center gap-6">
        <BrandakSlot name="assistant" className="h-24 w-24 shrink-0 rounded-3xl bg-white shadow-soft" eager />
        <div>
          <p className="eyebrow">Guide du musée</p>
          <h1 className="mt-2 text-4xl font-extrabold">Assistant</h1>
          <p className="mt-1 text-sm text-muted">Répond uniquement à partir des fiches du musée : pas d'invention.</p>
        </div>
      </div>

      <section className="mt-10 flex-1 space-y-4" aria-live="polite" aria-label="Conversation">
        {messages.map((message, index) => (
          <div
            key={index}
            className={cn(
              'max-w-[85%] whitespace-pre-line rounded-3xl px-5 py-4',
              message.role === 'user' ? 'ml-auto rounded-br-md bg-navy text-white' : 'card rounded-bl-md',
            )}
          >
            {message.text}
            {message.links && message.links.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {message.links.map((l) => (
                  <Link key={l.id} to={`/exhibit/${l.id}`} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue hover:bg-blue hover:text-white">
                    {l.title} →
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && <p className="text-muted">Réflexion en cours…</p>}
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => void ask(s)} disabled={loading}
            className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-navy/40">
            {s}
          </button>
        ))}
      </div>

      <form onSubmit={sendMessage} className="mt-4 flex gap-3">
        <label htmlFor="assistant-input" className="sr-only">Ta question</label>
        <input
          id="assistant-input"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Posez une question…"
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-5 py-3 shadow-soft outline-none focus:border-navy"
          disabled={loading}
          maxLength={500}
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          <Send className="h-4 w-4" aria-hidden="true" />Envoyer
        </button>
      </form>
    </main>
  );
}
