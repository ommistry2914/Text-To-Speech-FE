import React, { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { generateSpeechApi } from "@/service/voiceGeneration.service";
import { VOICES, PITCHES, SPEEDS } from "../../data/constants";
import type { Voice, Pitch, Speed } from "../../types/voice.types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Mic,
  Play,
  Download,
  Loader2,
  Volume2,
  AudioLines,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_CHARS = 5000;

const Home: React.FC = () => {
  const [text, setText] = useState<string>(
    "Hello! I can speak English and हिन्दी. Try me!"
  );
  const [selectedVoice, setSelectedVoice] = useState<Voice>(VOICES[0]);
  const [selectedSpeed, setSelectedSpeed] = useState<Speed>(SPEEDS[1]);
  const [selectedPitch, setSelectedPitch] = useState<Pitch>(PITCHES[1]);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const mutation = useMutation({
    mutationFn: generateSpeechApi,
    onSuccess: (data) => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      const url = URL.createObjectURL(data);
      setAudioUrl(url);
    },
    onError: (err: unknown) => {
      console.error("Speech generation failed:", err);
    },
  });

  const handleGenerateSpeech = () => {
    if (!text.trim()) return;
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    mutation.mutate({
      text,
      voice: selectedVoice,
      speed: selectedSpeed,
      pitch: selectedPitch,
    });
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Voice Studio
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-0.5">
              Convert English &amp; Hindi text into natural, high-quality speech
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="text-primary border-primary/30 bg-primary/5 hidden sm:flex items-center gap-1.5 text-xs px-3 py-1"
        >
          <AudioLines className="w-3.5 h-3.5" />
          24kHz Neural TTS
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <Label htmlFor="tts-input" className="text-sm font-semibold">
                Enter your text
              </Label>
              <span className="text-xs text-muted-foreground">
                {wordCount} words · {charCount.toLocaleString()} /{" "}
                {MAX_CHARS.toLocaleString()}
              </span>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                id="tts-input"
                maxLength={MAX_CHARS}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste the text you want to convert to speech..."
                className="min-h-[180px] bg-background border-border text-foreground resize-y text-sm sm:text-base leading-relaxed rounded-xl"
              />

              {/* Voice + Speed + Pitch */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Voice
                  </Label>
                  <Select
                    value={selectedVoice.name}
                    onValueChange={(val) => {
                      const found = VOICES.find((v) => v.name === val);
                      if (found) setSelectedVoice(found);
                    }}
                  >
                    <SelectTrigger className="w-full h-10 rounded-xl">
                      <SelectValue placeholder="Choose voice" />
                    </SelectTrigger>
                    <SelectContent>
                      {VOICES.map((voice) => (
                        <SelectItem key={voice.name} value={voice.name}>
                          {voice.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Speed
                  </Label>
                  <Select
                    value={selectedSpeed.label}
                    onValueChange={(val) => {
                      const found = SPEEDS.find((s) => s.label === val);
                      if (found) setSelectedSpeed(found);
                    }}
                  >
                    <SelectTrigger className="w-full h-10 rounded-xl">
                      <SelectValue placeholder="Speed" />
                    </SelectTrigger>
                    <SelectContent>
                      {SPEEDS.map((speed) => (
                        <SelectItem key={speed.label} value={speed.label}>
                          {speed.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Pitch
                  </Label>
                  <Select
                    value={selectedPitch.label}
                    onValueChange={(val) => {
                      const found = PITCHES.find((p) => p.label === val);
                      if (found) setSelectedPitch(found);
                    }}
                  >
                    <SelectTrigger className="w-full h-10 rounded-xl">
                      <SelectValue placeholder="Pitch" />
                    </SelectTrigger>
                    <SelectContent>
                      {PITCHES.map((pitch) => (
                        <SelectItem key={pitch.label} value={pitch.label}>
                          {pitch.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleGenerateSpeech}
                disabled={mutation.isPending || !text.trim()}
                className="w-full h-11 font-semibold text-sm sm:text-base rounded-xl gap-2"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Speech...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Generate Speech
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="border-border bg-card min-h-[290px] flex flex-col">
            <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-primary" />
                Generated Audio
              </CardTitle>
              {audioUrl && (
                <Badge
                  variant="outline"
                  className="text-emerald-500 border-emerald-500/30 bg-emerald-500/10 text-xs"
                >
                  Ready (WAV)
                </Badge>
              )}
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between gap-4">
              <div className="flex-1 flex flex-col items-center justify-center py-4">
                {mutation.isPending ? (
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center mx-auto">
                      <Loader2 className="w-7 h-7 text-primary animate-spin" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Synthesizing your audio...
                    </p>
                  </div>
                ) : audioUrl ? (
                  <div className="w-full space-y-4">
                    <div className="rounded-xl border border-border bg-background/60 p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          janshoai_speech.wav
                        </span>
                        <span>
                          {selectedVoice.name} · {selectedSpeed.label}
                        </span>
                      </div>
                      <audio
                        controls
                        src={audioUrl}
                        className="w-full rounded-lg"
                      >
                        Your browser does not support the audio element.
                      </audio>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        asChild
                        className="flex-1 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold gap-2"
                      >
                        <a href={audioUrl} download="janshoai_speech.wav">
                          <Download className="w-4 h-4" />
                          Download WAV
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Clear generated audio"
                        className="h-10 w-10 rounded-xl text-muted-foreground hover:text-destructive"
                        onClick={() => {
                          URL.revokeObjectURL(audioUrl);
                          setAudioUrl(null);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 rounded-full bg-muted border border-border flex items-center justify-center mx-auto">
                      <Mic className="w-7 h-7 text-muted-foreground/60" />
                    </div>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      Your generated audio player will appear here once synthesized.
                    </p>
                  </div>
                )}
              </div>

              {mutation.isError && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/25 px-4 py-2.5">
                  <p className="text-sm text-destructive text-center">
                    Failed to generate speech. Please try again.
                  </p>
                </div>
              )}

              <div
                className={cn(
                  "rounded-xl border border-border bg-muted/30 p-3.5 text-xs sm:text-sm text-muted-foreground space-y-1.5"
                )}
              >
                <p className="font-semibold text-foreground text-xs uppercase tracking-wider">
                  Studio Tips
                </p>
                <ul className="space-y-1 list-disc list-inside text-xs">
                  <li>Use commas and periods for natural phrasing pauses</li>
                  <li>English &amp; हिन्दी scripts are supported natively</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Home;
