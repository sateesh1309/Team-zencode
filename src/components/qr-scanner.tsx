import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

type Props = {
  open: boolean;
  onClose: () => void;
  onResult: (text: string) => void;
};

/** Real device-camera QR scanner. Prefers the rear camera and releases it on close. */
export function QrScanner({ open, onClose, onResult }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const doneRef = useRef(false);
  const [status, setStatus] = useState("Starting camera…");
  const [error, setError] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const close = useCallback(() => {
    stop();
    onClose();
  }, [stop, onClose]);

  useEffect(() => {
    if (!open) return;
    doneRef.current = false;
    setError(null);
    setStatus("Starting camera…");

    let cancelled = false;

    async function start() {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setError("This device or browser does not support camera scanning. Enter the room code instead.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        video.setAttribute("playsinline", "true");
        await video.play();
        setStatus("Scanning…");
        tick();
      } catch (err) {
        const name = (err as { name?: string })?.name;
        if (name === "NotAllowedError" || name === "SecurityError") {
          setError(
            "Camera permission is required to scan the QR code. You can still enter the room code manually.",
          );
        } else if (name === "NotFoundError" || name === "OverconstrainedError") {
          setError("No camera was found on this device. Enter the room code manually instead.");
        } else {
          setError("The camera could not be started. Enter the room code manually instead.");
        }
      }
    }

    function tick() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || doneRef.current) return;
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        const w = video.videoWidth;
        const h = video.videoHeight;
        if (w && h) {
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h);
            const image = ctx.getImageData(0, 0, w, h);
            const result = jsQR(image.data, w, h, { inversionAttempts: "dontInvert" });
            if (result?.data && !doneRef.current) {
              doneRef.current = true;
              setStatus("Room detected. Joining…");
              stop();
              onResult(result.data);
              return;
            }
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    }

    start();
    return () => {
      cancelled = true;
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-navy/95 p-4 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-gold">Scan room QR</p>
          <button
            onClick={close}
            className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white ring-1 ring-white/15"
          >
            Close
          </button>
        </div>

        <div className="relative mt-4 flex-1 overflow-hidden rounded-3xl bg-black">
          <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
          <canvas ref={canvasRef} className="hidden" />
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="h-56 w-56 rounded-2xl border-2 border-gold/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
          </div>
        </div>

        {error ? (
          <p className="mt-4 rounded-xl bg-destructive/15 px-4 py-3 text-sm font-semibold text-white">
            {error}
          </p>
        ) : (
          <p className="mt-4 text-center text-sm font-semibold text-white/80">{status}</p>
        )}

        <button
          onClick={close}
          className="mt-4 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
