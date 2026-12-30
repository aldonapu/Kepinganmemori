
import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, LoaderCircle, AlertCircle } from "lucide-react";
import { uploadPhoto } from "../services/albumService";

function Upload() {
  const location = useLocation();
  const navigate = useNavigate();
  const uploadStarted = useRef(false);
  const {
    photoBlob,
    previewUrl,
    guestName,
    message,
  } = location.state || {};

  const [status, setStatus] = useState("uploading");
  const [error, setError] = useState("");


useEffect(() => {
  if (!photoBlob || !guestName || !message) {
    navigate("/", { replace: true });
    return;
  }

  if (uploadStarted.current) return;

  uploadStarted.current = true;

  const processUpload = async () => {
    try {
      setStatus("uploading");

      await uploadPhoto(
        photoBlob,
        guestName,
        message
      );

      setStatus("success");

    } catch (err) {
      console.error("UPLOAD ERROR:", err);
      setError(err.message);
      setStatus("error");
    }
  };

  processUpload();

}, []);


  return (
    <main className="min-h-screen bg-[#faf8f5] flex items-center justify-center px-5 py-10">

      <div className="max-w-md w-full text-center">

        {status === "uploading" && (
          <>
            <LoaderCircle
              size={54}
              className="animate-spin text-[#7b6857] mx-auto mb-6"
            />

            <h1 className="font-serif text-3xl text-[#5b5148]">
              Saving Your Memory
            </h1>

            <p className="text-gray-400 mt-3">
              Sedang menyimpan fotomu ke Satu Album.
              Mohon tunggu sebentar.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle
              size={60}
              className="text-green-600 mx-auto mb-6"
            />

            <h1 className="font-serif text-3xl text-[#5b5148]">
              Memory Saved!
            </h1>

            <p className="text-gray-500 mt-3">
              Terima kasih, {guestName}.
              Foto dan ucapanmu berhasil disimpan.
            </p>

            {previewUrl && (
              <img
                src={previewUrl}
                alt="Uploaded memory"
                className="w-48 h-48 object-cover mx-auto mt-7 rounded-lg shadow-md"
              />
            )}

            <button
              onClick={() => navigate("/gallery")}
              className="w-full mt-8 bg-[#7b6857] text-white py-4 rounded-full"
            >
              View Gallery
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <AlertCircle
              size={60}
              className="text-red-500 mx-auto mb-6"
            />

            <h1 className="font-serif text-3xl text-[#5b5148]">
              Upload Failed
            </h1>

            <p className="text-red-500 mt-4">
              {error}
            </p>

            <button
              onClick={() => navigate(-1)}
              className="w-full mt-8 bg-[#7b6857] text-white py-4 rounded-full"
            >
              Try Again
            </button>
          </>
        )}

      </div>
    </main>
  );
}

export default Upload;
