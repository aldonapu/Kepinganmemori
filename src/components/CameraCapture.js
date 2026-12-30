
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  Camera,
  RotateCcw,
  Check,
  X,
  RefreshCw,
  Sparkles,
  Clock3,
} from "lucide-react";

// =====================================
// FILTER CONFIGURATION
// =====================================

const FILTERS = [
  {
    id: "original",
    name: "Original",
    description: "Natural",
    css: "none",
    background: "#d8c8ad",
  },
  {
    id: "warm",
    name: "Warm",
    description: "Golden tone",
    css: "sepia(15%) saturate(115%) brightness(105%)",
    background: "#d8b38b",
  },
  {
    id: "cream",
    name: "Cream",
    description: "Soft beige",
    css: "sepia(22%) saturate(85%) brightness(108%) contrast(92%)",
    background: "#d9c8a9",
  },
  {
    id: "vintage",
    name: "Vintage",
    description: "Film classic",
    css: "sepia(35%) saturate(80%) contrast(90%) brightness(105%)",
    background: "#a98b6c",
  },
  {
    id: "bw",
    name: "B&W",
    description: "Black & white",
    css: "grayscale(100%) contrast(110%)",
    background: "#888888",
  },
  {
    id: "soft",
    name: "Soft",
    description: "Pastel tone",
    css: "saturate(80%) brightness(108%) contrast(90%)",
    background: "#d8c8d0",
  },
];

// =====================================
// CAMERA COMPONENT
// =====================================

function CameraCapture({ onCapture, onCancel }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const countdownTimerRef = useRef(null);

  const [photo, setPhoto] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [facingMode, setFacingMode] = useState("environment");

  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const [cameraLoading, setCameraLoading] = useState(true);
  const [countdown, setCountdown] = useState(null);

  // =====================================
  // STOP CAMERA
  // =====================================

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });

      streamRef.current = null;
    }
  };

  // =====================================
  // START CAMERA
  // =====================================

  const startCamera = async () => {
    try {
      stopCamera();

      setCameraError("");
      setCameraLoading(true);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser tidak mendukung kamera. Gunakan HTTPS atau localhost."
        );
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

      setCameraError(
        error.message || "Tidak dapat mengakses kamera."
      );

      setCameraLoading(false);
    }
  };

  // =====================================
  // CAMERA LIFECYCLE
  // =====================================

  useEffect(() => {
    startCamera();

    return () => {
      stopCamera();

      if (countdownTimerRef.current) {
        clearTimeout(countdownTimerRef.current);
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  // =====================================
  // CAPTURE PHOTO
  // =====================================

  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video || !video.videoWidth) return;

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) return;

    // Mirror front camera.
    if (facingMode === "user") {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }

    // Apply selected filter.
    context.filter = selectedFilter.css;

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    context.filter = "none";

    if (facingMode === "user") {
      context.setTransform(1, 0, 0, 1, 0, 0);
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Gagal mengambil foto.");
          return;
        }

        const previewUrl = URL.createObjectURL(blob);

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

  // =====================================
  // COUNTDOWN
  // =====================================

  useEffect(() => {
    if (countdown === null) return;

    if (countdown === 0) {
      setCountdown(null);
      capturePhoto();
      return;
    }

    countdownTimerRef.current = setTimeout(() => {
      setCountdown((value) => value - 1);
    }, 1000);

    return () => {
      if (countdownTimerRef.current) {
        clearTimeout(countdownTimerRef.current);
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const startCountdown = () => {
    if (cameraLoading || cameraError || countdown !== null) {
      return;
    }

    setCountdown(3);
  };

  // =====================================
  // RETAKE PHOTO
  // =====================================

  const retakePhoto = () => {
    if (photo?.previewUrl) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    setPhoto(null);
    startCamera();
  };

  // =====================================
  // CONFIRM PHOTO
  // =====================================

  const confirmPhoto = () => {
    if (!photo) return;

    onCapture(photo.blob);
  };

  // =====================================
  // SWITCH CAMERA
  // =====================================

  const switchCamera = () => {
    if (countdown !== null) return;

    setFacingMode((current) =>
      current === "environment" ? "user" : "environment"
    );
  };

  // =====================================
  // CLEANUP PHOTO URL
  // =====================================

  useEffect(() => {
    return () => {
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    };
  }, [photo]);

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="mx-auto w-full max-w-3xl">

      {/* ================================= */}
      {/* CAMERA PANEL */}
      {/* ================================= */}

      <section className="rounded-3xl border border-[#e6d9c7] bg-white/80 p-3 shadow-[0_12px_40px_rgba(111,83,49,0.08)] sm:p-5 md:p-6">

        {/* Camera heading */}
        <div className="mb-4 flex items-center justify-between gap-3 px-1">

          <div>
            <h2 className="font-serif text-xl text-[#604b35] sm:text-2xl">
              Capture Your Moment
            </h2>

            <p className="mt-1 text-[9px] tracking-[0.2em] text-[#a38c6d] sm:text-[10px]">
              MAKE IT A MEMORY
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-full border border-[#e4d8c6] bg-[#faf7f1] px-3 py-2 text-[9px] text-[#806747] sm:text-[10px]">

            <span
              className={`h-2 w-2 rounded-full ${
                cameraLoading || cameraError
                  ? "bg-amber-400"
                  : "animate-pulse bg-green-500"
              }`}
            />

            {cameraLoading
              ? "Preparing"
              : cameraError
                ? "Offline"
                : photo
                  ? "Captured"
                  : "Camera Active"}
          </div>
        </div>

        {/* Camera preview */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#30271e] shadow-inner sm:aspect-[16/10] md:aspect-[16/9]">

          {photo ? (
            <img
              src={photo.previewUrl}
              alt="Captured wedding photo"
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
                    facingMode === "user"
                      ? "scaleX(-1)"
                      : "none",
                }}
                className="h-full w-full object-cover"
              />

              {cameraLoading && !cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#30271e] text-white">
                  <RefreshCw
                    className="animate-spin"
                    size={28}
                  />

                  <p className="text-xs tracking-widest">
                    PREPARING CAMERA...
                  </p>
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#30271e] p-6 text-center">

                  <Camera
                    size={38}
                    className="text-[#c9ae82]"
                  />

                  <p className="text-sm text-white">
                    {cameraError}
                  </p>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="rounded-full bg-[#b18d59] px-5 py-2 text-xs text-white"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}
            </>
          )}

          {/* Countdown */}
          <AnimatePresence>
            {countdown !== null && (
              <motion.div
                key={countdown}
                initial={{ opacity: 0, scale: 1.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                className="absolute inset-0 flex items-center justify-center bg-black/30"
              >
                <span className="font-serif text-7xl text-white drop-shadow-lg sm:text-8xl">
                  {countdown}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Captured label */}
          {photo && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6">
              <span className="whitespace-nowrap rounded-full bg-white/90 px-4 py-2 font-serif text-xs italic text-[#806747] shadow-lg sm:text-sm">
                Our Beautiful Moment
              </span>
            </div>
          )}

        </div>

        {/* Camera controls */}
        <div className="mt-5 flex items-center justify-center gap-6 sm:mt-6 sm:gap-9">

          {photo ? (
            <>
              <button
                type="button"
                onClick={retakePhoto}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e2d5c2] bg-white text-[#806747] shadow-sm transition hover:bg-[#f6efe4]"
                aria-label="Ambil ulang foto"
              >
                <RotateCcw size={20} />
              </button>

              <button
                type="button"
                onClick={confirmPhoto}
                className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-[4px] border-[#d8c39d] bg-[#a9844e] text-white shadow-lg transition hover:scale-105 hover:bg-[#947242]"
                aria-label="Gunakan foto"
              >
                <Check size={27} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onCancel}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e2d5c2] bg-white text-[#806747] shadow-sm transition hover:bg-[#f6efe4]"
                aria-label="Kembali"
              >
                <X size={20} />
              </button>

              <button
                type="button"
                onClick={startCountdown}
                disabled={
                  cameraLoading ||
                  !!cameraError ||
                  countdown !== null
                }
                className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-[5px] border-[#d7c29d] bg-[#a9844e] text-white shadow-lg transition hover:scale-105 hover:bg-[#947242] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Ambil foto"
              >
                <Camera size={30} />
              </button>

              <button
                type="button"
                onClick={switchCamera}
                disabled={countdown !== null}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e2d5c2] bg-white text-[#806747] shadow-sm transition hover:bg-[#f6efe4] disabled:opacity-40"
                aria-label="Ganti kamera"
              >
                <RefreshCw size={20} />
              </button>
            </>
          )}

        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-[#a38c6d] sm:text-xs">
          {photo
            ? "Foto berhasil diambil. Periksa hasilnya sebelum melanjutkan."
            : "Posisikan dirimu, pilih filter, lalu abadikan momenmu."}
        </p>

      </section>

      {/* ================================= */}
      {/* FILTER SECTION - BELOW CAMERA */}
      {/* ================================= */}

      {!photo && (
        <section className="mt-5 rounded-3xl border border-[#e6d9c7] bg-white/80 p-4 shadow-sm sm:mt-6 sm:p-5">

          <div className="mb-4 flex items-center justify-between gap-3">

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eee4d4] text-[#96764c]">
                <Sparkles size={18} />
              </div>

              <div>
                <h3 className="font-serif text-lg text-[#604b35] sm:text-xl">
                  Photo Filters
                </h3>

                <p className="text-[9px] tracking-wider text-[#a38c6d]">
                  FIND YOUR PERFECT TONE
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#f4ede2] px-3 py-1.5 text-[9px] text-[#94774f]">
              {selectedFilter.name}
            </span>
          </div>

          {/* Responsive filter grid */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">

            {FILTERS.map((filter) => {
              const active = selectedFilter.id === filter.id;

              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedFilter(filter)}
                  className={`group rounded-xl border p-2 transition-all duration-200 ${
                    active
                      ? "border-[#b18d59] bg-[#f5eee3] shadow-sm"
                      : "border-[#eee5d8] bg-white hover:border-[#d6c3a5] hover:bg-[#faf7f1]"
                  }`}
                >

                  <div
                    className="relative mb-2 aspect-square overflow-hidden rounded-lg"
                    style={{ background: filter.background }}
                  >
                    <div
                      className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#d8b89a] to-[#806d60]"
                      style={{ filter: filter.css }}
                    >
                      <Camera
                        size={23}
                        className="text-white"
                      />
                    </div>

                    {active && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/15">
                        <div className="rounded-full bg-white/95 px-2 py-1 text-[8px] font-semibold text-[#806747]">
                          SELECTED
                        </div>
                      </div>
                    )}
                  </div>

                  <p
                    className={`text-[10px] font-semibold sm:text-xs ${
                      active
                        ? "text-[#806747]"
                        : "text-[#8f806c]"
                    }`}
                  >
                    {filter.name}
                  </p>

                  <p className="mt-1 hidden text-[9px] text-[#ad9b83] sm:block">
                    {filter.description}
                  </p>

                </button>
              );
            })}

          </div>

          <p className="mt-4 text-center text-[10px] text-[#a38c6d]">
            Filter akan diterapkan langsung pada hasil foto.
          </p>

        </section>
      )}

      {/* ================================= */}
      {/* INSTRUCTIONS */}
      {/* ================================= */}

      <div className="mt-5 rounded-2xl border border-[#e7d9c5] bg-[#f0e8db]/70 p-4 sm:mt-6">

        <div className="flex items-center gap-2 text-[#98794f]">
          <Clock3 size={17} />

          <p className="text-xs font-semibold">
            Photo Booth Guide
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">

          {[
            "Pilih filter foto favoritmu.",
            "Posisikan kamera dengan baik.",
            "Tekan tombol kamera dan tunggu 3 detik.",
            "Periksa foto lalu lanjutkan.",
          ].map((step, index) => (
            <div
              key={index}
              className="flex items-start gap-2"
            >
              <span className="font-serif text-sm text-[#b18d59]">
                0{index + 1}
              </span>

              <p className="text-[10px] leading-relaxed text-[#8e7a60]">
                {step}
              </p>
            </div>
          ))}

        </div>
      </div>

    </div>
  );
}

export default CameraCapture;
