
export const API_URL =
  "https://script.google.com/macros/s/AKfycbwmk1NP8E4WKqwFdQYoNK5-R7W7GI1isMu9jDiZ56aC6fP4TBJ4BERH5zVZRFynNcxZjQ/exec";

// =====================================
// GET EVENT
// =====================================

export const fetchEvent = async () => {
  const response = await fetch(`${API_URL}?action=event`);

  if (!response.ok) {
    throw new Error("Gagal mengambil data event.");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "Event API error.");
  }

  return result.event;
};

// =====================================
// GET PHOTOS
// =====================================

export const fetchPhotos = async (limit = 50) => {
  const response = await fetch(
    `${API_URL}?action=photos&limit=${limit}`
  );

  if (!response.ok) {
    throw new Error("Gagal mengambil data galeri.");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "Photos API error.");
  }

  return result.photos || [];
};

// =====================================
// COMPRESS IMAGE
// =====================================

export const compressImage = (blob) => {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(blob);

    image.onload = () => {
      const MAX_WIDTH = 1600;
      const MAX_HEIGHT = 1600;

      let width = image.width;
      let height = image.height;

      const scale = Math.min(
        MAX_WIDTH / width,
        MAX_HEIGHT / height,
        1
      );

      width = Math.round(width * scale);
      height = Math.round(height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");

      context.drawImage(image, 0, 0, width, height);

      canvas.toBlob(
        (compressedBlob) => {
          URL.revokeObjectURL(objectUrl);

          if (!compressedBlob) {
            reject(new Error("Gagal mengompres foto."));
            return;
          }

          if (compressedBlob.size > 4 * 1024 * 1024) {
            reject(
              new Error(
                "Ukuran foto masih melebihi 4 MB."
              )
            );
            return;
          }

          resolve(compressedBlob);
        },
        "image/jpeg",
        0.82
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Foto tidak dapat dibaca."));
    };

    image.src = objectUrl;
  });
};

// =====================================
// BLOB TO BASE64
// =====================================

const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;
      const base64 = String(result).split(",")[1];

      resolve(base64);
    };

    reader.onerror = () => {
      reject(new Error("Gagal membaca data foto."));
    };

    reader.readAsDataURL(blob);
  });
};

// =====================================
// UPLOAD PHOTO
// =====================================

export const uploadPhoto = async (
  photoBlob,
  guestName,
  message
) => {
  if (!photoBlob) {
    throw new Error("Foto belum tersedia.");
  }

  if (!guestName.trim()) {
    throw new Error("Nama tamu wajib diisi.");
  }

  if (!message.trim()) {
    throw new Error("Ucapan wajib diisi.");
  }

  const compressedBlob = await compressImage(photoBlob);
  const base64 = await blobToBase64(compressedBlob);

  const payload = {
    action: "upload",
    guestName: guestName.trim(),
    message: message.trim(),
    mimeType: "image/jpeg",
    base64,
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Server gagal memproses upload.");
  }

  const result = await response.json();

  if (!result.success) {
    throw new Error(result.error || "Upload foto gagal.");
  }

  return result;
};
