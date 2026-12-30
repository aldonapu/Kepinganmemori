
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  RotateCcw,
  Check,
  X,
  RefreshCw,
} from "lucide-react";

const FILTERS = [
  {
    id: "original",
    name: "Original",
    css: "none",
    background: "#f0ede8",
  },
  {
    id: "warm",
    name: "Warm",
    css: "sepia(15%) saturate(115%) brightness(105%)",
    background: "#d8b38b",
  },
  {
    id: "cream",
    name: "Cream",
    css: "sepia(22%) saturate(85%) brightness(108%) contrast(92%)",
    background: "#d9c8a9",
  },
  {
    id: "vintage",
    name: "Vintage",
    css: "sepia(35%) saturate(80%) contrast(90%) brightness(105%)",
    background: "#a98b6c",
  },
  {
    id: "bw",
    name: "B&W",
    css: "grayscale(100%) contrast(110%)",
    background: "#888888",
  },
  {
    id: "soft",
    name: "Soft",
    css: "saturate(80%) brightness(108%) contrast(90%)",
    background: "#d8c8d0",
  },
];

function CameraCapture({ onCapture, onCancel }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const hasCapturedRef = useRef(false);

  const [photo, setPhoto] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [facingMode, setFacingMode] = useState("environment");
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const [cameraLoading, setCameraLoading] = useState(true);

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Start camera
  const startCamera = async () => {
    try {
      stopCamera();

      setCameraError("");
      setCameraLoading(true);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Browser tidak mendukung akses kamera.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraLoading(false);
    } catch (error) {
      console.error("CAMERA ERROR:", error);
      setCameraError(`${error.name}: ${error.message}`);
      setCameraLoading(false);
    }
  };

  // Camera lifecycle
  useEffect(() => {
    startCamera();

    return () => stopCamera();
    // Camera restarts when the user changes camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  // Restart camera after retaking a photo
  useEffect(() => {
    if (!photo && hasCapturedRef.current) {
      hasCapturedRef.current = false;
      startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo]);

  // Capture photo with portrait crop matching preview
  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) return;

    const sourceWidth = video.videoWidth;
    const sourceHeight = video.videoHeight;

    const targetRatio = 3 / 4;
    const sourceRatio = sourceWidth / sourceHeight;

    let cropWidth = sourceWidth;
    let cropHeight = sourceHeight;
    let cropX = 0;
    let cropY = 0;

    if (sourceRatio > targetRatio) {
      cropWidth = sourceHeight * targetRatio;
      cropX = (sourceWidth - cropWidth) / 2;
    } else {
      cropHeight = sourceWidth / targetRatio;
      cropY = (sourceHeight - cropHeight) / 2;
    }

    const canvas = document.createElement("canvas");

    canvas.width = Math.round(cropWidth);
    canvas.height = Math.round(cropHeight);

    const context = canvas.getContext("2d");

    if (!context) return;

    context.filter = selectedFilter.css;

    // Mirror front camera to match the preview.
    if (facingMode === "user") {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }

    context.drawImage(
      video,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );

    context.filter = "none";

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Gagal mengambil foto.");
          return;
        }

        const previewUrl = URL.createObjectURL(blob);

        hasCapturedRef.current = true;

        setPhoto({
          blob,
          previewUrl,
        });

        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  // Retake
  const retakePhoto = () => {
    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    setPhoto(null);
  };

  // Confirm
  const confirmPhoto = () => {
    if (!photo) return;
    onCapture(photo.blob);
  };

  // Switch camera
  const switchCamera = () => {
    setFacingMode((current) =>
      current === "environment" ? "user" : "environment"
    );
  };

  // Clean up photo URL
  useEffect(() => {
    return () => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo]);

  return (
    <div className="flex w-full flex-1 min-h-0 flex-col items-center">

      {/* CAMERA PREVIEW */}

      <div className="relative mx-auto h-[min(58svh,680px)] max-h-full aspect-[3/4] max-w-full overflow-hidden rounded-3xl bg-black shadow-2xl">

        {photo ? (
          <img
            src={photo.previewUrl}
            alt="Captured photo"
            className="h-full w-full object-cover"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                filter: selectedFilter.css,
                transform:
                  facingMode === "user" ? "scaleX(-1)" : "none",
              }}
              className="h-full w-full object-cover"
            />

            {cameraLoading && !cameraError && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm text-white">
                <RefreshCw className="mr-2 animate-spin" size={20} />
                Preparing camera...
              </div>
            )}

            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 p-5">
                <Camera size={32} className="text-white" />
                <p className="text-center text-sm text-white">
                  {cameraError}
                </p>
                <button
                  type="button"
                  onClick={startCamera}
                  className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#5b5148]"
                >
                  Coba lagi
                </button>
              </div>
            )}
          </>
        )}

        {!photo && !cameraLoading && !cameraError && (
          <div className="absolute left-0 right-0 top-3 flex justify-center">
            <span className="rounded-full bg-black/50 px-4 py-2 text-xs text-white backdrop-blur">
              {selectedFilter.name} Filter
            </span>
          </div>
        )}
      </div>

      {/* FILTER SELECTOR - ALWAYS VISIBLE */}

      {!photo && (
        <div className="mt-3 w-full max-w-md shrink-0">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7b6857]">
              Choose Filter
            </p>
            <span className="text-[10px] text-gray-400">
              {selectedFilter.name} selected
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
            {FILTERS.map((filter) => {
              const active = selectedFilter.id === filter.id;

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedFilter(filter)}
                  aria-label={`Pilih filter ${filter.name}`}
                  aria-pressed={active}
                  className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border px-1 py-2 transition ${
                    active
                      ? "border-[#8b704e] bg-[#eee7df] shadow-sm"
                      : "border-[#e9e1d7] bg-white"
                  }`}
                >
                  <div
                    className="h-8 w-8 overflow-hidden rounded-lg sm:h-10 sm:w-10"
                    style={{ background: filter.background }}
                  >
                    <div
                      className="flex h-full w-full items-center justify-center text-white"
                      style={{
                        filter: filter.css,
                        background:
                          "linear-gradient(135deg, #d8b89a, #806d60)",
                      }}
                    >
                      <Camera size={18} />
                    </div>
                  </div>

                  <span
                    className={`text-[9px] font-medium sm:text-[10px] ${
                      active ? "text-[#7b6857]" : "text-gray-500"
                    }`}
                  >
                    {filter.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* CAMERA CONTROLS */}

      <div className="mt-3 flex shrink-0 items-center justify-center gap-8 pb-1">

        {photo ? (
          <>
            <button
              type="button"
              onClick={retakePhoto}
              aria-label="Ambil ulang foto"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white text-[#5b5148] shadow-sm"
            >
              <RotateCcw size={21} />
            </button>

            <button
              type="button"
              onClick={confirmPhoto}
              aria-label="Gunakan foto"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-[#7b6857] text-white shadow-lg"
            >
              <Check size={27} />
            </button>
          </>
        ) : (
          <>


            <button
              type="button"
              onClick={capturePhoto}
              disabled={cameraLoading || !!cameraError}
              aria-label="Ambil foto"
              className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-[5px] border-white bg-white/30 shadow-lg disabled:opacity-40"
            >
              <span className="h-12 w-12 rounded-full bg-white" />
            </button>

            <button
              type="button"
              onClick={switchCamera}
              aria-label="Ganti kamera"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#5b5148] shadow-sm"
            >
              <RefreshCw size={20} />
            </button>
          </>
        )}
      </div>

      <p className="mt-2 shrink-0 text-center text-[11px] text-gray-400">
        {photo
          ? "Foto berhasil diambil. Periksa sebelum melanjutkan."
          : "Pilih filter favoritmu, lalu abadikan momen."}
      </p>
    </div>
  );
}

export default CameraCapture;
