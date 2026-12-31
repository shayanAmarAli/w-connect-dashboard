"use client";

import { useEffect, useRef, useState } from "react";
import type { MatterMessage } from "@/lib/api/matters";
import { loadMessages, sendMessage } from "./matter-actions";

const POLL_MS = 5000;

// A matter's live thread for both inboxes: starts from the server-rendered messages, polls every 5 s while the tab is
// visible (no websockets; the contract's cadence), and sends. Replies that arrive after the matter changed, or out of
// order, are dropped so a slow poll can't overwrite newer messages. Mount with key={matterId} to reset per matter.
export function useMatterThread(matterId: string, initial: MatterMessage[]) {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0); // number of the newest request whose reply may still be applied

  useEffect(() => {
    let live = true;
    const poll = async () => {
      if (document.visibilityState !== "visible") return;
      const n = ++latest.current;
      const res = await loadMessages(matterId);
      if (live && n === latest.current && "messages" in res) setMessages(res.messages);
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
    latest.current++; // a poll already in flight predates this message
    const res = await sendMessage(matterId, draft);
    setSending(false);
    if ("error" in res) return setError(res.error);
    setDraft("");
    setMessages((ms) => (ms.some((m) => m.id === res.message.id) ? ms : [...ms, res.message]));
  }

  return { messages, draft, setDraft, send, sending, error };
}
