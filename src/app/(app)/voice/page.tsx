"use client";

import { useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function VoiceAssistantPage() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const toggleListen = () => {
    setError(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setError("Web Speech API is not supported in this browser. Type or use /ai instead.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      setTranscript((prev) => (prev ? `${prev}\n${text}` : text));
    };
    rec.onerror = (e) => {
      setError(`Microphone error: ${e.error}`);
      setListening(false);
    };
    rec.onend = () => setListening(false);

    setListening(true);
    rec.start();
  };

  const speakTranscript = () => {
    if (!transcript.trim() || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const utterance = new SpeechSynthesisUtterance(transcript);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Voice-Enabled AI Assistant</h1>
        <p className="text-sm text-muted-foreground">
          Push-to-talk speech-to-text and text-to-speech with explicit microphone permission.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-warning/40 bg-warning/10 px-4 py-2.5 text-sm">
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Voice Transcript</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={listening ? "destructive" : "default"}
              size="sm"
              onClick={toggleListen}
              className="gap-1.5"
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {listening ? "Listening..." : "Push to Talk"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={speakTranscript}
              disabled={!transcript.trim()}
              className="gap-1.5"
            >
              <Volume2 className="h-4 w-4" />
              Read Aloud
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your speech transcript will appear here..."
            className="min-h-[200px] w-full rounded-lg border border-border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </CardContent>
      </Card>
    </div>
  );
}
