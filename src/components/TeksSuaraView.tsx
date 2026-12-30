import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, startTransition } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Mic, MicOff, Sparkle, AlertCircle, Search, Filter, PlusCircle, 
  FileText, Copy, Edit, Trash2, Bold, Italic, Underline, Strikethrough, 
  List, ListOrdered, Highlighter, Quote, Calendar, User, Save, X, BookOpen, Volume2,
  BarChart2, Clock, Award, Upload, AlertTriangle, ExternalLink, Pause, Play,
  ChevronDown, ChevronLeft, ChevronRight, Tag, Minus, Maximize2, Minimize2, Check
} from "lucide-react";
import { AgendaItem, CalendarNote, AcademicCourse } from "../types";

export const AiTranscribeAudioIcon = ({
  size = 36,
  strokeWidth = 2,
  ...props
}: React.SVGProps<SVGSVGElement> & { size?: number | string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M13 3H11C7.22876 3 5.34315 3 4.17157 4.17157C3 5.34315 3 7.22876 3 11V13.5C3 16.7875 3 18.4312 3.90796 19.5376C4.07418 19.7401 4.25989 19.9258 4.46243 20.092C5.56878 21 7.21252 21 10.5 21H12.5C13.8956 21 14.5933 21 15.1611 20.8278C16.4395 20.44 17.44 19.4395 17.8278 18.1611C18 17.5933 18 16.8956 18 15.5" />
    <path d="M18 2.5V6.5M17 3V6C17 6.55228 17.4477 7 18 7C18.5523 7 19 6.55228 19 6V3C19 2.44772 18.5523 2 18 2C17.4477 2 17 2.44772 17 3Z" />
    <path d="M18 10V12M18 10C19.8638 10 21.556 8.72523 22 7M18 10C16.1361 10 14.444 8.72523 14 7" />
    <path d="M7 17H14" />
    <path d="M7 13H11" />
  </svg>
);

const ModalBackdrop = () => <div aria-hidden="true" className="fixed inset-0 bg-white/30" />;

const SUPPORTED_AUDIO_EXTENSIONS = [".mp3", ".wav", ".m4a", ".ogg", ".aac", ".flac", ".wma"];
const SUPPORTED_AUDIO_LABEL = SUPPORTED_AUDIO_EXTENSIONS.join(", ");
const isSupportedAudioFile = (file: File) =>
  SUPPORTED_AUDIO_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));

export const NoteTextIcon = ({
  size = 24,
  strokeWidth = 1.5,
  ...props
}: React.SVGProps<SVGSVGElement> & { size?: number | string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M17.3 18.6C17.3 19.48 16.58 20.2 15.7 20.2H4.7C3.82 20.2 3.1 19.48 3.1 18.6V5.6C3.1 4.2 4.2 3.1 5.6 3.1H14.8C16.2 3.1 17.3 4.2 17.3 5.6V6.8" />
    <path d="M6.3 7.5H12.2" />
    <path d="M6.3 11.1H9.6" />
    <path d="M6.3 14.3H13.9" />
    <path d="M13.5 11.4V10.8C13.5 10.1 14 9.6 14.7 9.6H20.3C21 9.6 21.5 10.1 21.5 10.8V11.4" />
    <path d="M17.5 9.6V15.6" />
    <path d="M15.9 15.6H19.1" />
  </svg>
);

type NoteCardProps = {
  note: CalendarNote;
  onOpen: (note: CalendarNote) => void;
  onEdit: (note: CalendarNote) => void;
  onDelete: (id: CalendarNote["id"]) => void;
};

const NoteCard = React.memo(function NoteCard({ note, onOpen, onEdit, onDelete }: NoteCardProps) {
  const tags = note.tags ?? [];
  return (
    <div
      onClick={() => onOpen(note)}
      className="bg-[#fdfdfe] p-4 rounded-card border border-white shadow-card flex flex-col gap-3 hover:border-slate-200 transition-colors duration-150 cursor-pointer text-left"
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 232px" }}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 text-[#FF2D75] flex items-center justify-center shrink-0">
          <NoteTextIcon size={30} strokeWidth={1.5} />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-extrabold text-slate-900 leading-snug line-clamp-1 break-words">{note.topic}</h4>
          <p className="text-xs font-semibold text-slate-500 mt-1 line-clamp-1 break-words">{note.courseTitle}</p>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 tabular-nums pt-0.5">
          <Calendar size={13} className="text-slate-500" />
          {note.date}
        </span>
      </div>

      <div className="bg-slate-50 rounded-xl px-3 py-2">
        <p className="text-sm font-medium text-slate-800 leading-snug line-clamp-2 break-words">{note.content}</p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 min-w-0 text-xs font-semibold text-slate-700">
          <User size={15} className="text-slate-500 shrink-0" />
          <span className="truncate">{note.lecturerName || "-"}</span>
        </span>
        {tags.length > 0 && (
          <div className="flex items-center gap-1.5 shrink-0">
            {tags.slice(0, 2).map((tg) => (
              <span
                key={tg}
                className="px-2.5 h-6 inline-flex items-center bg-slate-100 text-slate-600 rounded-full text-xs font-bold"
              >
                #{tg}
              </span>
            ))}
            {tags.length > 2 && (
              <span className="px-2 h-6 inline-flex items-center bg-white border border-slate-200 text-slate-500 rounded-full text-xs font-bold">
                +{tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onOpen(note)}
          className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <BookOpen size={14} className="shrink-0 text-[#FF2D75]" />
          <span className="truncate">Baca Catatan Lengkap</span>
        </button>
        <button
          type="button"
          onClick={() => onEdit(note)}
          className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title="Edit catatan"
          aria-label="Edit catatan"
        >
          <Edit size={15} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(note.id)}
          className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-[#ff0000] hover:bg-red-50 hover:border-red-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title="Hapus catatan"
          aria-label="Hapus catatan"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
});

function useBufferedValue(value: string, onValueChange: (v: string) => void) {
  const [local, setLocal] = useState(value);
  const latestRef = useRef(value);
  const sentRef = useRef<string[]>([]);
  const propRef = useRef(value);
  const cbRef = useRef(onValueChange);
  cbRef.current = onValueChange;
  propRef.current = value;

  useLayoutEffect(() => {
    if (value === latestRef.current) {
      sentRef.current = [];
      return;
    }
    if (sentRef.current.includes(value)) return;
    latestRef.current = value;
    sentRef.current = [];
    setLocal(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (latestRef.current !== propRef.current) cbRef.current(latestRef.current);
    };
  }, []);

  const flush = () => {
    if (latestRef.current !== propRef.current) cbRef.current(latestRef.current);
  };

  const handleChange = (v: string) => {
    latestRef.current = v;
    sentRef.current.push(v);
    if (sentRef.current.length > 50) sentRef.current.shift();
    setLocal(v);
    startTransition(() => cbRef.current(v));
  };

  return { local, handleChange, flush };
}

type BufferedInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (v: string) => void;
};

export function BufferedInput({ value, onValueChange, onBlur, onKeyDown, ...rest }: BufferedInputProps) {
  const b = useBufferedValue(value, onValueChange);
  return (
    <input
      {...rest}
      value={b.local}
      onChange={(e) => b.handleChange(e.target.value)}
      onBlur={(e) => {
        b.flush();
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") b.flush();
        onKeyDown?.(e);
      }}
    />
  );
}

type BufferedTextareaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (v: string) => void;
};

function BufferedTextarea({ value, onValueChange, onBlur, ...rest }: BufferedTextareaProps) {
  const b = useBufferedValue(value, onValueChange);
  return (
    <textarea
      {...rest}
      value={b.local}
      onChange={(e) => b.handleChange(e.target.value)}
      onBlur={(e) => {
        b.flush();
        onBlur?.(e);
      }}
    />
  );
}

interface AudioVisualizerProps {
  stream: MediaStream | null;
  isRecording: boolean;
  isPaused?: boolean;
}

function AudioVisualizer({ stream, isRecording, isPaused = false }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    if (!isRecording || !stream || isPaused) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      if (!isPaused && audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
      return;
    }

    let isCancelled = false;

    const setupAudio = async () => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        
        const audioCtx = new AudioContextClass();
        if (isCancelled) {
          audioCtx.close();
          return;
        }
        audioContextRef.current = audioCtx;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.8;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        sourceRef.current = source;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const canvasCtx = canvas.getContext("2d");
        if (!canvasCtx) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
          if (isCancelled || !canvasRef.current) return;
          animationRef.current = requestAnimationFrame(draw);

          analyser.getByteFrequencyData(dataArray);

          const width = canvas.width;
          const height = canvas.height;
          canvasCtx.clearRect(0, 0, width, height);

          const barCount = 36;
          const barWidth = 3.5;
          const gap = 3;
          const totalWidth = (barCount * barWidth) + ((barCount - 1) * gap);
          const startX = (width - totalWidth) / 2;

          for (let i = 0; i < barCount; i++) {
            const half = barCount / 2;
            const distFromCenter = Math.abs(i - (barCount - 1) / 2);
            let dataIndex = 0;
            if (i < half) {
              dataIndex = Math.floor((i / half) * (bufferLength / 2));
            } else {
              dataIndex = Math.floor(((barCount - 1 - i) / half) * (bufferLength / 2));
            }

            const rawPercent = dataArray[dataIndex] / 255;
            
            let percent = 0;
            if (rawPercent > 0.08) {
              percent = rawPercent;
            } else if (rawPercent > 0.02 && distFromCenter < 6) {
              percent = rawPercent * (1 - distFromCenter / 6) * 0.8;
            } else {
              percent = 0.05;
            }

            const barHeight = Math.max(4, Math.min(height * 0.92, percent * height * 1.1));

            const gradient = canvasCtx.createLinearGradient(0, (height - barHeight) / 2, 0, (height + barHeight) / 2);
            gradient.addColorStop(0, "#FF2D75");
            gradient.addColorStop(1, "#f43f5e");
            canvasCtx.fillStyle = gradient;

            const x = startX + i * (barWidth + gap);
            const yPos = (height - barHeight) / 2;
            
            canvasCtx.beginPath();
            if (canvasCtx.roundRect) {
              canvasCtx.roundRect(x, yPos, barWidth, barHeight, 2);
            } else {
              canvasCtx.rect(x, yPos, barWidth, barHeight);
            }
            canvasCtx.fill();
          }
        };

        draw();
      } catch (err) {
        console.warn("AudioContext setup failed or was blocked by browser autoplay policy:", err);
      }
    };

    setupAudio();

    return () => {
      isCancelled = true;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [stream, isRecording, isPaused]);

  return (
    <div className="w-full h-15 bg-gradient-to-b from-white to-pink-50/25 border border-pink-100/90 rounded-2xl overflow-hidden flex flex-col items-center justify-center p-2 relative shadow-inner">
      {isRecording && !isPaused ? (
        <div className="w-full h-full flex flex-col justify-center items-center">
          <canvas ref={canvasRef} className="w-full h-8 block" width={320} height={32} />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="flex gap-1.5 items-center justify-center">
            {Array.from({ length: 28 }).map((_, idx) => {
              const distFromMid = Math.abs(idx - 13.5);
              const heightMultiplier = Math.max(0.25, 1 - distFromMid / 14);
              return (
                <div
                  key={idx}
                  className="w-1 bg-slate-200 rounded-full transition-all duration-300"
                  style={{
                    height: `${Math.round(4 + heightMultiplier * 12)}px`,
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface TeksSuaraViewProps {
  agenda: AgendaItem[];
  courses?: AcademicCourse[];
  onWritingNoteChange?: (isWriting: boolean) => void;
}

function TeksSuaraView({ agenda, courses = [], onWritingNoteChange }: TeksSuaraViewProps) {
  const [soundEnabled] = useState(true);

  const beep = (freq = 440, duration = 300) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = "sine";
      oscillator.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioCtx.currentTime + duration / 1000,
      );

      oscillator.start();
      setTimeout(() => oscillator.stop(), duration);
    } catch (e) {
      console.log(
        "Audio contexts not supported/allowed yet by browser policy:",
        e
      );
    }
  };

  const [notes, setNotes] = useState<CalendarNote[]>(() => {
    const saved = localStorage.getItem("campushub_calendar_notes");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return [];
  });

  const updateNotesState = (newNotes: CalendarNote[]) => {
    setNotes(newNotes);
    localStorage.setItem("campushub_calendar_notes", JSON.stringify(newNotes));
  };

  const [studyLogs] = useState<any[]>(() => {
    const saved = localStorage.getItem("mahas_space_study_logs");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (_) {}
    }
    return [];
  });

  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string } | null>(null);
  const totalMinStudied = studyLogs.reduce((acc, curr) => acc + curr.duration, 0);
  const pomodoroCount = studyLogs.filter((l) => l.technique?.toLowerCase() === "pomodoro").length;
  const feynmanCount = studyLogs.filter((l) => l.technique?.toLowerCase() === "feynman").length;
  const totalCompletedSessions = studyLogs.length;

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState("Semua");
  const [selectedNote, setSelectedNote] = useState<CalendarNote | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const dragScrollRefLiveMemo = useRef<HTMLDivElement>(null);
  const [isDragDown, setIsDragDown] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragScrollLeft, setDragScrollLeft] = useState(0);

  const handleDragScrollMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragDown(true);
    if (dragScrollRefLiveMemo.current) {
      setDragStartX(e.pageX - dragScrollRefLiveMemo.current.offsetLeft);
      setDragScrollLeft(dragScrollRefLiveMemo.current.scrollLeft);
    }
  };

  const handleDragScrollMouseLeave = () => {
    setIsDragDown(false);
  };

  const handleDragScrollMouseUp = () => {
    setIsDragDown(false);
  };

  const handleDragScrollMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragDown) return;
    e.preventDefault();
    if (dragScrollRefLiveMemo.current) {
      const x = e.pageX - dragScrollRefLiveMemo.current.offsetLeft;
      const walk = (x - dragStartX) * 1.5;
      dragScrollRefLiveMemo.current.scrollLeft = dragScrollLeft - walk;
    }
  };

  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isEditorExpanded, setIsEditorExpanded] = useState(false);
  const [isNoteCopied, setIsNoteCopied] = useState(false);
  const mediaRecorderRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);
  const liveTranscriptRef = useRef<string>("");
  const audioChunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcription, setTranscription] = useState("");
  const [recordingStatus, setRecordingStatus] = useState(
    "Siap merekam audio dosen di kelas.",
  );
  const [micError, setMicError] = useState<string | null>(null);
  const recordingModeRef = useRef<"mic" | "upload" | "none">("none");

  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isDraggingAudio, setIsDraggingAudio] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const dragCounterRef = useRef(0);
  const audioUploadInputRef = useRef<HTMLInputElement>(null);

  /**
   * ===== FUNGSI BARU: TRANSKRIPSI DENGAN FALLBACK =====
   * 1) Coba endpoint backend `/api/transcribe`.
   * 2) Jika gagal karena `ASSEMBLYAI_API_KEY tidak terkonfigurasi` (atau server belum jalan),
   *    otomatis fallback memanggil AssemblyAI langsung dari browser memakai `VITE_ASSEMBLYAI_API_KEY`.
   */
  const transcribeWithServerOrDirect = async (
    base64Payload: string,
    mimeType: string
  ): Promise<string> => {
    // --- 1. Coba lewat backend ---
    try {
      const res = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioData: base64Payload,
          mimeType,
        }),
      });

      const resText = await res.text();
      let data: any = null;
      try {
        data = JSON.parse(resText);
      } catch {
        throw new Error(
          `Server mengembalikan respon non-JSON (status ${res.status}). Pastikan backend server.ts berjalan.`
        );
      }

      if (!res.ok) {
        throw new Error(data.error || `Gagal memproses audio (status ${res.status}).`);
      }

      if (typeof data.transcript === "string") {
        return data.transcript.trim();
      }
    } catch (backendErr: any) {
      const backendMsg = String(backendErr?.message || backendErr);
      console.warn("Backend /api/transcribe gagal, mencoba fallback langsung ke AssemblyAI:", backendMsg);

      // --- 2. Fallback langsung ke AssemblyAI jika key VITE_ tersedia ---
      const viteApiKey = (import.meta as any).env?.VITE_ASSEMBLYAI_API_KEY as string | undefined;
      if (!viteApiKey || !viteApiKey.trim()) {
        throw new Error(
          `${backendMsg}. Selain itu, VITE_ASSEMBLYAI_API_KEY juga tidak ditemukan di .env frontend.`
        );
      }

      // Ubah base64 ke Uint8Array
      const binaryString = atob(base64Payload);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Upload audio ke AssemblyAI
      const uploadRes = await fetch("https://api.assemblyai.com/v2/upload", {
        method: "POST",
        headers: {
          authorization: viteApiKey.trim(),
          "content-type": "application/octet-stream",
        },
        body: bytes,
      });

      if (!uploadRes.ok) {
        const errTxt = await uploadRes.text();
        throw new Error(`Upload audio ke AssemblyAI gagal (${uploadRes.status}): ${errTxt}`);
      }

      const uploadJson = await uploadRes.json();
      const audioUrl = uploadJson.upload_url;

      // Minta transkripsi
      const transcriptRes = await fetch("https://api.assemblyai.com/v2/transcript", {
        method: "POST",
        headers: {
          authorization: viteApiKey.trim(),
          "content-type": "application/json",
        },
        body: JSON.stringify({
          audio_url: audioUrl,
          language_code: "id",
        }),
      });

      if (!transcriptRes.ok) {
        const errTxt = await transcriptRes.text();
        throw new Error(`Permintaan transkrip AssemblyAI gagal (${transcriptRes.status}): ${errTxt}`);
      }

      const transcriptJson = await transcriptRes.json();
      const transcriptId = transcriptJson.id;
      let status = transcriptJson.status;
      let finalText = "";

      // Polling hingga selesai
      while (status === "queued" || status === "processing") {
        await new Promise((r) => setTimeout(r, 1500));
        const pollRes = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: { authorization: viteApiKey.trim() },
        });
        if (!pollRes.ok) {
          throw new Error("Gagal mengecek status transkripsi AssemblyAI.");
        }
        const pollJson = await pollRes.json();
        status = pollJson.status;
        if (status === "completed") {
          finalText = pollJson.text || "";
        } else if (status === "error") {
          throw new Error(pollJson.error || "Transkripsi gagal diproses oleh AssemblyAI.");
        }
      }

      return finalText.trim();
    }

    return "";
  };

  const processAudioFile = async (file: File, onDone?: () => void) => {
    if (!showAddNoteModal) {
      openNewNoteModal();
    }

    setRecordingStatus(`🔄 Membaca file ${file.name}...`);
    setIsRecording(true);
    setIsPaused(false);
    recordingModeRef.current = "upload";
    setTranscription("");

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      const base64Payload = base64data.split(",")[1];
      const mimeType = file.type || "audio/mp3";

      setRecordingStatus(`🔄 Mengirim berkas audio (${file.name}) ke AI untuk transkripsi verbatim...`);

      try {
        const transcriptText = await transcribeWithServerOrDirect(base64Payload, mimeType);
        if (transcriptText && transcriptText !== "") {
          setTranscription(transcriptText);
          setRecordingStatus(`⏹️ [Transkrip Berhasil] Transkrip percakapan menjadi teks telah berhasil!`);
        } else {
          setTranscription("[Hening / Suara Kurang Jelas]");
          setRecordingStatus("⏹️ [Transkrip Selesai] Tidak terdeteksi suara lisan yang jelas.");
        }
      } catch (err: any) {
        console.error("Audio File Upload Transcribe Error:", err);
        setRecordingStatus(`⚠️ Transkripsi berkas gagal: ${err.message || err}`);
      } finally {
        setIsRecording(false);
        setIsPaused(false);
        recordingModeRef.current = "none";
        onDone?.();
      }
    };
  };

  const closeUploadDialog = () => {
    dragCounterRef.current = 0;
    setIsUploadDialogOpen(false);
    setIsDraggingAudio(false);
    setUploadError("");
  };

  const handleAudioUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const resetInput = () => {
      if (event.target) event.target.value = "";
    };
    if (isUploadDialogOpen && !isSupportedAudioFile(file)) {
      setUploadError(`Format berkas tidak didukung. Gunakan: ${SUPPORTED_AUDIO_LABEL}`);
      resetInput();
      return;
    }
    closeUploadDialog();
    processAudioFile(file, resetInput);
  };

  const handleAudioDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingAudio(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!isSupportedAudioFile(file)) {
      setUploadError(`Format berkas tidak didukung. Gunakan: ${SUPPORTED_AUDIO_LABEL}`);
      return;
    }
    closeUploadDialog();
    processAudioFile(file);
  };

  useEffect(() => {
    if (!isUploadDialogOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsUploadDialogOpen(false);
        setIsDraggingAudio(false);
        setUploadError("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isUploadDialogOpen]);

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteCourse, setNoteCourse] = useState("");
  const [isCustomCourse, setIsCustomCourse] = useState(false);
  const [customCourseTitle, setCustomCourseTitle] = useState("");
  const [noteLecturer, setNoteLecturer] = useState("");
  const [noteTopic, setNoteTopic] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteDate, setNoteDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [noteTagsRaw, setNoteTagsRaw] = useState("");

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [pickerViewYear, setPickerViewYear] = useState(() => new Date().getFullYear());
  const [pickerViewMonth, setPickerViewMonth] = useState(() => new Date().getMonth());

  const openDatePicker = () => {
    let y = new Date().getFullYear();
    let m = new Date().getMonth();
    if (noteDate) {
      const parts = noteDate.split("-");
      if (parts.length === 3) {
        y = parseInt(parts[0], 10) || y;
        m = (parseInt(parts[1], 10) - 1) || m;
      }
    }
    setPickerViewYear(y);
    setPickerViewMonth(m);
    setIsDatePickerOpen(true);
  };

  useEffect(() => {
    let timerId: any = null;
    if (isRecording && !isPaused) {
      timerId = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [isRecording, isPaused]);

  useEffect(() => {
    if (transcription === "") {
      setRecordingSeconds(0);
    }
  }, [transcription]);

  const formatRecordingTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  const handleStartRecording = async () => {
    if (isRecording) {
      stopAllRecordingActivity();
      return;
    }

    setTranscription("");
    liveTranscriptRef.current = "";
    setMicError(null);
    setIsPaused(false);
    audioChunksRef.current = [];

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "id-ID";

        recognition.onresult = (event: any) => {
          let currentTranscript = "";
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript + " ";
          }
          const cleanText = currentTranscript.trim();
          if (cleanText) {
            liveTranscriptRef.current = cleanText;
            setTranscription(cleanText);
          }
        };

        recognition.onerror = (e: any) => {
          console.warn("Speech recognition warning/info:", e?.error);
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (recErr) {
        console.warn("SpeechRecognition init error:", recErr);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      setActiveStream(stream);
      let options = { mimeType: "audio/webm" };
      if (typeof MediaRecorder !== "undefined") {
        if (!MediaRecorder.isTypeSupported("audio/webm")) {
          options = { mimeType: "audio/ogg" };
        }
        if (
          !MediaRecorder.isTypeSupported("audio/ogg") &&
          !MediaRecorder.isTypeSupported("audio/webm")
        ) {
          options = { mimeType: "" };
        }
      }

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setActiveStream(null);

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || "audio/webm",
        });
        if (audioBlob.size === 0) {
          setRecordingStatus(
            "⚠️ Rekaman kosong. Silakan coba berbicara kembali.",
          );
          setIsRecording(false);
          setIsPaused(false);
          recordingModeRef.current = "none";
          return;
        }

        setRecordingStatus(
          "🔄 Memproses transkripsi teks kilat dengan AI...",
        );
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64data = reader.result as string;
          const base64Payload = base64data.split(",")[1];

          try {
            const transcriptText = await transcribeWithServerOrDirect(
              base64Payload,
              mediaRecorder.mimeType || "audio/webm"
            );

            if (transcriptText && transcriptText.trim() !== "") {
              setTranscription(transcriptText);
              setRecordingStatus(
                `⏹️ [Transkrip Sukses] Transkrip percakapan menjadi teks telah berhasil!`,
              );
            } else {
              setTranscription(liveTranscriptRef.current || "[Hening / Suara Kurang Jelas]");
              setRecordingStatus(
                "⏹️ [Transkrip Selesai] Transkripsi audio selesai diproses.",
              );
            }
          } catch (err: any) {
            console.error("API Transcribe Error:", err);
            if (liveTranscriptRef.current) {
              setTranscription(liveTranscriptRef.current);
              setRecordingStatus("⏹️ [Transkrip Berhasil] Transkrip lisan selesai!");
            } else {
              setRecordingStatus(
                `⚠️ Transkripsi gagal: ${err.message || err}`,
              );
            }
          } finally {
            setIsRecording(false);
            setIsPaused(false);
            recordingModeRef.current = "none";
          }
        };
      };

      mediaRecorder.start(250);
      recordingModeRef.current = "mic";
      setRecordingStatus(
        "🎤 Mikrofon Aktif & Merekam... Suara dikonversi langsung secara real-time.",
      );
      setRecordingSeconds(0);
      setIsRecording(true);
      setIsPaused(false);
    } catch (err: any) {
      console.error("Gagal mendapatkan izin mic:", err);
      setMicError(err?.message || "Permission denied");
      setRecordingStatus(
        "⚠️ Gagal mendapatkan izin mikrofon. Silakan buka aplikasi di Tab Baru atau unggah file audio.",
      );
    }
  };

  const handleTogglePause = () => {
    if (!mediaRecorderRef.current || !isRecording) return;
    try {
      if (isPaused) {
        if (mediaRecorderRef.current.state === "paused") {
          mediaRecorderRef.current.resume();
        }
        if (recognitionRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }
        setIsPaused(false);
        setRecordingStatus("🎤 Mikrofon dilanjutkan & kembali merekam...");
      } else {
        if (mediaRecorderRef.current.state === "recording") {
          mediaRecorderRef.current.pause();
        }
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch (e) {}
        }
        setIsPaused(true);
        setRecordingStatus("⏸️ Perekaman dijeda (Pause). Tekan 'Lanjutkan' untuk meneruskan.");
      }
    } catch (err) {
      console.error("Error toggle pause recording:", err);
    }
  };

  const stopAllRecordingActivity = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      setActiveStream(null);
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }
    setIsRecording(false);
    setIsPaused(false);
    recordingModeRef.current = "none";
  };

  useEffect(() => {
    if (!showAddNoteModal && !isMinimized && activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      setActiveStream(null);
      setIsRecording(false);
      setIsPaused(false);
    }
  }, [showAddNoteModal, isMinimized, activeStream]);

  const handleMinimizeModal = () => {
    setIsMinimized(true);
    setShowAddNoteModal(false);
  };

  const handleRestoreModal = () => {
    setIsMinimized(false);
    setShowAddNoteModal(true);
  };

  const anyModalOpen = showAddNoteModal || !!selectedNote || !!deleteConfirm || isDatePickerOpen || isUploadDialogOpen;
  useLayoutEffect(() => {
    if (!anyModalOpen) return;
    document.documentElement.classList.add("modal-open");
    return () => document.documentElement.classList.remove("modal-open");
  }, [anyModalOpen]);

  useEffect(() => {
    let el = document.getElementById("mahas-modal-open-style") as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement("style");
      el.id = "mahas-modal-open-style";
      document.head.appendChild(el);
    }
    el.textContent =
      "html.modal-open #campushub_root { filter: blur(6px); will-change: filter; transition: none !important; }" +
      " html.modal-open #campushub_root, html.modal-open #campushub_root * { animation-play-state: paused !important; }" +
      " .mahas-rec-btn.mahas-paused, .mahas-rec-btn.mahas-paused * { animation-play-state: paused !important; }" +
      " @media (prefers-reduced-motion: reduce) { .mahas-rec-btn, .mahas-rec-btn * { animation: none !important; } }" +
      " .mahas-rec-btn { isolation: isolate; contain: paint; transform: translateZ(0); }" +
      " .mahas-rec-btn .animate-shimmer-sweep, .mahas-rec-btn [class*='animate-float-sparkle'], .mahas-rec-btn [class*='animate-twinkle'] { will-change: transform, opacity; }";
  }, []);

  const [modalContentReady, setModalContentReady] = useState(false);
  useEffect(() => {
    if (!showAddNoteModal) {
      setModalContentReady(false);
      return;
    }
    const id = requestAnimationFrame(() => startTransition(() => setModalContentReady(true)));
    return () => cancelAnimationFrame(id);
  }, [showAddNoteModal]);

  const recBtnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = recBtnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("mahas-paused", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [showAddNoteModal, isRecording, modalContentReady]);

  const handleCopyNoteContent = async () => {
    if (!noteContent.trim()) return;
    try {
      await navigator.clipboard.writeText(noteContent);
    } catch {
      const el = document.getElementById("teks-suara-textarea") as HTMLTextAreaElement | null;
      if (el) {
        el.select();
        document.execCommand("copy");
      }
    }
    setIsNoteCopied(true);
    setTimeout(() => setIsNoteCopied(false), 1500);
  };

  useEffect(() => {
    if (!showAddNoteModal && !isMinimized) setIsEditorExpanded(false);
  }, [showAddNoteModal, isMinimized]);

  useEffect(() => {
    if (!isEditorExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setIsEditorExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isEditorExpanded]);

  const appendTranscriptToNote = () => {
    if (!transcription.trim()) {
      alert("Belum ada teks transkripsi dari suara.");
      return;
    }
    setNoteContent((prev) => {
      const trimmed = prev.trim();
      return trimmed
        ? `${trimmed}\n\n📝 [REKAMAN SUARA DOSEN]\n${transcription}`
        : `📝 [REKAMAN SUARA DOSEN]\n${transcription}`;
    });
  };

  const openNewNoteModal = () => {
    if (isMinimized) {
      handleRestoreModal();
      return;
    }
    setEditingNoteId(null);
    setNoteLecturer("");
    setNoteTopic("");
    setNoteContent("");
    setNoteTagsRaw("");
    setNoteDate(new Date().toISOString().split("T")[0]);
    setIsCustomCourse(false);

    if (courses && courses.length > 0) {
      setNoteCourse(courses[0].name);
      setNoteLecturer(courses[0].lecturer || "");
    } else if (agenda && agenda.length > 0) {
      setNoteCourse(agenda[0].title);
    } else {
      setNoteCourse("Kustom");
      setIsCustomCourse(true);
    }

    setShowAddNoteModal(true);
  };

  const openEditNoteModal = (note: CalendarNote) => {
    if (isMinimized) {
      alert("Masih ada draf rekaman yang diperkecil. Buka draf tersebut lalu simpan terlebih dahulu.");
      return;
    }
    setEditingNoteId(note.id);
    const inCourses = courses && courses.some((c) => c.name === note.courseTitle);
    const inAgenda = agenda && agenda.some((a) => a.title === note.courseTitle);
    if (inCourses) {
      setNoteCourse(note.courseTitle);
      setIsCustomCourse(false);
    } else if (inAgenda) {
      setNoteCourse(note.courseTitle);
      setIsCustomCourse(false);
    } else {
      setNoteCourse("Kustom");
      setIsCustomCourse(true);
      setCustomCourseTitle(note.courseTitle);
    }
    setNoteLecturer(note.lecturerName);
    setNoteTopic(note.topic);
    setNoteContent(note.content);
    setNoteDate(note.date);
    setNoteTagsRaw(note.tags ? note.tags.join(", ") : "");
    setShowAddNoteModal(true);
    setSelectedNote(null);
  };

  const openEditRef = useRef(openEditNoteModal);
  openEditRef.current = openEditNoteModal;
  const cardOpenNote = useCallback((n: CalendarNote) => setSelectedNote(n), []);
  const cardEditNote = useCallback((n: CalendarNote) => openEditRef.current(n), []);
  const cardDeleteNote = useCallback((id: CalendarNote["id"]) => setDeleteConfirm({ id }), []);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRecording) {
      alert("Perekaman Suara Teks belum selesai! Harap hentikan rekaman live terlebih dahulu dengan menekan 'Hentikan Rekam Live' sebelum menyimpan.");
      return;
    }
    const finalCourseTitle = isCustomCourse ? customCourseTitle : noteCourse;
    if (!finalCourseTitle.trim() || !noteTopic.trim() || !noteContent.trim()) {
      alert("Judul Matakuliah, Topik Bahasan, dan Catatan Materi wajib diisi!");
      return;
    }

    const parsedTags = noteTagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const formattedDate = () => {
      try {
        const d = new Date(noteDate);
        const months = [
          "Januari", "Februari", "Maret", "April", "Mei", "Juni",
          "Juli", "Agustus", "September", "Oktober", "November", "Desember"
        ];
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
      } catch {
        return noteDate;
      }
    };

    if (editingNoteId) {
      const idx = notes.findIndex((n) => n.id === editingNoteId);
      if (idx !== -1) {
        const updated = [...notes];
        updated[idx] = {
          ...updated[idx],
          courseTitle: finalCourseTitle,
          lecturerName: noteLecturer || "Dosen Pengampu",
          topic: noteTopic,
          content: noteContent,
          date: noteDate,
          createdAt: `${formattedDate()}, ${new Date().toTimeString().split(" ")[0].slice(0, 5)}`,
          tags: parsedTags.length > 0 ? parsedTags : ["Kuliah"],
        };
        updateNotesState(updated);
      }
    } else {
      const newNote: CalendarNote = {
        id: "note-" + Date.now(),
        courseTitle: finalCourseTitle,
        lecturerName: noteLecturer || "Dosen Pengampu",
        topic: noteTopic,
        content: noteContent,
        date: noteDate,
        createdAt: `${formattedDate()}, ${new Date().toTimeString().split(" ")[0].slice(0, 5)}`,
        tags: parsedTags.length > 0 ? parsedTags : ["Kuliah"],
      };
      updateNotesState([newNote, ...notes]);
    }

    setShowAddNoteModal(false);
    setIsMinimized(false);
  };

  const handleDeleteNote = (id: string) => {
    const remaining = notes.filter((n) => n.id !== id);
    updateNotesState(remaining);
    setSelectedNote(null);
    setDeleteConfirm(null);
  };

  const applyTemplateStructure = (type: "general" | "points" | "tasks") => {
    let structure = "";
    if (type === "general") {
      structure = `📌 UTAS MATERI KULIAH:\n- \n\n📖 DETAIL PENJELASAN:\n- \n\n🔑 POIN UTAMA JANGAN DILUPAKAN:\n- \n`;
    } else if (type === "points") {
      structure = `🔑 POIN-POIN & RUMUS UTAMA:\n• \n• \n\n💬 PENJELASAN DOSEN:\n" "\n\n💡 LINK REFERENSI:\n- \n`;
    } else if (type === "tasks") {
      structure = `⚠️ TUGAS & PR MANDIRI DI KELAS:\n- Tugas: \n- Deadline: \n- Dikumpulkan ke: \n\n📋 CATATAN PERSIAPAN:\n- \n`;
    }
    setNoteContent((prev) => prev + (prev ? "\n\n" : "") + structure);
  };

  const formatText = (
    setText: (val: string) => void,
    value: string,
    formatType:
      | "bold"
      | "italic"
      | "underline"
      | "strikethrough"
      | "bullet"
      | "number"
      | "highlight"
      | "quote",
    elementId: string,
  ) => {
    beep(523, 60);
    const textarea = document.getElementById(elementId) as HTMLTextAreaElement;
    if (!textarea) return;

    const current = textarea.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = current.substring(start, end);
    let newText = "";

    switch (formatType) {
      case "bold":
        newText = `**${selectedText || "teks_tebal"}**`;
        break;
      case "italic":
        newText = `*${selectedText || "teks_miring"}*`;
        break;
      case "underline":
        newText = `<u>${selectedText || "teks_garisbawah"}</u>`;
        break;
      case "strikethrough":
        newText = `~~${selectedText || "teks_gariscoret"}~~`;
        break;
      case "bullet":
        if (selectedText) {
          newText = selectedText
            .split("\n")
            .map((line) => (line.startsWith("- ") ? line : `- ${line}`))
            .join("\n");
        } else {
          newText = "- Poin Catatan";
        }
        break;
      case "number":
        if (selectedText) {
          newText = selectedText
            .split("\n")
            .map((line, idx) => {
              const match = line.match(/^(\d+)\.\s+/);
              return match ? line : `${idx + 1}. ${line}`;
            })
            .join("\n");
        } else {
          newText = "1. Poin Catatan";
        }
        break;
      case "highlight":
        newText = `==${selectedText || "sorotan"}==`;
        break;
      case "quote":
        if (selectedText) {
          newText = selectedText
            .split("\n")
            .map((line) => (line.startsWith("> ") ? line : `> ${line}`))
            .join("\n");
        } else {
          newText = "> Kutipan pembelajar";
        }
        break;
    }

    const updatedValue =
      current.substring(0, start) + newText + current.substring(end);
    setText(updatedValue);

    setTimeout(() => {
      textarea.focus();
      const newSelStart = start;
      const newSelEnd = start + newText.length;
      textarea.setSelectionRange(newSelStart, newSelEnd);
    }, 10);
  };

  const parseStyleMarkers = (text: string) => {
    const regex = /(\*\*.*?\*\*|\*.*?\*|~~.*?~~|<u>.*?<\/u>|==.*?==)/g;
    const parts = text.split(regex);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-extrabold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={i} className="italic text-slate-800">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (part.startsWith("~~") && part.endsWith("~~")) {
        return (
          <del key={i} className="line-through text-slate-500">
            {part.slice(2, -2)}
          </del>
        );
      }
      if (part.startsWith("<u>") && part.endsWith("</u>")) {
        return (
          <span
            key={i}
            className="underline decoration-indigo-400 decoration-1"
          >
            {part.slice(3, -4)}
          </span>
        );
      }
      if (part.startsWith("==") && part.endsWith("==")) {
        return (
          <mark
            key={i}
            className="bg-amber-100 text-amber-900 px-1 rounded-sm font-bold"
          >
            {part.slice(2, -2)}
          </mark>
        );
      }
      return part;
    });
  };

  const renderFormattedText = (text: string) => {
    if (!text)
      return (
        <p className="text-slate-600 italic text-xs">
          Belum ada tulisan... Mulai mengetik dan gunakan alat bantu format di
          atas.
        </p>
      );
    const lines = text.split("\n");
    return (
      <div className="space-y-1 text-left text-sm text-slate-700 leading-relaxed font-semibold">
        {lines.map((line, idx) => {
          let isList = false;
          let content = line;
          let listPrefix = null;

          if (line.trim().startsWith("- ")) {
            isList = true;
            content = line.trim().substring(2);
            listPrefix = <span className="text-[#FF2D75] mr-2">•</span>;
          } else {
            const numMatch = line.trim().match(/^(\d+)\.\s+/);
            if (numMatch) {
              isList = true;
              content = line.trim().substring(numMatch[0].length);
              listPrefix = (
                <span className="text-indigo-600 mr-1.5 font-black font-mono">
                  {numMatch[1]}.
                </span>
              );
            }
          }

          if (line.trim().startsWith("> ")) {
            return (
              <blockquote key={idx} className="border-l-4 border-pink-500 pl-3.5 my-2.5 py-1 bg-pink-50/40 rounded-r-xl italic text-slate-650 font-medium">
                {parseStyleMarkers(line.trim().substring(2))}
              </blockquote>
            );
          }

          if (isList) {
            return (
              <div key={idx} className="flex items-start pl-3 my-0.5">
                {listPrefix}
                <div className="flex-1">
                  {parseStyleMarkers(content)}
                </div>
              </div>
            );
          }

          return (
            <p key={idx} className="min-h-[1rem]">
              {parseStyleMarkers(line)}
            </p>
          );
        })}
      </div>
    );
  };

  const filteredNotes = notes.filter((n) => {
    const query = searchTerm.toLowerCase();
    const matchQuery =
      n.courseTitle.toLowerCase().includes(query) ||
      n.topic.toLowerCase().includes(query) ||
      n.content.toLowerCase().includes(query) ||
      n.lecturerName.toLowerCase().includes(query);

    const matchTag =
      selectedTag === "Semua" || (n.tags && n.tags.includes(selectedTag));

    return matchQuery && matchTag;
  });

  const allUniqueTags: string[] = [];
  notes.forEach((n) => {
    if (n.tags) {
      n.tags.forEach((t) => {
        if (!allUniqueTags.includes(t)) {
          allUniqueTags.push(t);
        }
      });
    }
  });

  const monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  return (
    <div className="space-y-4 text-left relative z-10 font-sans">
      {/* SECTION A+B: KARTU TERPADU HEADER, AKSI, PENCARIAN & FILTER */}
      <div className="bg-[#fdfdfe] rounded-card border border-white p-5 md:p-6 shadow-card relative space-y-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className="text-left flex-1 space-y-3.5">
              <div>
                <h1 className="text-xl font-black font-display text-slate-900 tracking-tight leading-tight">
                  Suara Teks (Live Memo){" "}
                  <AiTranscribeAudioIcon size={24} strokeWidth={2} className="text-[#FF2D75] inline-block align-middle ml-1" />
                </h1>
                <p className="text-sm text-slate-600 leading-normal font-semibold max-w-prose">
                  Sistem asisten rekam lisan dosen secara verbatim otomatis ke transkrip dan manajemen draf materi kuliah.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={openNewNoteModal}
                  className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center py-2.5 px-5 text-white text-xs font-black rounded-xl shadow-md hover:scale-[1.02] active:scale-95 transition-all cursor-pointer gap-2 border border-white/25"
                  style={{ background: "linear-gradient(135deg, #ec4899 0%, #FF2D75 100%)" }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer-sweep pointer-events-none" />
                  
                  <div className="absolute top-1 left-3 animate-float-sparkle-1 opacity-80 pointer-events-none">
                    <Sparkle size={6} className="text-white fill-white" />
                  </div>
                  <div className="absolute bottom-1 right-3 animate-float-sparkle-2 opacity-75 pointer-events-none">
                    <Sparkle size={6} className="text-pink-200 fill-pink-200" />
                  </div>
                  <div className="absolute top-1.5 right-6 animate-float-sparkle-3 opacity-90 pointer-events-none">
                    <Sparkle size={5} className="text-white fill-white" />
                  </div>

                  <div className="relative flex items-center justify-center shrink-0">
                    <Mic size={15} className="relative z-10" />
                    <Sparkle 
                      size={10} 
                      className="absolute -top-2 -right-2 text-white fill-white animate-twinkle-4point-fast drop-shadow-[0_0_5px_rgba(255,255,255,0.95)]" 
                    />
                  </div>
                  <span className="relative z-10">Mulai Rekam Suara</span>
                  <div className="flex items-center gap-1 shrink-0 relative z-10">
                    <Sparkle 
                      size={11} 
                      className="text-white fill-white animate-twinkle-4point-fast drop-shadow-[0_0_5px_rgba(255,255,255,0.95)]" 
                    />
                    <Sparkle 
                      size={8} 
                      className="text-white fill-white opacity-90 animate-twinkle-4point-slow drop-shadow-[0_0_3px_rgba(255,255,255,0.8)]" 
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsUploadDialogOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center py-2.5 px-5 bg-white border border-slate-200 hover:border-pink-300 text-slate-700 hover:text-[#FF2D75] hover:bg-pink-50 text-xs font-black rounded-xl shadow-xs hover:scale-[1.02] active:scale-95 transition-all cursor-pointer gap-2"
                >
                  <Upload size={15} />
                  Unggah Audio
                </button>
                <input
                  type="file"
                  ref={audioUploadInputRef}
                  onChange={handleAudioUpload}
                  accept="audio/*, .mp3, .wav, .m4a, .ogg, .aac, .flac, .wma"
                  className="hidden"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
            <BufferedInput
              type="text"
              placeholder="Cari matakuliah, topik, dosen, atau isi catatan..."
              value={searchTerm}
              onValueChange={setSearchTerm}
              className="w-full h-10 text-sm pl-10 pr-9 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-hidden focus:border-sky-400 placeholder-slate-400 font-semibold shadow-3xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-500 hover:text-slate-650 text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 h-10 overflow-hidden bg-slate-50 border border-slate-200/60 px-3 rounded-xl shadow-3xs">
            <Filter size={13} className="text-slate-500 shrink-0" />
            <div
              ref={dragScrollRefLiveMemo}
              onMouseDown={handleDragScrollMouseDown}
              onMouseLeave={handleDragScrollMouseLeave}
              onMouseUp={handleDragScrollMouseUp}
              onMouseMove={handleDragScrollMouseMove}
              className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none cursor-grab active:cursor-grabbing w-full scroll-smooth"
            >
              <button
                type="button"
                onClick={() => setSelectedTag("Semua")}
                className={`px-3 py-1 text-xs font-black rounded-lg shrink-0 transition-all cursor-pointer ${
                  selectedTag === "Semua"
                    ? "bg-[#FF2D75] text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Semua ({notes.length})
              </button>

              {allUniqueTags.map((tg) => {
                const count = notes.filter(
                  (n) => n.tags && n.tags.includes(tg),
                ).length;
                return (
                  <button
                    key={tg}
                    type="button"
                    onClick={() => setSelectedTag(tg)}
                    className={`px-3 py-1 text-xs font-black rounded-lg shrink-0 transition-all cursor-pointer ${
                      selectedTag === tg
                        ? "bg-[#FF2D75] text-white shadow-xs"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {tg} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION C: HASIL REKAMAN SUARA */}
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3 px-1">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-black text-[#000000] tracking-wider">
              Daftar Rekaman & Transkrip Suara
            </h3>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Tampilan daftar tabel"
                title="Tampilan daftar (List)"
                className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                  viewMode === "table"
                    ? "bg-[#FF2D75] border-[#FF2D75] text-white shadow-xs"
                    : "bg-[#FFFFFF] border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs"
                }`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="4" y1="6.5" x2="20" y2="6.5" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17.5" x2="20" y2="17.5" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Tampilan kartu grid"
                title="Tampilan kartu (Grid)"
                className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#FF2D75] border-[#FF2D75] text-white shadow-xs"
                    : "bg-[#FFFFFF] border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs"
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
                  <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
                  <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
                  <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
                </svg>
              </button>
            </div>
          </div>

          <span className="text-xs font-bold text-[#000000]">
            {filteredNotes.length} Catatan Tersimpan
          </span>
        </div>

        {filteredNotes.length > 0 ? (
          viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onOpen={cardOpenNote}
                  onEdit={cardEditNote}
                  onDelete={cardDeleteNote}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-card border border-white shadow-card p-4 md:p-6 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left">
                  <thead>
                    <tr className="border-b-2 border-[#FF2D75] text-xs font-bold text-slate-700">
                      <th className="py-3 pr-3 w-12 align-bottom">No.</th>
                      <th className="py-3 px-3 align-bottom">Judul catatan</th>
                      <th className="py-3 px-3 align-bottom">Mata Kuliah</th>
                      <th className="py-3 px-3 align-bottom whitespace-nowrap">Tanggal</th>
                      <th className="py-3 px-3 align-bottom">Kategori</th>
                      <th className="py-3 px-3 align-bottom">Dosen</th>
                      <th className="py-3 px-3 align-bottom">Isi Catatan</th>
                      <th className="py-3 pl-3 pr-1 text-center align-bottom">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredNotes.map((note, idx) => {
                      const tags = note.tags ?? [];
                      return (
                        <tr
                          key={note.id}
                          onClick={() => cardOpenNote(note)}
                          className="hover:bg-slate-50/70 transition-colors cursor-pointer align-top"
                        >
                          <td className="py-5 pr-3 text-xs font-bold text-slate-700 align-middle">
                            {idx + 1}
                          </td>
                          <td className="py-5 px-3 align-middle">
                            <p className="text-sm font-extrabold text-slate-900 leading-snug break-words max-w-[180px]">
                              {note.topic}
                            </p>
                          </td>
                          <td className="py-5 px-3 align-middle">
                            <p className="text-xs font-bold text-slate-800 leading-snug break-words max-w-[150px]">
                              {note.courseTitle}
                            </p>
                          </td>
                          <td className="py-5 px-3 text-xs font-bold text-slate-800 whitespace-nowrap align-middle tabular-nums">
                            {note.date}
                          </td>
                          <td className="py-5 px-3 align-middle">
                            <div className="flex flex-col items-start gap-1.5">
                              {tags.length > 0 ? (
                                tags.map((tg) => {
                                  const lower = tg.toLowerCase();
                                  const isGreen = lower.includes("aktivitas") || lower.includes("praktikum");
                                  return (
                                    <span
                                      key={tg}
                                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${
                                        isGreen
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : "bg-indigo-50 text-indigo-600 border-indigo-200"
                                      }`}
                                    >
                                      #{tg}
                                    </span>
                                  );
                                })
                              ) : (
                                <span className="text-xs text-slate-400">-</span>
                              )}
                            </div>
                          </td>
                          <td className="py-5 px-3 align-middle">
                            <p className="text-xs font-semibold text-slate-800 break-words max-w-[140px]">
                              {note.lecturerName || "-"}
                            </p>
                          </td>
                          <td className="py-5 px-3 align-middle">
                            <p className="text-xs font-semibold text-slate-800 leading-snug line-clamp-2 break-words max-w-[230px]">
                              {note.content}
                            </p>
                          </td>
                          <td
                            className="py-5 pl-3 pr-1 text-center align-middle"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => cardOpenNote(note)}
                              className="px-4 py-1.5 rounded-full bg-slate-200/80 hover:bg-[#FF2D75] hover:text-white text-slate-800 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Baca
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center p-8 bg-slate-50/60 border border-dashed border-slate-200 rounded-card text-slate-500 space-y-3 min-h-[300px]">
            <FileText size={48} className="text-slate-300 stroke-1" />
            <p className="text-sm font-bold leading-normal">Tidak ada catatan kelas "Suara Teks" yang cocok.</p>
          </div>
        )}
      </div>

      {/* ALL MODALS */}
      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {showAddNoteModal && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto overscroll-contain">
              <ModalBackdrop />
              <motion.div
                initial={false}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0 }}
                className="mahas-form-modal relative z-10 bg-white rounded-panel w-full max-w-5xl border border-slate-200 overflow-hidden text-left max-h-[92vh] flex flex-col ring-1 ring-black/5"
              >
                <div className="px-6 pt-6 shrink-0">
                  <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-14 rounded-inner bg-pink-100/80 text-[#FF2D75] flex items-center justify-center shrink-0">
                        {editingNoteId ? <Edit size={26} className="stroke-[2]" /> : <AiTranscribeAudioIcon size={28} strokeWidth={1.5} />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold font-display text-slate-900 text-xl sm:text-2xl tracking-tight leading-tight">
                          {editingNoteId ? "Edit Catatan Kuliah" : "Catat & Rekam Materi Kuliah"}
                        </h3>
                        <p className="text-sm text-slate-600 font-medium mt-2 leading-normal">
                          {editingNoteId ? "Perbarui rangkuman materi dan transkrip suara." : "Rekam penjelasan dosen atau tulis ringkasan perkuliahan."}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isRecording && (
                        <button
                          type="button"
                          onClick={handleMinimizeModal}
                          className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shrink-0"
                          aria-label="Perkecil pop up"
                          title="Perkecil (rekaman tetap berjalan)"
                        >
                          <Minus size={18} className="stroke-[2.5]" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (isRecording) {
                            alert("Perekaman Suara Teks belum selesai! Hentikan rekaman terlebih dahulu, atau tekan tombol \"–\" (Perkecil) agar rekaman tetap berjalan.");
                          } else {
                            setShowAddNoteModal(false);
                          }
                        }}
                        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer shrink-0"
                        aria-label="Tutup Modal"
                        title="Tutup Modal"
                      >
                        <X size={18} className="stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSaveNote} className="flex-1 overflow-hidden flex flex-col">
                  <div className="relative flex-1 min-h-0 flex flex-col">
                    {isEditorExpanded && <div className="absolute inset-0 z-10 bg-white" />}
                    <div className="flex-1 overflow-y-auto overscroll-contain text-xs custom-scroll">
                      {isRecording && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mx-6 mt-6 bg-gradient-to-r from-rose-500 via-[#FF2D75] to-pink-500 text-white p-4 rounded-inner flex items-center justify-between gap-3 shadow-lg shadow-pink-500/20"
                        >
                          <div className="flex items-center gap-3">
                            <span className="relative flex h-3 w-3 shrink-0">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                            </span>
                            <div>
                              <p className="font-extrabold text-xs text-white tracking-wide">
                                Perekaman Suara Dosen Aktif • {formatRecordingTime(recordingSeconds)}
                              </p>
                              <p className="text-xs text-pink-100 font-medium">
                                AI sedang menyimak audio secara langsung untuk menghasilkan transkrip.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleStartRecording}
                            className="px-3.5 py-1.5 bg-white text-[#FF2D75] hover:bg-pink-50 text-xs font-extrabold rounded-xl cursor-pointer transition-all shadow-sm shrink-0"
                          >
                            Hentikan Rekam
                          </button>
                        </motion.div>
                      )}

                      <div className="grid grid-cols-1 lg:grid-cols-2">
                        {/* Kolom kiri: 01 Perekam Suara & Transkrip */}
                        {!modalContentReady ? (
                          <div className="p-6">
                            <div className="h-[420px] rounded-inner bg-slate-50" />
                          </div>
                        ) : (
                          <div className="p-6 space-y-5">
                            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-base font-black text-[#FF2D75] tabular-nums">01</span>
                                <h4 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">Perekam Suara & Transkrip</h4>
                              </div>
                            </div>

                            <div className="space-y-2 pt-1">
                              <h5 className="text-sm font-extrabold text-slate-900">Transkrip Suara</h5>
                              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                Gunakan mikrofon saat perkuliahan berlangsung atau unggah berkas audio rekaman untuk transkripsi otomatis.
                              </p>
                            </div>

                            {micError && (
                              <div className="p-4 bg-amber-50 border border-amber-200 rounded-inner text-xs text-amber-900 leading-relaxed space-y-2">
                                <div className="flex items-center gap-1.5 font-bold">
                                  <AlertTriangle size={13} className="text-amber-700 shrink-0" />
                                  <span>Akses Mikrofon Dibatasi</span>
                                </div>
                                <p className="text-xs text-amber-800">
                                  Browser membatasi izin mikrofon pada tab tersemat. Buka aplikasi di jendela browser baru agar rekaman berjalan optimal.
                                </p>
                                <a
                                  href="/"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                >
                                  <ExternalLink size={11} />
                                  Buka di Tab Baru
                                </a>
                              </div>
                            )}

                            <div className="bg-blue-50/70 border border-pink-100 rounded-inner p-3 space-y-2">
                              {/* Baris status + timer: diubah ke line-clamp-2 break-words agar pesan error tampil utuh */}
                              <div className="flex items-start justify-between gap-3">
                                <p
                                  className={`min-w-0 flex-1 line-clamp-2 break-words text-xs font-bold ${
                                    recordingStatus.includes("Transkrip Sukses") ||
                                    recordingStatus.includes("Transkrip Berhasil")
                                      ? "text-emerald-700"
                                      : recordingStatus.includes("⚠️")
                                      ? "text-rose-700"
                                      : "text-slate-700"
                                  }`}
                                  title={recordingStatus}
                                >
                                  {recordingStatus}
                                </p>
                                <span className={`shrink-0 text-xs font-black text-white bg-red-600 px-3 py-1 rounded-full ${isRecording && !isPaused ? "animate-pulse" : ""}`}>
                                  Live {formatRecordingTime(recordingSeconds)}
                                </span>
                              </div>

                              <div className="bg-white p-1 rounded-xl border border-pink-100/90">
                                <AudioVisualizer stream={activeStream} isRecording={isRecording} isPaused={isPaused} />
                              </div>

                              {isRecording ? (
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={handleTogglePause}
                                    className={`text-xs font-bold h-10 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                                      isPaused
                                        ? "bg-sky-600 hover:bg-sky-700 text-white border-sky-600 shadow-xs"
                                        : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300 shadow-2xs"
                                    }`}
                                  >
                                    {isPaused ? <Play size={12} className="fill-white" /> : <Pause size={12} />}
                                    {isPaused ? "Lanjutkan" : "Jeda"}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={handleStartRecording}
                                    className="text-xs font-bold h-10 px-3 rounded-xl bg-[#FF2D75] hover:bg-pink-600 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-pink-500/20"
                                  >
                                    <MicOff size={12} />
                                    Hentikan Rekam
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={handleStartRecording}
                                  ref={recBtnRef}
                                  className="mahas-rec-btn relative overflow-hidden w-full text-xs font-black h-11 px-4 rounded-xl bg-gradient-to-r from-[#FF2D75] via-pink-500 to-rose-500 hover:opacity-95 text-white flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-pink-500/25 active:scale-[0.98] border border-white/20"
                                >
                                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer-sweep pointer-events-none" />

                                  <div className="absolute top-1 left-4 animate-float-sparkle-1 opacity-80 pointer-events-none">
                                    <Sparkle size={6} className="text-white fill-white" />
                                  </div>
                                  <div className="absolute bottom-1 right-4 animate-float-sparkle-2 opacity-75 pointer-events-none">
                                    <Sparkle size={6} className="text-pink-200 fill-pink-200" />
                                  </div>
                                  <div className="absolute top-1.5 right-8 animate-float-sparkle-3 opacity-90 pointer-events-none">
                                    <Sparkle size={5} className="text-white fill-white" />
                                  </div>

                                  <div className="relative flex items-center justify-center shrink-0">
                                    <Mic size={15} className="text-white stroke-[2.5] relative z-10" />
                                    <span className="absolute -top-2 -right-2 inline-flex animate-twinkle-4point-fast pointer-events-none">
                                      <span className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.5)_0%,transparent_70%)]" />
                                      <Sparkle size={10} className="relative text-white fill-white" />
                                    </span>
                                  </div>
                                  <span className="relative z-10">Mulai Rekam Suara Dosen</span>
                                  <div className="flex items-center gap-1 shrink-0 relative z-10">
                                    <span className="relative inline-flex animate-twinkle-4point-fast">
                                      <span className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.5)_0%,transparent_70%)]" />
                                      <Sparkle size={11} className="relative text-white fill-white" />
                                    </span>
                                    <span className="relative inline-flex opacity-90 animate-twinkle-4point-slow">
                                      <span className="absolute -inset-1 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.4)_0%,transparent_70%)]" />
                                      <Sparkle size={8} className="relative text-white fill-white" />
                                    </span>
                                  </div>
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-3 py-1">
                              <span className="flex-1 h-px bg-slate-200" />
                              <span className="text-xs font-bold text-slate-500">ATAU</span>
                              <span className="flex-1 h-px bg-slate-200" />
                            </div>

                            <button
                              type="button"
                              onClick={() => audioUploadInputRef.current?.click()}
                              className="w-full py-4 px-4 rounded-inner border border-dashed border-pink-300 bg-white hover:bg-pink-50/60 transition-all flex items-center justify-center gap-3 cursor-pointer text-left"
                            >
                              <Upload size={24} className="text-[#FF2D75] shrink-0" />
                              <span>
                                <span className="block text-sm font-extrabold text-slate-900">Unggah Berkas Audio</span>
                                <span className="block text-xs font-medium text-slate-500">MP3 / WAV / M4A</span>
                              </span>
                            </button>

                            <div>
                              <div className="flex justify-between items-center text-xs mb-2">
                                <span className="text-sm font-extrabold text-slate-900">Hasil Salinan Transkrip</span>
                                {transcription ? (
                                  <button
                                    type="button"
                                    onClick={() => setTranscription("")}
                                    className="text-slate-500 hover:text-[#FF2D75] text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    Bersihkan
                                  </button>
                                ) : (
                                  <span className="text-xs font-bold text-[#FF2D75]"></span>
                                )}
                              </div>

                              <textarea
                                readOnly
                                value={transcription}
                                placeholder="Hasil transkripsi akan muncul di sini setelah proses rekaman atau unggah audio selesai."
                                className="block mb-5 w-full border border-slate-200 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 p-3 rounded-inner font-mono text-xs leading-relaxed bg-slate-50 text-slate-800 min-h-[96px] focus:outline-hidden transition-all"
                              />

                              <button
                                type="button"
                                disabled={!transcription.trim()}
                                onClick={appendTranscriptToNote}
                                className="w-full h-10 bg-white hover:bg-[#FF2D75] hover:text-white text-[#FF2D75] border border-pink-200 text-xs font-black rounded-xl cursor-pointer transition-all disabled:opacity-40 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed"
                              >
                                + Sisipkan Transkrip ke Isi Catatan
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Kolom kanan: 02 Informasi Perkuliahan */}
                        <div className="p-6 space-y-5 border-t border-slate-100 lg:border-t-0 lg:border-l">
                          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                            <span className="text-base font-black text-[#FF2D75] tabular-nums">02</span>
                            <h4 className="text-sm sm:text-base font-extrabold text-slate-900">Informasi Perkuliahan</h4>
                          </div>

                          <div className="space-y-2 pt-1">
                            <label className="block text-xs font-bold text-slate-600">
                              Mata Kuliah <span className="text-[#FF2D75]">*</span>
                            </label>
                            <select
                              value={isCustomCourse ? "Kustom" : noteCourse}
                              onChange={(e) => {
                                if (e.target.value === "Kustom") {
                                  setIsCustomCourse(true);
                                } else {
                                  setIsCustomCourse(false);
                                  setNoteCourse(e.target.value);
                                  if (courses) {
                                    const foundCourse = courses.find((c) => c.name === e.target.value);
                                    if (foundCourse) {
                                      setNoteLecturer(foundCourse.lecturer || "");
                                    }
                                  }
                                }
                              }}
                              className="w-full h-10 px-3 text-ellipsis border border-slate-200 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/25 focus:outline-hidden rounded-xl font-semibold bg-slate-50 text-slate-800 cursor-pointer text-sm transition-all shadow-3xs"
                            >
                              {courses && courses.length > 0 ? (
                                courses.map((c) => (
                                  <option key={c.id} value={c.name}>
                                    {c.name}
                                  </option>
                                ))
                              ) : agenda && agenda.length > 0 ? (
                                agenda.map((a) => (
                                  <option key={a.id} value={a.title}>
                                    {a.title}
                                  </option>
                                ))
                              ) : (
                                <option value="">-- Pilih Mata Kuliah --</option>
                              )}
                              <option value="Kustom">+ Tambah Mata Kuliah Kustom...</option>
                            </select>
                          </div>

                          {isCustomCourse && (
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-600">
                                Nama Mata Kuliah Baru <span className="text-[#FF2D75]">*</span>
                              </label>
                              <BufferedInput
                                type="text"
                                value={customCourseTitle}
                                onValueChange={setCustomCourseTitle}
                                placeholder="Contoh: Rekayasa Perangkat Lunak"
                                className="w-full h-10 px-3 border border-slate-200 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/25 focus:outline-hidden rounded-xl font-semibold bg-slate-50 text-slate-800 text-sm transition-all shadow-3xs placeholder-slate-400"
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-600">
                                Tanggal Pertemuan <span className="text-[#FF2D75]">*</span>
                              </label>
                              <div className="relative flex items-center">
                                <input
                                  type="date"
                                  value={noteDate}
                                  onChange={(e) => setNoteDate(e.target.value)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    openDatePicker();
                                  }}
                                  className="w-full h-10 pl-3 pr-14 border border-slate-200 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/25 focus:outline-hidden rounded-xl font-semibold bg-slate-50 text-slate-800 cursor-pointer text-sm transition-all shadow-3xs select-none hide-native-picker-icon"
                                />
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  aria-label="Pilih tanggal pertemuan"
                                  onClick={openDatePicker}
                                  className="absolute right-2.5 flex items-center gap-1 text-slate-500 hover:text-pink-600 transition-colors p-1 rounded-md hover:bg-pink-50 cursor-pointer"
                                  title="Klik untuk memilih tanggal pertemuan"
                                >
                                  <Calendar className="w-3.5 h-3.5 pointer-events-none" />
                                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 pointer-events-none" />
                                </button>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="block text-xs font-bold text-slate-600">
                                Topik Pembahasan <span className="text-[#FF2D75]">*</span>
                              </label>
                              <BufferedInput
                                type="text"
                                value={noteTopic}
                                onValueChange={setNoteTopic}
                                placeholder="Contoh: Hipotesis Testing & P-Value"
                                className="w-full h-10 px-3 border border-slate-200 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/25 focus:outline-hidden rounded-xl font-semibold bg-slate-50 text-slate-800 text-sm transition-all shadow-3xs placeholder-slate-400"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600">
                              Dosen Pengampu / Pembicara
                            </label>
                            <BufferedInput
                              type="text"
                              value={noteLecturer}
                              onValueChange={setNoteLecturer}
                              placeholder="Nama Dosen..."
                              className="w-full h-10 px-3 border border-slate-200 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/25 focus:outline-hidden rounded-xl font-semibold bg-slate-50 text-slate-800 text-sm transition-all shadow-3xs placeholder-slate-400"
                            />
                          </div>

                          <div>
                            <label className="block mb-2 text-xs font-bold text-slate-600">
                              Isi Catatan Materi <span className="text-[#FF2D75]">*</span>
                            </label>

                            <div className={`border border-slate-200 rounded-inner overflow-hidden focus-within:border-sky-400 focus-within:ring-3 focus-within:ring-sky-400/25 bg-white transition-all ${isEditorExpanded ? "absolute inset-6 z-20 flex flex-col shadow-xl" : "shadow-3xs"}`}>
                              <div className="flex flex-wrap items-center justify-between gap-1 p-2 bg-slate-50 border-b border-slate-100 text-slate-700">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => formatText(setNoteContent, noteContent, "bold", "teks-suara-textarea")}
                                    className="w-8 h-8 bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-800 hover:text-[#FF2D75] rounded-lg flex items-center justify-center font-bold text-xs cursor-pointer transition-all"
                                    title="Tebal (Bold)"
                                  >
                                    B
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => formatText(setNoteContent, noteContent, "italic", "teks-suara-textarea")}
                                    className="w-8 h-8 bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-800 hover:text-[#FF2D75] rounded-lg flex items-center justify-center italic font-serif text-xs cursor-pointer transition-all"
                                    title="Miring (Italic)"
                                  >
                                    I
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => formatText(setNoteContent, noteContent, "underline", "teks-suara-textarea")}
                                    className="w-8 h-8 bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-800 hover:text-[#FF2D75] rounded-lg flex items-center justify-center underline text-xs cursor-pointer transition-all"
                                    title="Garis Bawah (Underline)"
                                  >
                                    U
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => formatText(setNoteContent, noteContent, "bullet", "teks-suara-textarea")}
                                    className="px-3 h-8 bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-800 hover:text-[#FF2D75] rounded-lg flex items-center justify-center gap-1 text-xs font-bold cursor-pointer transition-all"
                                    title="Daftar Poin"
                                  >
                                    <List size={12} />
                                    Daftar
                                  </button>
                                </div>

                                <div className="flex items-center gap-2">
                                  {isEditorExpanded && isRecording && (
                                    <span className="text-xs font-black text-white bg-red-600 px-3 py-1 rounded-full animate-pulse">
                                      Live {formatRecordingTime(recordingSeconds)}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={handleCopyNoteContent}
                                    disabled={!noteContent.trim()}
                                    className="w-8 h-8 bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-600 hover:text-[#FF2D75] rounded-lg flex items-center justify-center cursor-pointer transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-slate-200 disabled:hover:text-slate-600"
                                    title={isNoteCopied ? "Tersalin!" : "Salin isi catatan"}
                                    aria-label="Salin isi catatan"
                                  >
                                    {isNoteCopied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setIsEditorExpanded((v) => !v)}
                                    className="w-8 h-8 bg-white hover:bg-pink-50 border border-slate-200 hover:border-pink-200 text-slate-600 hover:text-[#FF2D75] rounded-lg flex items-center justify-center cursor-pointer transition-all"
                                    title={isEditorExpanded ? "Perkecil editor (Esc)" : "Perlebar editor"}
                                    aria-label={isEditorExpanded ? "Perkecil editor" : "Perlebar editor"}
                                  >
                                    {isEditorExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                                  </button>
                                </div>
                              </div>

                              <BufferedTextarea
                                id="teks-suara-textarea"
                                value={noteContent}
                                onValueChange={setNoteContent}
                                placeholder="Tuliskan ringkasan materi perkuliahan, rumus, definisi konsep, atau kutipan dosen..."
                                className={`w-full p-4 focus:outline-hidden font-normal text-slate-800 leading-relaxed font-sans bg-transparent ${isEditorExpanded ? "flex-1 min-h-0 resize-none text-base" : "text-sm min-h-[160px] resize-y"}`}
                              />
                            </div>

                            <div className="flex flex-wrap gap-2 mt-1">
                              <button
                                type="button"
                                onClick={() => applyTemplateStructure("general")}
                                className="px-4 h-8 bg-white hover:bg-pink-50 text-[#FF2D75] border border-pink-200 rounded-full text-xs font-bold transition-all cursor-pointer"
                              >
                                + Templat Rangkuman
                              </button>
                              <button
                                type="button"
                                onClick={() => applyTemplateStructure("points")}
                                className="px-4 h-8 bg-white hover:bg-pink-50 text-[#FF2D75] border border-pink-200 rounded-full text-xs font-bold transition-all cursor-pointer"
                              >
                                + Poin Penting
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-xs font-bold text-slate-600">
                              Label / Tag <span className="text-slate-500 font-medium">(opsional, pisahkan dengan koma)</span>
                            </label>
                            <div className="relative">
                              <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                              <BufferedInput
                                type="text"
                                value={noteTagsRaw}
                                onValueChange={setNoteTagsRaw}
                                placeholder="Contoh: Teori, Ujian, Rumus, Praktikum"
                                className="w-full h-10 pl-9 pr-3 border border-slate-200 focus:border-sky-400 focus:ring-3 focus:ring-sky-400/25 focus:outline-hidden rounded-xl font-semibold bg-slate-50 text-slate-800 text-sm transition-all shadow-3xs placeholder-slate-400"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-6 py-4 bg-white border-t border-slate-100 flex flex-wrap justify-end items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (isRecording) {
                          alert("Perekaman Suara Teks belum selesai! Harap hentikan rekaman live terlebih dahulu sebelum membatalkan.");
                        } else {
                          setShowAddNoteModal(false);
                        }
                      }}
                      className="h-10 px-5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 bg-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="h-10 px-5 bg-gradient-to-r from-[#FF2D75] via-pink-500 to-rose-500 hover:opacity-95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md shadow-pink-500/25 active:scale-[0.98]"
                    >
                      Simpan Catatan
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}

          {/* POP UP UNGGAH AUDIO */}
          {isUploadDialogOpen && (
            <div
              key="upload-audio-dialog"
              className="fixed inset-0 flex items-center justify-center z-[99999] p-4"
              onDragEnter={(e) => {
                e.preventDefault();
                dragCounterRef.current += 1;
                setIsDraggingAudio(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
                if (dragCounterRef.current === 0) setIsDraggingAudio(false);
              }}
              onDrop={(e) => {
                dragCounterRef.current = 0;
                handleAudioDrop(e);
              }}
            >
              <ModalBackdrop />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="upload-audio-title"
                className="relative z-10 bg-white rounded-panel w-full max-w-2xl border border-slate-200 ring-1 ring-black/5 overflow-hidden text-left flex flex-col"
              >
                <div className="px-6 pt-6 pb-5">
                  <h3
                    id="upload-audio-title"
                    className="font-extrabold font-display text-slate-900 text-xl sm:text-2xl tracking-tight leading-tight"
                  >
                    Unggah Audio
                  </h3>
                  <p className="text-sm text-slate-600 font-medium mt-2 leading-normal">
                    Support:{" "}
                    <code className="font-mono text-xs font-semibold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-md">
                      {SUPPORTED_AUDIO_LABEL}
                    </code>
                  </p>
                </div>

                <div className="px-6 pb-6">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => audioUploadInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        audioUploadInputRef.current?.click();
                      }
                    }}
                    className={`min-h-[220px] sm:min-h-[300px] flex flex-col items-center justify-center rounded-inner border-2 border-dashed px-6 py-10 text-center cursor-pointer transition-colors duration-150 focus:outline-hidden focus-visible:border-sky-400 ${
                      isDraggingAudio
                        ? "border-sky-400 bg-sky-50"
                        : "border-slate-300 bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    <p className="text-sm font-extrabold text-slate-900">
                      {isDraggingAudio ? "Lepaskan berkas di sini" : "Tarik dan lepas berkas audio di sini"}
                    </p>
                    <p className="text-xs font-medium text-slate-500 mt-2">atau klik area ini untuk memilih berkas</p>
                  </div>
                  {uploadError && <p className="text-xs font-semibold text-red-600 mt-3 leading-normal">{uploadError}</p>}
                </div>

                <div className="px-6 py-4 bg-white border-t border-slate-100 flex justify-end items-center gap-2">
                  <button
                    type="button"
                    onClick={closeUploadDialog}
                    className="h-10 px-5 text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 bg-white rounded-xl text-xs font-bold transition-all flex items-center justify-center cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* BANNER REKAMAN MINIMIZED */}
          {isMinimized && !showAddNoteModal && (
            <motion.div
              key="recording-minimized-banner"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="fixed inset-x-0 bottom-4 z-[99998] px-4 flex justify-center pointer-events-none"
            >
              <div
                className={`pointer-events-auto w-full max-w-3xl rounded-card p-4 flex flex-wrap items-center justify-between gap-4 shadow-lg ${
                  isRecording
                    ? "bg-gradient-to-r from-rose-500 via-[#FF2D75] to-pink-500 text-white shadow-pink-500/30"
                    : "bg-white text-slate-900 border border-pink-200 shadow-pink-500/10"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="relative flex h-3 w-3 shrink-0">
                    {isRecording && !isPaused && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${isRecording ? "bg-white" : "bg-[#FF2D75]"}`}></span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs tracking-wide">
                      {isRecording
                        ? `Perekaman Suara Dosen ${isPaused ? "Dijeda" : "Aktif"} • ${formatRecordingTime(recordingSeconds)}`
                        : "Rekaman selesai • belum disimpan"}
                    </p>
                    <p className={`text-xs font-medium mt-1 ${isRecording ? "text-pink-100" : "text-slate-600"}`}>
                      {isRecording
                        ? recordingModeRef.current === "upload"
                          ? recordingStatus
                          : "AI sedang menyimak audio secara langsung untuk menghasilkan transkrip."
                        : "Buka draf, sisipkan transkrip, lalu tekan Simpan Catatan untuk menutup peringatan ini."}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isRecording && (
                    <button
                      type="button"
                      onClick={stopAllRecordingActivity}
                      className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      Hentikan Rekam
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRestoreModal}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                      isRecording
                        ? "bg-white text-[#FF2D75] hover:bg-pink-50"
                        : "bg-[#FF2D75] text-white hover:bg-pink-600"
                    }`}
                  >
                    Buka Draf
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* MODAL DETAIL CATATAN (BACA LENGKAP) */}
          {selectedNote && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 overflow-y-auto">
              <ModalBackdrop />
              <div className="relative z-10 bg-white rounded-panel w-full max-w-2xl border border-slate-200 ring-1 ring-black/5 overflow-hidden text-left max-h-[90vh] flex flex-col">
                <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF2D75]">
                      <BookOpen size={14} /> Detail Catatan Kuliah
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 mt-1">{selectedNote.topic}</h3>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">
                      {selectedNote.courseTitle} • {selectedNote.date} • {selectedNote.lecturerName || "-"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNote(null)}
                    className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto flex-1">
                  {renderFormattedText(selectedNote.content)}
                </div>
                <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditNoteModal(selectedNote)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Edit Catatan
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedNote(null)}
                    className="h-9 px-4 rounded-xl bg-[#FF2D75] hover:bg-pink-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL KONFIRMASI HAPUS */}
          {deleteConfirm && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
              <ModalBackdrop />
              <div className="relative z-10 bg-white rounded-panel w-full max-w-sm border border-slate-200 p-6 text-left shadow-xl">
                <h4 className="text-base font-extrabold text-slate-900">Hapus Catatan?</h4>
                <p className="text-xs text-slate-600 font-medium mt-2">
                  Catatan yang dihapus tidak dapat dikembalikan lagi.
                </p>
                <div className="flex justify-end gap-2 mt-5">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirm(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(deleteConfirm.id)}
                    className="h-9 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL DATE PICKER SEDERHANA */}
          {isDatePickerOpen && (
            <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4">
              <ModalBackdrop />
              <div className="relative z-10 bg-white rounded-panel w-full max-w-sm border border-slate-200 p-4 text-left shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (pickerViewMonth === 0) {
                        setPickerViewMonth(11);
                        setPickerViewYear((y) => y - 1);
                      } else {
                        setPickerViewMonth((m) => m - 1);
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                    aria-label="Bulan sebelumnya"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-sm font-extrabold text-slate-800">
                    {monthNames[pickerViewMonth]} {pickerViewYear}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (pickerViewMonth === 11) {
                        setPickerViewMonth(0);
                        setPickerViewYear((y) => y + 1);
                      } else {
                        setPickerViewMonth((m) => m + 1);
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                    aria-label="Bulan berikutnya"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-500 mb-1">
                  <span>Min</span>
                  <span>Sen</span>
                  <span>Sel</span>
                  <span>Rab</span>
                  <span>Kam</span>
                  <span>Jum</span>
                  <span>Sab</span>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: new Date(pickerViewYear, pickerViewMonth, 1).getDay() }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-8" />
                  ))}
                  {Array.from({ length: new Date(pickerViewYear, pickerViewMonth + 1, 0).getDate() }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${pickerViewYear}-${String(pickerViewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const isSelected = noteDate === dateStr;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          setNoteDate(dateStr);
                          setIsDatePickerOpen(false);
                        }}
                        className={`h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#FF2D75] text-white"
                            : "hover:bg-pink-50 text-slate-700"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen(false)}
                    className="h-8 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

export default TeksSuaraView;