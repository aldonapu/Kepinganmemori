
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Heart } from "lucide-react";
import { motion } from "framer-motion";
import CameraCapture from "../components/CameraCapture";

function CameraPage() {
  const navigate = useNavigate();

  const handleCapture = (blob) => {
    navigate("/message", {
      state: {
        photoBlob: blob,
        previewUrl: URL.createObjectURL(blob),
      },
    });
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f3ec] px-4 py-5 text-[#604b35] sm:px-6 sm:py-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#e8d9c3]/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#e8d9c3]/50 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">

        {/* Header */}
        <header className="mb-7 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl italic text-[#765b3d] sm:text-3xl">
              Kepingan Memori
            </h2>
            <p className="mt-1 text-[9px] tracking-[0.25em] text-[#a38c6d] sm:text-[10px]">
              A COLLECTION OF LOVE & MEMORIES
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 rounded-full border border-[#d8c6aa] bg-white/70 px-4 py-2.5 text-xs text-[#806747] transition hover:bg-[#eee5d8]"
          >
            <ArrowLeft size={16} />
            Kembali
          </button>
        </header>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <div className="mb-3 flex items-center justify-center gap-3 text-[#b18d59]">
            <span className="h-px w-10 bg-[#c8ad82]" />
            <Heart size={17} />
            <span className="h-px w-10 bg-[#c8ad82]" />
          </div>

          <p className="text-[10px] tracking-[0.3em] text-[#a38c6d] sm:text-xs">
            CAPTURE YOUR MOMENT
          </p>

          <h1 className="mt-2 font-serif text-3xl text-[#604b35] sm:text-5xl">
            Wedding Photo Booth
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-[#99866e] sm:text-sm">
            Abadikan momen spesialmu dan jadilah bagian
            dari cerita indah pernikahan kami.
          </p>
        </motion.div>

        {/* Camera */}
        <CameraCapture
          onCapture={handleCapture}
          onCancel={() => navigate("/")}
        />

        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="mx-auto mb-3 h-px w-16 bg-[#cbb58f]" />
          <p className="font-serif text-sm italic text-[#a18a6a]">
            Every picture tells a story.
          </p>
          <p className="mt-1 text-[9px] tracking-[0.2em] text-[#b3a18a]">
            THANK YOU FOR BEING PART OF OUR DAY
          </p>
        </div>

      </div>
    </main>
  );
}

export default CameraPage;
