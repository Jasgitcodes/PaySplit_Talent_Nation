import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Button } from '../../../components/ui/Button';

interface LivenessStepProps {
  onSubmit: (selfie: File | Blob) => Promise<void>;
}

export function LivenessStep({ onSubmit }: LivenessStepProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const initCamera = useCallback(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera access is not supported in this browser. You can upload a selfie below.',
      );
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
        setCameraError(
          'Camera permission was denied or unavailable. Allow camera access or upload a clear selfie.',
        );
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setCameraError(
            'Camera access is not supported in this browser. You can upload a selfie below.',
          );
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
          setCameraError(
            'Camera permission was denied or unavailable. Allow camera access or upload a clear selfie.',
          );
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
    setSubmitError(null);

    // If user already captured or uploaded a selfie, submit it
    if (capturedBlob) {
      setIsSubmitting(true);
      try {
        await onSubmit(capturedBlob);
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : 'Liveness verification failed.');
      } finally {
        setIsSubmitting(false);
      }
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
    setIsSubmitting(true);
    try {
      await onSubmit(blob);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Liveness verification failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFallbackUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSubmitError('Selfie must be 2MB or smaller.');
      return;
    }
    setSubmitError(null);
    setCapturedBlob(file);
    setCapturedPreview(URL.createObjectURL(file));
    stopCamera();
  };

  const handleRetake = () => {
    setCapturedBlob(null);
    setCapturedPreview(null);
    setSubmitError(null);
    setCameraError(null);
    initCamera();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[#101828]">
          Biometric Liveness Verification
        </h2>
        <p className="mt-1 text-sm text-[#475467]">
          Ensure you are in good lighting. Look directly into the camera frame.
        </p>
      </div>

      {(submitError || cameraError) && (
        <div
          role="alert"
          className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-sm text-[#B42318]"
        >
          {submitError ?? cameraError}
        </div>
      )}

      {/* Camera / Oval Preview Frame matching KYC-3.png */}
      <div className="flex flex-col items-center">
        <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#F2F4F7]">
          <div className="relative h-52 w-52 overflow-hidden rounded-full border-4 border-[#039855] bg-[#101828] shadow-md">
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
                className="h-full w-full object-cover -scale-x-100"
              />
            )}
          </div>
        </div>
        <p className="mt-3 text-xs font-medium text-[#344054]">
          Position your face inside the oval
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg"
        capture="user"
        className="hidden"
        onChange={handleFallbackUpload}
      />

      <div className="space-y-2.5">
        <Button type="button" fullWidth isLoading={isSubmitting} onClick={handleTakeShot}>
          {capturedBlob ? 'Submit selfie' : 'Take shot'}
        </Button>

        <div className="flex items-center justify-center gap-4 text-xs text-[#667085]">
          {capturedBlob ? (
            <button
              type="button"
              onClick={handleRetake}
              className="font-medium text-[#26A4FF] hover:underline"
            >
              Retake photo
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="font-medium text-[#475467] hover:text-[#101828] underline underline-offset-4"
            >
              Upload selfie instead
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
