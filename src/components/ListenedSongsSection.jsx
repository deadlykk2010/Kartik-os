import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Disc3,
  FolderOpen
} from "lucide-react";
import localTracks from "virtual:music-library";

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Listened Songs section: auto-discovers audio files placed inside the
 * project-root music/ folder via virtual:music-library.
 */
export default function ListenedSongsSection() {
  const tracks = useMemo(
    () => (Array.isArray(localTracks) ? localTracks : []),
    []
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [barLevels, setBarLevels] = useState([18, 34, 24, 48, 28, 42, 22, 36]);

  const audioRef = useRef(null);
  const activeTrack =
    tracks.length > 0 ? tracks[activeIdx % tracks.length] : null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
    audio.loop = loop;
  }, [volume, muted, loop]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    if (playing) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [activeTrack, playing]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setBarLevels(
        Array.from({ length: 8 }, (_, idx) =>
          Math.round(20 + Math.abs(Math.sin(Date.now() * 0.005 + idx * 0.9)) * 74)
        )
      );
    }, 160);
    return () => clearInterval(id);
  }, [playing]);

  const selectTrack = (idx, autoPlay = true) => {
    setActiveIdx(idx);
    setCurrentTime(0);
    setDuration(0);
    if (autoPlay) setPlaying(true);
  };

  const handleSeek = (val) => {
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const stepTrack = (delta) => {
    if (!tracks.length) return;
    const next = (activeIdx + delta + tracks.length) % tracks.length;
    selectTrack(next, playing);
  };

  return (
    <section
      id="music"
      className="py-16 sm:py-24 px-4 sm:px-6 bg-[#131518] text-[#EDEDED] border-b border-white/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-mono text-xs text-[#E06D53] mb-2">
              06 · Listened songs
            </div>
            <h2 className="text-2xl sm:text-5xl font-semibold tracking-tight text-white">
              Late-night listening room
            </h2>
          </div>

          <div className="font-mono text-xs text-[#A3A8B2] px-3 py-2 rounded-lg border border-white/10 bg-[#1A1D22] inline-flex items-center gap-2 self-start md:self-auto">
            <FolderOpen className="w-3.5 h-3.5 text-[#E06D53]" />
            <span className="tabular-nums">
              {tracks.length > 0
                ? `${tracks.length} song${tracks.length > 1 ? "s" : ""} in music/`
                : "Drop audio files in music/"}
            </span>
          </div>
        </div>

        <audio
          ref={audioRef}
          src={activeTrack?.src}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => {
            if (!loop) stepTrack(1);
          }}
        />

        {tracks.length === 0 ? (
          <div className="rounded-2xl border border-white/12 bg-[#1A1D22] p-8 text-center">
            <p className="text-sm text-[#EDEDED]">
              No songs found in <code className="text-[#E06D53]">kartik-os/music/</code> yet.
            </p>
            <p className="font-mono text-xs text-[#A3A8B2] mt-2">
              Drop .mp3, .m4a, .wav, or .flac files into the root music/ folder to play them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 5 Cols: Active Audio Deck */}
            <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#1A1D22] p-5 sm:p-6 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between font-mono text-xs text-[#A3A8B2] mb-4">
                  <span className="inline-flex items-center gap-2">
                    <Disc3
                      className={
                        "w-4 h-4 text-[#E06D53] " + (playing ? "animate-spin" : "")
                      }
                    />
                    <span>Now playing</span>
                  </span>
                  <span className="tabular-nums">
                    {String(activeIdx + 1).padStart(2, "0")} /{" "}
                    {String(tracks.length).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="text-2xl font-semibold text-white truncate">
                  {activeTrack?.title}
                </h3>
                <p className="font-mono text-xs text-[#A3A8B2] mt-1 truncate">
                  {activeTrack?.artist}
                </p>

                {/* Frequency Bars */}
                <div
                  aria-hidden="true"
                  className="mt-6 h-16 rounded-xl border border-white/10 bg-[#111317] px-4 flex items-end justify-between gap-2 pb-3"
                >
                  {barLevels.map((lvl, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-sm transition-[height] duration-150"
                      style={{
                        height: `${playing ? lvl : 16}%`,
                        backgroundColor: idx % 3 === 0 ? "#C84B31" : "#EDEDED"
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="song-scrub" className="sr-only">
                    Seek playback position
                  </label>
                  <input
                    id="song-scrub"
                    type="range"
                    min="0"
                    max={Math.max(1, Math.floor(duration || 100))}
                    value={Math.min(
                      Math.floor(currentTime),
                      Math.max(1, Math.floor(duration || 100))
                    )}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    className="w-full accent-[#C84B31] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-xs text-[#A3A8B2] tabular-nums mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setLoop((l) => !l)}
                    aria-label="Toggle repeat"
                    aria-pressed={loop}
                    className={
                      "min-w-[42px] min-h-[42px] rounded-lg border flex items-center justify-center cursor-pointer transition-[color,border-color] duration-150 " +
                      (loop
                        ? "border-[#E06D53] text-[#E06D53] bg-[#111317]"
                        : "border-white/10 text-[#A3A8B2] bg-[#111317] hover:text-white")
                    }
                  >
                    <Repeat className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepTrack(-1)}
                      aria-label="Previous track"
                      className="min-w-[44px] min-h-[44px] rounded-lg border border-white/12 bg-[#111317] hover:border-white/35 text-white flex items-center justify-center cursor-pointer"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? "Pause track" : "Play track"}
                      className="min-w-[54px] min-h-[44px] px-4 rounded-lg bg-[#C84B31] hover:bg-[#B23F27] text-[#FAF8F3] flex items-center justify-center cursor-pointer active:scale-[0.97]"
                    >
                      {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => stepTrack(1)}
                      aria-label="Next track"
                      className="min-w-[44px] min-h-[44px] rounded-lg border border-white/12 bg-[#111317] hover:border-white/35 text-white flex items-center justify-center cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? "Unmute" : "Mute"}
                    className="min-w-[42px] min-h-[42px] rounded-lg border border-white/10 bg-[#111317] text-[#A3A8B2] hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <label htmlFor="song-volume" className="font-mono text-[11px] text-[#A3A8B2] shrink-0">
                    Vol
                  </label>
                  <input
                    id="song-volume"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    className="w-full accent-[#FAF8F3] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Playlist Queue */}
            <div className="lg:col-span-7 rounded-2xl border border-white/12 bg-[#1A1D22] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between font-mono text-xs text-[#A3A8B2] mb-4">
                  <span>Playlist queue</span>
                  <span className="tabular-nums">{tracks.length} tracks</span>
                </div>

                <div className="space-y-2.5">
                  {tracks.map((track, idx) => {
                    const isCurrent = idx === activeIdx;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => selectTrack(idx, true)}
                        className={
                          "w-full min-h-[60px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer transition-[background-color,border-color] duration-150 " +
                          (isCurrent
                            ? "bg-[#232831] border-[#E06D53]/70"
                            : "bg-[#131518] border-white/10 hover:border-white/25")
                        }
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={
                              "font-mono text-xs tabular-nums shrink-0 " +
                              (isCurrent ? "text-[#E06D53]" : "text-[#76726A]")
                            }
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm sm:text-base font-medium text-white truncate">
                              {track.title}
                            </div>
                            <div className="font-mono text-xs text-[#A3A8B2] truncate">
                              {track.artist}
                            </div>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded border border-white/10 bg-[#1A1D22] font-mono text-[11px] text-[#A3A8B2] shrink-0">
                          {isCurrent && playing ? "Playing" : "Audio"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 font-mono text-xs text-[#A3A8B2] leading-relaxed">
                Drop more <code className="text-white">.mp3</code>,{" "}
                <code className="text-white">.m4a</code>,{" "}
                <code className="text-white">.wav</code>, or{" "}
                <code className="text-white">.flac</code> files into{" "}
                <code className="text-[#E06D53]">kartik-os/music/</code> anytime — they load automatically.
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
