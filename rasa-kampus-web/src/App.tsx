import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import DetailWarung from "./pages/DetailWarung";
import DetailMenu from "./pages/DetailMenu";
import SearchResults from "./pages/SearchResults";
import Eksplorasi from "./pages/Eksplorasi";          // <-- baris Anda

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/eksplorasi" element={<Eksplorasi />} />   {/* <-- baris Anda */}
            <Route path="/menu/:id" element={<DetailMenu />} />
            <Route path="/warung/:id" element={<DetailWarung />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;