import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { verifyLiveness } from "@/api/endpoints/kyc";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { ModalButton } from "@/components/shared/Modal";
import { ErrorBanner, StepLayout } from "@/features/onboarding/KycLayout";

type Camera = "starting" | "ready" | "denied";

export function LivenessStep({ onApproved }: { onApproved: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [camera, setCamera] = useState<Camera>("starting");
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    setCamera("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCamera("ready");
    } catch {
      setCamera("denied");
    }
  }, []);

  useEffect(() => {
    void startCamera();
    return () => streamRef.current?.getTracks().forEach((t) => t.stop());
  }, [startCamera]);

  function captureBlob(): Promise<Blob> {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return Promise.reject(new Error("Camera is not ready yet."));
    const scale = Math.min(1, 1024 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not capture the photo."))), "image/jpeg", 0.85)
    );
  }

  const mutation = useMutation({
    mutationFn: async () => {
      const blob = await captureBlob();
      const form = new FormData();
      form.append("selfie", blob, "selfie.jpg");
      return verifyLiveness(form);
    },
    onSuccess: () => onApproved(),
    onError: (err) => setError(getErrorMessage(err)),
  });

  return (
    <StepLayout
      title="Biometric Liveness Verification"
      subtitle="Ensure you are in good lighting. Look directly into the camera frame."
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        mutation.mutate();
      }}
      footer={
        <ModalButton type="submit" loading={mutation.isPending} disabled={camera !== "ready"}>
          Take shot
        </ModalButton>
      }
    >
      <div className="flex h-[325px] items-center justify-center rounded-2xl bg-slate-100">
        <div
          className={cn(
            "relative size-[255px] overflow-hidden rounded-full border-4 bg-slate-200",
            camera === "ready" ? "border-green-600" : "border-slate-300"
          )}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            aria-label="Camera preview"
            className="size-full -scale-x-100 object-cover"
          />
          {camera !== "ready" && (
            <div className="absolute inset-0 grid place-items-center bg-slate-200 p-6 text-center text-sm text-slate-600">
              {camera === "starting" ? (
                "Starting camera…"
              ) : (
                <div className="space-y-3">
                  <p>Camera access is blocked. Allow it in your browser settings, then try again.</p>
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="rounded-lg bg-white px-3 py-1.5 font-medium text-slate-800 shadow-sm"
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="text-center text-xs text-slate-700">Position your face inside the oval</p>
      <ErrorBanner message={error} />
    </StepLayout>
  );
}
