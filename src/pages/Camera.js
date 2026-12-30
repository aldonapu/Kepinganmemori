
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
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
    <main className="flex h-[100svh] flex-col overflow-hidden bg-[#faf8f5] px-3 pb-3 pt-3 sm:px-5">

      <div className="mx-auto flex w-full max-w-xl shrink-0 items-center justify-between pb-2">
        <button
          type="button"
          onClick={() => navigate("/Kepinganmemori")}
          className="flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#7b6857]"
        >
          <ArrowLeft size={18} />
          Kembali
        </button>

        <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#b49a7a]">
          Kepingan Memori
        </span>
      </div>

      <div className="mx-auto flex w-full max-w-xl shrink-0 flex-col items-center pb-2 text-center">
        <p className="text-[10px] tracking-[0.25em] text-gray-400 uppercase">
          Capture your moment
        </p>

        <h1 className="mt-1 font-serif text-2xl text-[#5b5148]">
          Take a Photo
        </h1>
      </div>

      <CameraCapture
        onCapture={handleCapture}
        onCancel={() => navigate("/")}
      />
    </main>
  );
}

export default CameraPage;
