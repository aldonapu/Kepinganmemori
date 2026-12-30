
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

function GuestMessage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { photoBlob, previewUrl } = location.state || {};

  const [guestName, setGuestName] = useState("");
  const [message, setMessage] = useState("");

  if (!photoBlob || !previewUrl) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-[#faf8f5] p-6">
        <p className="text-gray-500 mb-5">
          Foto belum tersedia. Silakan ambil foto terlebih dahulu.
        </p>

        <button
          onClick={() => navigate("/camera")}
          className="px-6 py-3 rounded-full bg-[#7b6857] text-white"
        >
          Kembali ke Kamera
        </button>
      </main>
    );
  }

  const handleContinue = (e) => {
    e.preventDefault();

    if (!guestName.trim() || !message.trim()) return;

    navigate("/preview", {
      state: {
        photoBlob,
        previewUrl,
        guestName: guestName.trim(),
        message: message.trim(),
      },
    });
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] px-5 py-10">
      <div className="max-w-lg mx-auto">

        <button
          onClick={() => navigate("/camera")}
          className="flex items-center gap-2 text-gray-500 mb-10"
        >
          <ArrowLeft size={18} />
          Kembali
        </button>

        <div className="text-center mb-8">
          <p className="text-xs tracking-[0.3em] uppercase text-gray-400 mb-3">
            A little message
          </p>

          <h1 className="font-serif text-3xl md:text-4xl text-[#5b5148]">
            Leave Your Wishes
          </h1>

          <p className="text-gray-400 text-sm mt-3">
            Bagikan nama dan ucapan terbaikmu untuk kami.
          </p>
        </div>

        <form onSubmit={handleContinue} className="space-y-6">

          <div className="bg-white rounded-2xl p-3 shadow-sm">
            <img
              src={previewUrl}
              alt="Your captured moment"
              className="w-full h-48 object-cover rounded-xl"
            />
          </div>

          <div>
            <label className="block text-sm text-[#5b5148] mb-2">
              Your Name
            </label>

            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              maxLength={60}
              required
              placeholder="Masukkan nama kamu"
              className="w-full bg-white border border-[#e8e1d9] rounded-xl px-4 py-4 outline-none focus:border-[#9b8068]"
            />

            <p className="text-right text-xs text-gray-400 mt-1">
              {guestName.length}/60
            </p>
          </div>

          <div>
            <label className="block text-sm text-[#5b5148] mb-2">
              Your Wishes
            </label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={300}
              required
              rows={5}
              placeholder="Tuliskan doa dan ucapan terbaikmu..."
              className="w-full bg-white border border-[#e8e1d9] rounded-xl px-4 py-4 outline-none resize-none focus:border-[#9b8068]"
            />

            <p className="text-right text-xs text-gray-400 mt-1">
              {message.length}/300
            </p>
          </div>

          <button
            type="submit"
            disabled={!guestName.trim() || !message.trim()}
            className="w-full flex items-center justify-center gap-3 bg-[#7b6857] text-white rounded-full py-4 hover:bg-[#665443] transition disabled:opacity-40"
          >
            Preview My Polaroid
            <ArrowRight size={18} />
          </button>

        </form>
      </div>
    </main>
  );
}

export default GuestMessage;
