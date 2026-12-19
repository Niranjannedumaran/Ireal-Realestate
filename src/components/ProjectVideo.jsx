import { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

/**
 * ProjectVideo — custom video player
 * - No download button
 * - Volume control
 * - Playback speed
 * - Play/pause overlay
 * - Right-click disabled
 */
export default function ProjectVideo({ src, poster, autoplay = false, className = '' }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(autoplay);
  const [muted, setMuted] = useState(autoplay); // autoplay = starts muted
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(autoplay ? 0 : 1);
  const [speed, setSpeed] = useState(1);
  const [showControls, setShowControls] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const hideTimer = useRef(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (autoplay) {
      v.muted = true;
      v.volume = 0;
      v.play().catch(() => {});
    }
    return () => clearTimeout(hideTimer.current);
  }, [autoplay]);

  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); }
    else { v.pause(); setPlaying(false); }
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    if (muted || v.volume === 0) {
      v.muted = false;
      v.volume = volume > 0 ? volume : 0.8;
      setVolume(v.volume);
      setMuted(false);
    } else {
      v.muted = true;
      setMuted(true);
    }
  }

  function onVolumeChange(e) {
    const v = videoRef.current;
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (v) { v.volume = val; v.muted = val === 0; }
    setMuted(val === 0);
  }

  function onTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setCurrent(v.currentTime);
    setProgress((v.currentTime / v.duration) * 100);
  }

  function onSeek(e) {
    const v = videoRef.current;
    if (!v) return;
    const val = parseFloat(e.target.value);
    v.currentTime = (val / 100) * v.duration;
    setProgress(val);
  }

  function onSpeedChange(e) {
    const val = parseFloat(e.target.value);
    setSpeed(val);
    if (videoRef.current) videoRef.current.playbackRate = val;
  }

  function showCtrl() {
    setShowControls(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 3000);
  }

  return (
    <div
      className={`relative bg-black overflow-hidden group ${className}`}
      onMouseMove={showCtrl}
      onTouchStart={showCtrl}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted={autoplay}
        playsInline
        loop={autoplay}
        preload="metadata"
        className="w-full h-full object-cover"
        controlsList="nodownload nofullscreen"
        disablePictureInPicture
        onContextMenu={e => e.preventDefault()}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={e => setDuration(e.target.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={!autoplay ? togglePlay : undefined}
        aria-label="Project video"
      />

      {/* Play/Pause overlay (non-autoplay only) */}
      {!autoplay && (
        <div
          onClick={togglePlay}
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center cursor-pointer transition-opacity duration-300 ${
            playing && !showControls ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {!playing && (
            <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <Play className="w-6 h-6 text-white ml-1" />
            </div>
          )}
        </div>
      )}

      {/* Mute toggle for autoplay (always visible) */}
      {autoplay && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Turn on video sound' : 'Mute video sound'}
          title={muted ? 'Turn on sound' : 'Mute'}
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center border border-white/20 hover:bg-black/80 transition-colors"
        >
          {muted ? <VolumeX className="w-4 h-4 text-white" aria-hidden="true" /> : <Volume2 className="w-4 h-4 text-white" aria-hidden="true" />}
        </button>
      )}

      {/* Controls bar (non-autoplay) */}
      {!autoplay && (
        <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-2 pt-6 transition-opacity duration-300 ${
          showControls || !playing ? 'opacity-100' : 'opacity-0'
        }`}>
          {/* Progress bar */}
          <input
            type="range" min={0} max={100} step={0.1}
            value={progress}
            onChange={onSeek}
            aria-label="Seek video"
            className="w-full h-1 mb-2 cursor-pointer accent-amber-500"
            style={{ accentColor: '#C98B32' }}
          />

          <div className="flex items-center justify-between gap-2">
            {/* Left: play + time */}
            <div className="flex items-center gap-2">
              <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause video' : 'Play video'} className="text-white hover:text-amber-400 transition-colors">
                {playing
                  ? <Pause className="w-4 h-4" aria-hidden="true" />
                  : <Play className="w-4 h-4" aria-hidden="true" />
                }
              </button>
              <span className="text-[10px] text-stone-300 font-mono">
                {fmt(current)} / {fmt(duration)}
              </span>
            </div>

            {/* Right: volume + speed */}
            <div className="flex items-center gap-3">
              {/* Volume */}
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={toggleMute} aria-label={muted || volume === 0 ? 'Unmute video' : 'Mute video'} className="text-white hover:text-amber-400 transition-colors">
                  {muted || volume === 0
                    ? <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                    : <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  }
                </button>
                <input
                  type="range" min={0} max={1} step={0.05}
                  value={muted ? 0 : volume}
                  onChange={onVolumeChange}
                  aria-label="Video volume"
                  className="w-14 h-1 cursor-pointer"
                  style={{ accentColor: '#C98B32' }}
                />
              </div>

              {/* Speed */}
              <select
                value={speed}
                onChange={onSpeedChange}
                aria-label="Playback speed"
                className="text-[10px] bg-black/60 text-white border border-white/20 rounded px-1 py-0.5 cursor-pointer focus:outline-none"
              >
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => (
                  <option key={s} value={s}>{s}x</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
