
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import CameraPage from "./pages/Camera";
import GuestMessage from "./pages/GuestMessage";
import Preview from "./pages/Preview";
import Upload from "./pages/Upload";
import Gallery from "./pages/Gallery";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/Kepinganmemori" element={<Home />} />
        <Route path="/camera" element={<CameraPage />} />
        <Route path="/message" element={<GuestMessage />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/gallery" element={<Gallery />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
