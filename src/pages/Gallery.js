
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { motion, AnimatePresence } from "framer-motion";

import {
  Camera,
  Heart,
  QrCode,
  Sparkles,
  Images,
  PartyPopper,
} from "lucide-react";

import {
  fetchEvent,
  fetchPhotos,
} from "../services/albumService";

// ==========================================
// CONFIGURATION
// ==========================================

const POLL_INTERVAL = 5000;
const ROTATION_INTERVAL = 10000;
const POPUP_DURATION = 5000;
const PHOTOS_PER_PAGE = 6;

// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Makassar",
  }).format(date);
}

// ==========================================
// POLAROID CARD
// ==========================================

function PhotoCard({ photo, index, onClick }) {
  return (
    <motion.button
      type="button"
      layout
      onClick={() => onClick(photo)}
      initial={{
        opacity: 0,
        y: 20,
        scale: 0.9,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
      }}
      whileHover={{
        scale: 1.025,
        y: -3,
      }}
      whileTap={{
        scale: 0.97,
      }}
      className="flex h-full min-h-0 min-w-0 flex-col rounded-lg bg-white p-1.5 text-left shadow-md transition-shadow hover:shadow-xl sm:rounded-xl sm:p-2"
    >
      <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-[#eee6da]">
        <img
          src={photo.file_url}
          alt={`Foto ${photo.guest_name || "tamu"}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="min-h-0 px-1 pb-1 pt-1.5 sm:px-1.5 sm:pt-2">
        <p className="truncate font-serif text-xs font-semibold text-[#68543d] sm:text-sm">
          {photo.guest_name || "Our Guest"}
        </p>

        <p className="mt-0.5 line-clamp-1 text-[9px] text-[#93816b] sm:text-[10px]">
          {photo.message || "A beautiful memory"}
        </p>


      </div>
    </motion.button>
  );
}

// ==========================================
// POLAROID PREVIEW
// ==========================================

function PolaroidPreview({ photo, onClose }) {
  useEffect(() => {
    if (!photo) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [photo, onClose]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Preview foto tamu"
            className="relative my-auto w-full max-w-lg rounded-xl bg-white p-3 pb-6 shadow-2xl sm:p-5 sm:pb-8"
            initial={{
              opacity: 0,
              scale: 0.75,
              y: 40,
              rotate: -3,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              rotate: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.8,
              y: 30,
            }}
            transition={{
              type: "spring",
              stiffness: 180,
              damping: 18,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup preview"
              className="absolute -right-3 -top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#8b704e] text-xl text-white shadow-lg transition hover:bg-[#6d5638]"
            >
              ×
            </button>

            <div className="overflow-hidden rounded-md bg-[#eee6da]">
              <img
                src={photo.file_url}
                alt={`Foto ${photo.guest_name || "tamu"}`}
                referrerPolicy="no-referrer"
                className="max-h-[55vh] w-full object-contain sm:max-h-[60vh]"
              />
            </div>

            <div className="px-3 pt-5 text-center sm:px-5 sm:pt-6">


              <h2 className="mt-2 break-words font-serif text-2xl font-semibold text-[#68543d] sm:text-3xl">
                {photo.guest_name || "Our Guest"}
              </h2>

              <div className="mx-auto my-4 h-px w-16 bg-[#c6a875]" />

              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#806f5b] sm:text-base">
                {photo.message || "A beautiful memory to remember."}
              </p>


            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// NEW PHOTO POPUP
// ==========================================

function NewPhotoPopup({ photo }) {
  if (!photo) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-white/50 bg-[#faf6ef] p-5 shadow-2xl sm:p-8"
        initial={{
          opacity: 0,
          scale: 0.65,
          y: 50,
          rotate: -3,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          rotate: 0,
        }}
        exit={{
          opacity: 0,
          scale: 0.8,
          y: -30,
        }}
        transition={{
          type: "spring",
          stiffness: 180,
          damping: 18,
        }}
      >
        <div className="absolute -right-8 -top-8 text-[#d6b77d]/30">
          <Sparkles size={150} />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:items-stretch">
          <div className="w-full shrink-0 sm:w-2/5">
            <div className="rounded-xl bg-white p-3 pb-8 shadow-xl">
              <img
                src={photo.file_url}
                alt={`Foto dari ${photo.guest_name || "tamu"}`}
                className="aspect-square w-full rounded-lg object-cover"
                referrerPolicy="no-referrer"
              />

              <p className="mt-3 text-center font-serif text-sm text-stone-500">
                A beautiful memory
              </p>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-center justify-center text-center sm:items-start sm:text-left">
            <motion.div
              className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#e8d7b9] px-5 py-2 text-xs font-bold tracking-[0.2em] text-[#765c37]"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{
                repeat: Infinity,
                duration: 1.5,
              }}
            >
              <Sparkles size={16} />
              JUST ARRIVED!
            </motion.div>

            <h2 className="font-serif text-3xl text-[#6d5638] sm:text-5xl">
              A New Memory!
            </h2>

            <div className="my-4 h-px w-20 bg-[#c6a875]" />

            <p className="text-xs uppercase tracking-[0.25em] text-[#a18762]">
              With love from
            </p>

            <h3 className="mt-2 break-words font-serif text-2xl font-semibold text-[#5d4932] sm:text-3xl">
              {photo.guest_name || "Our Guest"}
            </h3>

            <p className="mt-4 max-w-md break-words text-base leading-relaxed text-[#806f5b] sm:text-lg">
              “{photo.message || "A beautiful memory to remember."}”
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm text-[#a18762]">
              <Heart size={16} fill="currentColor" />
              Thank you for sharing your moment
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-6 text-center text-xs tracking-[0.25em] text-[#a18762]">
          THE BEGINNING OF OUR FOREVER
        </div>
      </motion.div>
    </motion.div>
  );
}

// ==========================================
// MAIN GALLERY
// ==========================================

function Gallery() {
  const [photos, setPhotos] = useState([]);
  const [event, setEvent] = useState(null);

  const [currentPage, setCurrentPage] = useState(0);

  const [popupQueue, setPopupQueue] = useState([]);
  const [activePhoto, setActivePhoto] = useState(null);

  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Keep track of photos already detected.
  const seenPhotoIds = useRef(new Set());

  const initialLoadDone = useRef(false);
  const requestInProgress = useRef(false);

  // ========================================
  // FETCH GALLERY DATA
  // ========================================

  const loadGallery = useCallback(async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    try {
      const [photoResult, eventResult] = await Promise.all([
        fetchPhotos(100),
        fetchEvent(),
      ]);

      const incomingPhotos = Array.isArray(photoResult)
        ? photoResult
        : [];

      setPhotos(incomingPhotos);
      setEvent(eventResult);
      setError("");

      // First load: existing photos are not new notifications.
      if (!initialLoadDone.current) {
        incomingPhotos.forEach((photo) => {
          if (photo.photo_id) {
            seenPhotoIds.current.add(photo.photo_id);
          }
        });

        initialLoadDone.current = true;
        return;
      }

      // Detect newly uploaded photos.
      const newPhotos = incomingPhotos.filter((photo) => {
        return (
          photo.photo_id &&
          !seenPhotoIds.current.has(photo.photo_id)
        );
      });

      // Mark all received photos as seen.
      incomingPhotos.forEach((photo) => {
        if (photo.photo_id) {
          seenPhotoIds.current.add(photo.photo_id);
        }
      });

      // Queue new photo notifications.
      if (newPhotos.length > 0) {
        setPopupQueue((previousQueue) => [
          ...previousQueue,
          ...newPhotos.reverse(),
        ]);
      }
    } catch (err) {
      console.error("Gallery error:", err);

      setError(
        "Tidak dapat memperbarui gallery. Mencoba kembali..."
      );
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  }, []);

  // ========================================
  // POLLING EVERY 5 SECONDS
  // ========================================

  useEffect(() => {
    loadGallery();

    const interval = setInterval(
      loadGallery,
      POLL_INTERVAL
    );

    return () => clearInterval(interval);
  }, [loadGallery]);

  // ========================================
  // NEW PHOTO QUEUE
  // ========================================

  useEffect(() => {
    if (
      activePhoto ||
      selectedPhoto ||
      popupQueue.length === 0
    ) {
      return;
    }

    const [nextPhoto, ...remainingPhotos] = popupQueue;

    setActivePhoto(nextPhoto);
    setPopupQueue(remainingPhotos);
  }, [activePhoto, selectedPhoto, popupQueue]);

  // ========================================
  // CLOSE NEW PHOTO POPUP
  // ========================================

  useEffect(() => {
    if (!activePhoto) return;

    const timeout = setTimeout(() => {
      setActivePhoto(null);
    }, POPUP_DURATION);

    return () => clearTimeout(timeout);
  }, [activePhoto]);

  // ========================================
  // ROTATION PAGE
  // ========================================

  const totalPages = Math.max(
    1,
    Math.ceil(photos.length / PHOTOS_PER_PAGE)
  );
    // Navigasi halaman secara manual.
  const handlePreviousPage = () => {
    if (totalPages <= 1) return;

    setCurrentPage((page) =>
      (page - 1 + totalPages) % totalPages
    );
  };

  const handleNextPage = () => {
    if (totalPages <= 1) return;

    setCurrentPage((page) =>
      (page + 1) % totalPages
    );
  };

  useEffect(() => {
    setCurrentPage((page) =>
      Math.min(page, totalPages - 1)
    );
  }, [totalPages]);

  useEffect(() => {
    setCurrentPage((page) =>
      Math.min(page, totalPages - 1)
    );
  }, [totalPages]);

  // Pause rotation while popup or preview is visible.
  useEffect(() => {
    if (
      activePhoto ||
      selectedPhoto ||
      totalPages <= 1
    ) {
      return;
    }

    const interval = setInterval(() => {
      setCurrentPage((page) =>
        (page + 1) % totalPages
      );
    }, ROTATION_INTERVAL);

    return () => clearInterval(interval);
  }, [activePhoto, selectedPhoto, totalPages]);


  

  // ========================================
  // VISIBLE PHOTOS
  // ========================================

  const visiblePhotos = useMemo(() => {
    const startIndex = currentPage * PHOTOS_PER_PAGE;

    return photos.slice(
      startIndex,
      startIndex + PHOTOS_PER_PAGE
    );
  }, [photos, currentPage]);

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#f4efe7] text-[#68543d] lg:h-screen lg:overflow-hidden">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-[#e7d9c3]/50 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-[#e7d9c3]/50 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1920px] flex-col px-3 py-4 sm:px-5 sm:py-5 lg:h-full lg:min-h-0 lg:overflow-hidden lg:px-8 lg:py-4">

        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <header className="mb-3 flex shrink-0 items-center justify-between gap-3 sm:mb-4">

          <div>
            <p className="font-serif text-2xl font-semibold tracking-wide sm:text-4xl">
              Kepingan Memori
              <span className="text-[#b99a6a]">.</span>
            </p>

            <p className="mt-1 text-[9px] tracking-[0.3em] text-[#9b8566] sm:text-xs">
              A COLLECTION OF LOVE & MEMORIES
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#d9cbb7] bg-white/70 px-3 py-2 text-xs sm:px-5 sm:text-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />

              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
            </span>

            LIVE GALLERY
          </div>

        </header>

        {/* ================================== */}
        {/* MAIN THREE COLUMN LAYOUT */}
        {/* ================================== */}

        <section className="grid grid-cols-1 items-stretch gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[0.85fr_2fr_0.75fr] lg:gap-5 lg:overflow-hidden">

          {/* ================================== */}
          {/* LEFT: BRIDE AND GROOM */}
          {/* ================================== */}

          <aside className="flex flex-col lg:min-h-0">

            <div className="flex flex-col overflow-hidden rounded-2xl border border-[#e4d8c7] bg-white/70 p-3 shadow-sm sm:p-4 lg:min-h-0 lg:flex-1">

              {/* Bride and groom image placeholder */}
              <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#e9dfd1] to-[#cbb89d] lg:aspect-auto lg:min-h-0 lg:flex-1">

                <div className="text-center text-[#806b50]">
                  <Heart
                    className="mx-auto mb-3"
                    size={38}
                  />

                  <p className="font-serif text-xl">
                    Bride & Groom
                  </p>

                  <p className="mt-1 text-xs">
                    Wedding Portrait
                  </p>

                  <p className="mt-3 text-[10px] tracking-widest">
                    PHOTO WILL BE ADDED
                  </p>
                </div>

                {/* Replace this area with the real couple photo later. */}

              </div>

              <div className="shrink-0 px-2 pb-2 pt-4 text-center">

                <h1 className="font-serif text-2xl sm:text-3xl">
                  {event?.event_name || "Our Wedding"}
                </h1>

                <p className="mt-2 text-xs tracking-widest text-[#9b8566]">
                  {formatDate(event?.event_date)}
                </p>

                <div className="mx-auto my-3 h-px w-16 bg-[#c4a779]" />

                <p className="font-serif text-sm italic text-[#8c785e]">
                  {event?.description ||
                    "The beginning of our forever"}
                </p>

              </div>

            </div>



          </aside>

          {/* ================================== */}
          {/* CENTER: LIVE PHOTO WALL */}
          {/* ================================== */}

          <section className="flex min-h-0 min-w-0 flex-col overflow-hidden">

            {/* Gallery heading */}
            <div className="mb-3 flex shrink-0 items-end justify-between gap-3">

              <div>
                <p className="text-[10px] tracking-[0.3em] text-[#a28b6a] sm:text-xs">
                  THE MOMENTS WE SHARE
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-white/70 px-3 py-2 text-xs shadow-sm">
                <Images size={15} />
                <span>{photos.length} Photos</span>
              </div>

            </div>

            {/* Photo grid */}
            {loading ? (

              <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-white/50 p-10 text-sm text-[#9b8566]">
                Loading wedding memories...
              </div>

            ) : photos.length === 0 ? (

              <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#d8c7ad] bg-white/40 p-10 text-center">

                <Camera
                  size={42}
                  className="mb-4 text-[#b99a6a]"
                />

                <h3 className="font-serif text-2xl">
                  Your memories start here
                </h3>

                <p className="mt-2 text-sm text-[#9b8566]">
                  Be the first to share a photo.
                </p>

              </div>

            ) : (

              <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 content-center gap-2 sm:grid-cols-3 sm:grid-rows-2 sm:gap-3 lg:overflow-hidden">

                <AnimatePresence mode="wait">

                  {visiblePhotos.map((photo, index) => (

                    <PhotoCard
                      key={photo.photo_id}
                      photo={photo}
                      index={index}
                      onClick={setSelectedPhoto}
                    />

                  ))}

                </AnimatePresence>

              </div>

            )}
            <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handlePreviousPage}
              disabled={totalPages <= 1 || !!activePhoto || !!selectedPhoto}
              className="rounded-full border border-[#c6ad88] px-4 py-2 text-xs text-[#806747] transition hover:bg-[#e9dfd0] disabled:opacity-40"
            >
              ←
            </button>

            <span className="text-xs tracking-widest text-[#9b8467]">
              {currentPage + 1} / {totalPages}
            </span>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={totalPages <= 1 || !!activePhoto || !!selectedPhoto}
              className="rounded-full border border-[#c6ad88] bg-[#fffdf9] px-4 py-2 text-xs font-semibold text-[#806747] transition hover:bg-[#e9dfd0] disabled:opacity-40"
            >
              →
            </button>
    </div>



            {error && (
              <p className="mt-2 shrink-0 text-center text-xs text-red-600">
                {error}
              </p>
            )}

          </section>

          {/* ================================== */}
          {/* RIGHT: QR CODE */}
          {/* ================================== */}

          <aside className="flex min-h-0 flex-col">

            <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#e4d8c7] bg-white/70 p-3 text-center shadow-sm sm:p-4 lg:p-5">

              <div className="mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eee4d5] text-[#a88a5d]">
                <PartyPopper size={21} />
              </div>

              <p className="text-[10px] tracking-[0.25em] text-[#a28b6a]">
                BE PART OF OUR STORY
              </p>

              <h2 className="mt-2 font-serif text-2xl sm:text-3xl">
                Share Your Moment
              </h2>

              <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#8c785e] sm:text-sm">
                Scan this QR code, take a photo, and leave your wishes for us.
              </p>

              {/* QR Code placeholder */}
              <div className="my-4 flex aspect-square w-full max-w-[180px] shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-[#d7c5a8] bg-[#f8f4ed] text-[#a88a5d]">

                <div>
                  <QrCode
                    className="mx-auto"
                    size={75}
                    strokeWidth={1.2}
                  />

                  <p className="mt-3 text-[10px] tracking-widest">
                    QR CODE
                  </p>

                  <p className="mt-1 text-[9px] text-[#a28b6a]">
                    WILL BE ADDED
                  </p>
                </div>

              </div>

              <p className="max-w-[220px] text-xs leading-relaxed text-[#9b8566]">
                Your photo will appear on this screen after uploading.
              </p>

            </div>

          </aside>

        </section>

        {/* ================================== */}
        {/* FOOTER */}
        {/* ================================== */}



      </div>

      {/* ================================== */}
      {/* POLAROID PREVIEW */}
      {/* ================================== */}

      <PolaroidPreview
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />

      {/* ================================== */}
      {/* NEW PHOTO ANNOUNCEMENT */}
      {/* ================================== */}

      <AnimatePresence>
        {activePhoto && (
          <NewPhotoPopup photo={activePhoto} />
        )}
      </AnimatePresence>

    </main>
  );
}

export default Gallery;
