import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_POLL } from '../constants/defaults';
import { PublicRadioState } from '../types/radio';

const LISTENER_NAME_KEY = 'okeysin_listener_name_v1';

const INITIAL_PUBLIC_STATE: PublicRadioState = {
  stationName: 'Okeysin.com Radyo DJ',
  isPlaying: false,
  isAnnouncing: false,
  currentTrack: null,
  queue: [],
  activeAnonsText: 'Radyo DJ Botu aktif, isteklerinizi bekliyoruz.',
  activeQuiz: null,
  poll: DEFAULT_POLL,
  publicLogs: [],
  updatedAt: '',
};

export function usePublicRadioStream() {
  const [state, setState] = useState<PublicRadioState>(INITIAL_PUBLIC_STATE);
  const [connected, setConnected] = useState(false);
  const [listenerName, setListenerNameState] = useState<string>(() => {
    try {
      return localStorage.getItem(LISTENER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const setListenerName = useCallback((name: string) => {
    setListenerNameState(name);
    try {
      localStorage.setItem(LISTENER_NAME_KEY, name);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetch('/api/public/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setState((prev) => ({
            ...prev,
            ...data,
            poll: data.poll || prev.poll,
            queue: Array.isArray(data.queue) ? data.queue : [],
            publicLogs: Array.isArray(data.publicLogs) ? data.publicLogs : [],
          }));
        }
      })
      .catch(() => {
        // ignore initial fetch errors
      });

    const es = new EventSource('/api/public/stream');
    es.onopen = () => {
      if (active) setConnected(true);
    };
    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as {
          type?: string;
          state?: Partial<PublicRadioState>;
        };
        if (payload.type === 'state_update' && payload.state && active) {
          setState((prev) => ({
            ...prev,
            ...payload.state,
            poll: payload.state?.poll || prev.poll,
            queue: Array.isArray(payload.state?.queue) ? payload.state.queue : prev.queue,
            publicLogs: Array.isArray(payload.state?.publicLogs)
              ? payload.state.publicLogs
              : prev.publicLogs,
          }));
        }
      } catch {
        // ignore malformed sse payload
      }
    };
    es.onerror = () => {
      if (active) setConnected(false);
    };

    return () => {
      active = false;
      es.close();
      setConnected(false);
    };
  }, []);

  const sendCommand = useCallback(
    async (rawMessage: string, source: string, overrideUser?: string): Promise<boolean> => {
      const cleanedMsg = rawMessage.trim();
      if (!cleanedMsg) return false;
      const actor = (overrideUser ?? listenerName).trim() || 'Misafir';

      setSubmitting(true);
      setFeedback(null);
      try {
        const res = await fetch('/api/public/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user: actor,
            message: cleanedMsg,
            source,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setFeedback({
            type: 'error',
            text: data?.error || 'İstek gönderilemedi.',
          });
          return false;
        }
        setFeedback({
          type: 'ok',
          text:
            data?.notice ||
            'Komut canlı DJ stüdyosuna iletildi. Yanıt aşağıdaki yazılı akışa düşecektir.',
        });
        return true;
      } catch {
        setFeedback({
          type: 'error',
          text: 'Sunucu bağlantısı kurulamadı.',
        });
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [listenerName]
  );

  return {
    state,
    connected,
    listenerName,
    setListenerName,
    submitting,
    feedback,
    sendCommand,
  };
}
