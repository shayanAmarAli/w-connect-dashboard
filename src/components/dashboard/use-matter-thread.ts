"use client";

import { useEffect, useRef, useState } from "react";
import type { MatterMessage } from "@/lib/api/matters";
import { loadMessages, sendMessage } from "./matter-actions";

const POLL_MS = 5000;

// A matter's live thread for both inboxes: starts from the server-rendered messages, polls every 5 s while the tab is
// visible (no websockets; the contract's cadence), and sends. Replies that arrive after the matter changed, or out of
// order, are dropped so a slow poll can't overwrite newer messages. Mount with key={matterId} to reset per matter.
// Server Actions run one at a time, so a poll is skipped while the previous one (or a send) is still running: otherwise
// a slow API queues polls and a sent message waits behind them.
export function useMatterThread(matterId: string, initial: MatterMessage[]) {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0); // number of the newest request whose reply may still be applied
  const busy = useRef(false); // a poll or a send is in flight

  useEffect(() => {
    let live = true;
    const poll = async () => {
      if (document.visibilityState !== "visible" || busy.current) return;
      busy.current = true;
      const n = ++latest.current;
      try {
        const res = await loadMessages(matterId);
        if (live && n === latest.current && "messages" in res) setMessages(res.messages);
      } catch {
        // Offline or the request failed: keep what's shown and try again on the next tick.
      } finally {
        busy.current = false;
      }
    };
    const timer = setInterval(poll, POLL_MS);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [matterId]);

  async function send() {
    if (!draft.trim() || sending) return;
    setSending(true);
    setError(null);
    busy.current = true;
    latest.current++; // a poll already in flight predates this message
    try {
      const res = await sendMessage(matterId, draft);
      if ("error" in res) return setError(res.error);
      setDraft("");
      setMessages((ms) => (ms.some((m) => m.id === res.message.id) ? ms : [...ms, res.message]));
    } catch {
      setError("Your message wasn't sent. Check your connection and try again.");
    } finally {
      setSending(false);
      busy.current = false;
    }
  }

  return { messages, draft, setDraft, send, sending, error };
}
