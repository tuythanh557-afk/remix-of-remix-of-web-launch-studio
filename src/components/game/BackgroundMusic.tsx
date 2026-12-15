import { LoaderCircle, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import chorus from "@/assets/dai-mong-quy-chorus.mp3.asset.json";
import { mediaUrl } from "@/lib/media";

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio || loading) return;
    setError(false);
    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
      return;
    }
    setLoading(true);
    audio.volume = 0.2;
    try {
      await audio.play();
      setPlaying(!audio.paused);
    } catch {
      setError(true);
      setPlaying(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative shrink-0">
      <audio
        ref={audioRef}
        src={mediaUrl(chorus)}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setError(true);
          setPlaying(false);
          setLoading(false);
        }}
      />
      <button
        type="button"
        aria-label={playing ? "Tắt nhạc nền" : "Bật nhạc nền"}
        aria-pressed={playing}
        aria-busy={loading}
        disabled={loading}
        title="Đại Mộng Quy · Điệp khúc 1:08–1:40"
        onClick={() => void toggle()}
        className="flex h-10 w-10 items-center justify-center rounded border border-gold/35 bg-jade text-gold-bright transition hover:bg-jade-light disabled:cursor-wait"
      >
        {loading ? (
          <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
        ) : playing ? (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      {error ? (
        <p role="status" className="absolute right-0 top-12 z-40 w-56 rounded border border-gold/40 bg-jade p-3 text-xs text-silk shadow-lg">
          Chưa phát được nhạc. Bạn chạm nút nhạc để thử lại.
        </p>
      ) : null}
    </div>
  );
}