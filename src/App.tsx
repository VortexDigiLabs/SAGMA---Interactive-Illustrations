import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { DirectoryPage } from './pages/DirectoryPage';
import { MachineDetailPage } from './pages/MachineDetailPage';

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#F6F7F4] text-[#0D1B14]">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/directory" element={<DirectoryPage />} />
          <Route path="/machine/dry-destoner-w3-dia14" element={<MachineDetailPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
