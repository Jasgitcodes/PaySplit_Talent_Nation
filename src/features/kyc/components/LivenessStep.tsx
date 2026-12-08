import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { getErrorMessage } from '../../../lib/api-error';
import { Button } from '../../../components/ui/Button';

/**
 * Uploading a stored photo defeats a liveness check, so the file fallback is off unless
 * explicitly enabled (e.g. for QA on devices without a camera).
 */
const ALLOW_SELFIE_UPLOAD = import.meta.env.VITE_ALLOW_SELFIE_UPLOAD === 'true';

const UNSUPPORTED_MESSAGE = ALLOW_SELFIE_UPLOAD
  ? 'Camera access is not supported in this browser. You can upload a selfie below.'
  : 'Camera access is not supported in this browser. Open PaySplit in an up-to-date browser on a device with a camera.';
const DENIED_MESSAGE = ALLOW_SELFIE_UPLOAD
  ? 'Camera permission was denied or unavailable. Allow camera access or upload a clear selfie.'
  : 'Camera permission was denied or unavailable. Allow camera access in your browser settings, then try again.';

interface LivenessStepProps {
  onSubmit: (selfie: File | Blob) => void;
  isSubmitting: boolean;
  submitError: unknown;
}

export function LivenessStep({ onSubmit, isSubmitting, submitError }: LivenessStepProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const errorMessage =
    validationError ??
    (submitError ? getErrorMessage(submitError, 'Liveness verification failed.') : null) ??
    cameraError;

  // Free the previous preview's memory whenever it is replaced or the step unmounts.
  useEffect(() => {
    if (!capturedPreview) return;
    return () => URL.revokeObjectURL(capturedPreview);
  }, [capturedPreview]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const initCamera = useCallback(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(UNSUPPORTED_MESSAGE);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraError(null);
        setCameraReady(true);
      })
      .catch(() => {
        setCameraError(DENIED_MESSAGE);
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setCameraError(UNSUPPORTED_MESSAGE);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraError(null);
        setCameraReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError(DENIED_MESSAGE);
        }
      });

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleTakeShot = async () => {
    setValidationError(null);

    // If user already captured or uploaded a selfie, submit it
    if (capturedBlob) {
      onSubmit(capturedBlob);
      return;
    }

    // Capture frame from live video
    const video = videoRef.current;
    if (!video || !cameraReady) {
      fileInputRef.current?.click();
      return;
    }

    const canvas = document.createElement('canvas');
    const size = Math.min(video.videoWidth || 640, video.videoHeight || 640);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sx = ((video.videoWidth || size) - size) / 2;
    const sy = ((video.videoHeight || size) - size) / 2;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9),
    );
    if (!blob) return;

    setCapturedBlob(blob);
    setCapturedPreview(URL.createObjectURL(blob));
    stopCamera();

    // Immediately submit on "Take shot" just like the Figma flow
    onSubmit(blob);
  };

  const handleFallbackUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (!ALLOW_SELFIE_UPLOAD) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setValidationError('Selfie must be 2MB or smaller.');
      return;
    }
    setValidationError(null);
    setCapturedBlob(file);
    setCapturedPreview(URL.createObjectURL(file));
    stopCamera();
  };

  const handleRetake = () => {
    setCapturedBlob(null);
    setCapturedPreview(null);
    setValidationError(null);
    setCameraError(null);
    initCamera();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          Biometric Liveness Verification
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Ensure you are in good lighting. Look directly into the camera frame.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger-strong"
        >
          {errorMessage}
        </div>
      )}

      {/* Camera / Oval Preview Frame matching KYC-3.png */}
      <div className="flex flex-col items-center">
        <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-2xl bg-surface-muted">
          <div className="relative h-52 w-52 overflow-hidden rounded-full border-4 border-success bg-ink shadow-md">
            {capturedPreview ? (
              <img
                src={capturedPreview}
                alt="Captured selfie"
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                aria-label="Camera preview"
                className="h-full w-full object-cover -scale-x-100"
              />
            )}
          </div>
        </div>
        <p className="mt-3 text-xs font-medium text-ink-label">
          Position your face inside the oval
        </p>
      </div>

      {ALLOW_SELFIE_UPLOAD && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          capture="user"
          className="hidden"
          onChange={handleFallbackUpload}
        />
      )}

      <div className="space-y-2.5">
        <Button type="button" fullWidth isLoading={isSubmitting} onClick={handleTakeShot}>
          {capturedBlob ? 'Submit selfie' : 'Take shot'}
        </Button>

        <div className="flex items-center justify-center gap-4 text-xs text-ink-muted">
          {capturedBlob ? (
            <button
              type="button"
              onClick={handleRetake}
              className="font-medium text-brand hover:underline"
            >
              Retake photo
            </button>
          ) : !ALLOW_SELFIE_UPLOAD ? (
            cameraError && (
              <button type="button" onClick={handleRetake} className="font-medium text-brand hover:underline">
                Try camera again
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="font-medium text-ink-secondary hover:text-ink underline underline-offset-4"
            >
              Upload selfie instead
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
