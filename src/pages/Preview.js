
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, RotateCcw } from "lucide-react";

function Preview() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    photoBlob,
    previewUrl,
    guestName,
    message,
  } = location.state || {};

  if (!photoBlob || !previewUrl || !guestName || !message) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
        <button
          onClick={() => navigate("/")}
          className="text-[#7b6857]"
        >
          Kembali ke Home
        </button>
      </main>
    );
  }

  const handleRetake = () => {
    navigate("/camera");
  };

  const handleEdit = () => {
    navigate("/message", {
      state: {
        photoBlob,
        previewUrl,
      },
    });
  };

  const handleConfirm = () => {
    navigate("/upload", {
      state: {
        photoBlob,
        previewUrl,
        guestName,
        message,
      },
    });
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] px-5 py-10">

      <div className="max-w-lg mx-auto">

        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-400 mb-3">
            Your special memory
          </p>

          <h1 className="font-serif text-3xl text-[#5b5148]">
            Your Polaroid
          </h1>

          <p className="text-sm text-gray-400 mt-3">
            Satu foto, satu cerita, satu kenangan.
          </p>
        </div>

        <div className="max-w-[340px] mx-auto bg-white p-3 pb-8 shadow-xl rotate-[-2deg]">
          <img
            src={previewUrl}
            alt="Polaroid"
            className="w-full aspect-square object-cover"
          />

          <div className="px-3 pt-5 text-center">
            <h2 className="font-serif text-xl text-[#5b5148]">
              {guestName}
            </h2>

            <p className="text-sm text-gray-500 mt-3 whitespace-pre-wrap break-words">
              {message}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 mt-12">

          <button
            onClick={handleConfirm}
            className="w-full flex items-center justify-center gap-2 bg-[#7b6857] text-white rounded-full py-4"
          >
            <Check size={19} />
            Confirm Polaroid
          </button>

          <button
            onClick={handleEdit}
            className="w-full flex items-center justify-center gap-2 border border-[#d9cec2] text-[#7b6857] rounded-full py-4"
          >
            Edit Name & Message
          </button>

          <button
            onClick={handleRetake}
            className="w-full flex items-center justify-center gap-2 text-gray-400 py-3"
          >
            <RotateCcw size={17} />
            Take Another Photo
          </button>

        </div>

      </div>

    </main>
  );
}

export default Preview;
